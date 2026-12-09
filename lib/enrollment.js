import { recordActivity } from "./activity";
import { Prisma } from "./db";
import { mail } from "./mail";

export const enrol = async (user, course) => {
  const key = { userId_courseId: { userId: user.id, courseId: course.id } };
  const existing = await Prisma.enrollment.findUnique({ where: key });
  if (existing && !existing.withdrawnAt) return existing;

  const enrollment = await Prisma.enrollment.upsert({
    where: key,
    update: { withdrawnAt: null },
    create: { userId: user.id, courseId: course.id },
  });
  await recordActivity(user.id, "enrol", course.id);
  mail.enrolled(user, course);
  return enrollment;
};
