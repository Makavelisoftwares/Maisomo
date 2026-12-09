import { createHash, randomBytes } from "node:crypto";
import { Prisma } from "./db";

export const hashToken = (token) => createHash("sha256").update(token).digest("hex");

// Returns the secret for the link; only its hash is stored. Older links stop working.
export const createResetToken = async (userId, hours = 1) => {
  const token = randomBytes(32).toString("hex");
  await Prisma.$transaction([
    Prisma.passwordResetToken.deleteMany({ where: { userId } }),
    Prisma.passwordResetToken.create({
      data: { userId, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + hours * 3600000) },
    }),
  ]);
  return token;
};
