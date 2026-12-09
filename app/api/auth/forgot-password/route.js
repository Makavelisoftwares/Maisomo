import * as z from "zod";
import { readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { appUrl, mail } from "@/lib/mail";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { createResetToken } from "@/lib/tokens";
import { email } from "@/lib/validate";

export const POST = route(
  async ({ req }) => {
    rateLimit(`forgot:${clientIp(req)}`, 5, 15 * 60 * 1000);
    const data = await readBody(req, z.object({ email }));
    const user = await Prisma.user.findUnique({ where: { email: data.email } });

    // The response is the same whether or not the account exists
    if (user && !user.deactivatedAt) {
      const token = await createResetToken(user.id);
      mail.passwordReset(user, appUrl(`/auth/reset-password?token=${token}`));
    }
  },
  { public: true }
);
