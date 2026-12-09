import { Prisma } from "./db";

// Used by the engagement reports
export const recordActivity = async (userId, type, courseId = null) => {
  await Prisma.$transaction([
    Prisma.activityEvent.create({ data: { userId, type, courseId } }),
    Prisma.user.update({ where: { id: userId }, data: { lastActiveAt: new Date() } }),
  ]).catch(console.error);
};
