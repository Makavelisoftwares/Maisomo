import bcrypt from "bcrypt";
import * as z from "zod";
import { ApiError, readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { hashToken } from "@/lib/tokens";
import { password } from "@/lib/validate";

export const POST = route(
  async ({ req }) => {
    rateLimit(`reset:${clientIp(req)}`, 10, 15 * 60 * 1000);
    const data = await readBody(req, z.object({ token: z.string().min(1).max(200), password }));

    const record = await Prisma.passwordResetToken.findUnique({ where: { tokenHash: hashToken(data.token) } });
    if (!record || record.expiresAt < new Date()) {
      throw new ApiError(400, "This link has expired. Ask for a new one.");
    }

    // Deleting first means a link can only be used once
    const { count } = await Prisma.passwordResetToken.deleteMany({ where: { id: record.id } });
    if (!count) throw new ApiError(400, "This link has already been used");

    await Prisma.user.update({
      where: { id: record.userId },
      data: {
        password: await bcrypt.hash(data.password, 12),
        emailVerified: new Date(),
        sessionVersion: { increment: 1 },
      },
    });
  },
  { public: true }
);
