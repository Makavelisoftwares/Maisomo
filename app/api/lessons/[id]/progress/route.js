import { recordActivity } from "@/lib/activity";
import { ApiError, route } from "@/lib/api";
import { updateCompletion } from "@/lib/completion";
import { Prisma } from "@/lib/db";
import { requireEnrollment } from "@/lib/learning";

// Marks a lesson as completed
export const POST = route(async ({ params, user }) => {
  const lesson = await Prisma.lesson.findUnique({
    where: { id: params.id },
    include: { topic: { include: { module: true } } },
  });
  if (!lesson) throw new ApiError(404, "Lesson not found");

  const { courseId } = lesson.topic.module;
  const { enrollment, percent } = await requireEnrollment(user.id, courseId);

  await Prisma.lessonProgress.upsert({
    where: { enrollmentId_lessonId: { enrollmentId: enrollment.id, lessonId: lesson.id } },
    update: {},
    create: { enrollmentId: enrollment.id, lessonId: lesson.id },
  });
  await recordActivity(user.id, "lesson-complete", courseId);

  const { progress } = await updateCompletion(enrollment.id, percent);
  return { percent: progress.percent, completed: progress.isComplete };
});
