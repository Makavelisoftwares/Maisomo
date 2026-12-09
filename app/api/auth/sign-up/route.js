import bcrypt from "bcrypt";
import * as z from "zod";
import { ApiError, readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { mail } from "@/lib/mail";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { email, optionalText, password, text } from "@/lib/validate";

const schema = z.object({
  firstname: text(80),
  lastname: text(80),
  email,
  password,
  country: optionalText(80),
  organisation: optionalText(160),
  consent: z.literal(true, { error: "You must accept the privacy notice" }),
});

// Everyone registers as a learner; an administrator grants other roles
export const POST = route(
  async ({ req }) => {
    rateLimit(`sign-up:${clientIp(req)}`, 10, 60 * 60 * 1000);
    const { consent, password: plain, ...data } = await readBody(req, schema);

    if (await Prisma.user.findUnique({ where: { email: data.email } })) {
      throw new ApiError(409, "An account with this email already exists");
    }

    const user = await Prisma.user.create({
      data: {
        ...data,
        name: `${data.firstname} ${data.lastname}`,
        password: await bcrypt.hash(plain, 12),
        consentAt: new Date(),
      },
    });
    mail.welcome(user);
  },
  { public: true }
);
