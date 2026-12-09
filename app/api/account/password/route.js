import bcrypt from "bcrypt";
import * as z from "zod";
import { ApiError, readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { password } from "@/lib/validate";

export const PUT = route(async ({ req, user }) => {
  rateLimit(`password:${user.id}`, 5, 15 * 60 * 1000);
  const data = await readBody(req, z.object({ currentPassword: z.string().max(200), newPassword: password }));

  const record = await Prisma.user.findUnique({ where: { id: user.id } });
  if (!record.password || !(await bcrypt.compare(data.currentPassword, record.password))) {
    throw new ApiError(400, "Your current password is not correct");
  }

  // Signs out every session, including this one
  await Prisma.user.update({
    where: { id: user.id },
    data: { password: await bcrypt.hash(data.newPassword, 12), sessionVersion: { increment: 1 } },
  });
});
