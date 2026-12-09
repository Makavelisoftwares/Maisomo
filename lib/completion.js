import { randomBytes } from "node:crypto";
import { recordActivity } from "./activity";
import { outlineInclude, progressFor } from "./courses";
import { Prisma } from "./db";
import { mail } from "./mail";

const newCode = () => `F2AN-${randomBytes(6).toString("hex").toUpperCase()}`;

// Call after anything that moves a learner forward. Records completion once and
// issues the certificate.
export const updateCompletion = async (enrollmentId, previousPercent = 0) => {
  const enrollment = await Prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    include: {
      progress: true,
      attempts: true,
      user: true,
      course: { include: { ...outlineInclude, quizzes: true } },
    },
  });
  const { course, user } = enrollment;
  const progress = progressFor(course, course.quizzes, enrollment);

  if (!progress.isComplete) {
    if (previousPercent < 50 && progress.percent >= 50) mail.halfway(user, course);
    return { progress, certificate: null };
  }
  if (enrollment.completedAt) return { progress, certificate: null };

  // Only the request that flips completedAt goes on to certificate and email
  const { count } = await Prisma.enrollment.updateMany({
    where: { id: enrollment.id, completedAt: null },
    data: { completedAt: new Date() },
  });
  if (!count) return { progress, certificate: null };

  const certificate = course.certificateEnabled
    ? await Prisma.certificate.upsert({
        where: { userId_courseId: { userId: user.id, courseId: course.id } },
        update: {},
        create: {
          code: newCode(),
          userId: user.id,
          courseId: course.id,
          learnerName: user.name || user.email,
          courseTitle: course.title,
        },
      })
    : null;

  await recordActivity(user.id, "complete", course.id);
  mail.completed(user, course, certificate);
  return { progress, certificate };
};
