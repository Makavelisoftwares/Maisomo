import * as z from "zod";
import { ApiError, readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { appUrl, mail } from "@/lib/mail";
import { ADMIN } from "@/lib/roles";
import { createResetToken } from "@/lib/tokens";
import { email, text } from "@/lib/validate";

const schema = z.object({
  firstname: text(80),
  lastname: text(80),
  email,
  role: z.enum(["LEARNER", "COURSE_ADMIN", "SYSTEM_ADMIN"]),
});

export const POST = route(
  async ({ req }) => {
    const data = await readBody(req, schema);
    if (await Prisma.user.findUnique({ where: { email: data.email } })) {
      throw new ApiError(409, "An account with this email already exists");
    }
    // No password yet: the person sets one from the emailed link, then accepts the privacy notice
    const user = await Prisma.user.create({
      data: { ...data, name: `${data.firstname} ${data.lastname}` },
    });
    const token = await createResetToken(user.id, 72);
    mail.accountCreated(user, appUrl(`/auth/reset-password?token=${token}`));
  },
  { roles: ADMIN }
);
