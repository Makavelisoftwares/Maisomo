import { getEnrollment, outlineInclude, progressFor } from "./courses";
import { Prisma } from "./db";
import { ApiError } from "./errors";

// The learner's active enrolment in a published course, with current progress
export const requireEnrollment = async (userId, courseId) => {
  const course = await Prisma.course.findUnique({
    where: { id: courseId },
    include: { ...outlineInclude, quizzes: true },
  });
  const enrollment = course?.status === "PUBLISHED" && (await getEnrollment(userId, courseId));
  if (!enrollment) throw new ApiError(403, "You are not enrolled in this course");
  return { course, enrollment, percent: progressFor(course, course.quizzes, enrollment).percent };
};
