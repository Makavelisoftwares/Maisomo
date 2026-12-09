import bcrypt from "bcrypt";
import * as z from "zod";
import { eraseUser } from "@/lib/account";
import { ApiError, readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { email, optionalText, text } from "@/lib/validate";

const profile = z.object({
  firstname: text(80),
  lastname: text(80),
  email,
  country: optionalText(80),
  organisation: optionalText(160),
  currentPassword: z.string().max(200).optional().default(""),
});

export const PATCH = route(async ({ req, user }) => {
  const { currentPassword, ...data } = await readBody(req, profile);

  // Changing the sign-in address needs the password, so an open browser is not enough
  if (data.email !== user.email) {
    const record = await Prisma.user.findUnique({ where: { id: user.id } });
    if (!record.password || !(await bcrypt.compare(currentPassword, record.password))) {
      throw new ApiError(400, "Enter your current password to change your email address");
    }
  }

  await Prisma.user.update({
    where: { id: user.id },
    data: { ...data, name: `${data.firstname} ${data.lastname}` },
  });
});

export const DELETE = route(async ({ req, user }) => {
  await readBody(req, z.object({ confirm: z.literal("DELETE", { error: "Type DELETE to confirm" }) }));
  await eraseUser(user);
});
