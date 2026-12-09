import { ApiError } from "./errors";
import { Prisma } from "./db";

// Removes personal data but keeps anonymous learning records, so course
// statistics stay correct
export const eraseUser = async (user) => {
  if (user.role === "SYSTEM_ADMIN") {
    const others = await Prisma.user.count({
      where: { role: "SYSTEM_ADMIN", deactivatedAt: null, id: { not: user.id } },
    });
    if (!others) throw new ApiError(400, "Make someone else a system administrator first");
  }

  await Prisma.$transaction([
    Prisma.account.deleteMany({ where: { userId: user.id } }),
    Prisma.passwordResetToken.deleteMany({ where: { userId: user.id } }),
    Prisma.activityEvent.deleteMany({ where: { userId: user.id } }),
    Prisma.emailLog.deleteMany({ where: { to: user.email ?? "" } }),
    Prisma.certificate.updateMany({
      where: { userId: user.id },
      data: { learnerName: "Deleted user", revokedAt: new Date(), revokedReason: "Account deleted" },
    }),
    Prisma.user.update({
      where: { id: user.id },
      data: {
        name: "Deleted user",
        firstname: null,
        lastname: null,
        email: `deleted-${user.id}@deleted.invalid`,
        password: null,
        image: null,
        country: null,
        organisation: null,
        role: "LEARNER",
        deactivatedAt: new Date(),
        deletedAt: new Date(),
        sessionVersion: { increment: 1 },
      },
    }),
  ]);
};
