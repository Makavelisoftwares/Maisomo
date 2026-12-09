import { Prisma } from "./db";
import { courseProgress } from "./progress";

const byPosition = { orderBy: { position: "asc" } };

// Course -> modules -> topics -> lessons, in order
export const outlineInclude = {
  modules: {
    ...byPosition,
    include: {
      topics: {
        ...byPosition,
        include: { lessons: { ...byPosition, select: { id: true, title: true, position: true } } },
      },
    },
  },
};

export const flattenLessons = (course) =>
  course.modules.flatMap((module) => module.topics.flatMap((topic) => topic.lessons));

export const getEnrollment = (userId, courseId) =>
  Prisma.enrollment.findFirst({
    where: { userId, courseId, withdrawnAt: null },
    include: { progress: true, attempts: true },
  });

export const progressFor = (course, quizzes, enrollment) =>
  courseProgress({
    lessonIds: flattenLessons(course).map((lesson) => lesson.id),
    completedLessonIds: enrollment?.progress.map((item) => item.lessonId) ?? [],
    quizzes,
    attempts: enrollment?.attempts ?? [],
  });

// Enrolled courses of a learner, with their progress
export const learnerCourses = async (userId) => {
  const enrollments = await Prisma.enrollment.findMany({
    where: { userId, withdrawnAt: null, course: { status: "PUBLISHED" } },
    orderBy: [{ lastAccessedAt: "desc" }, { createdAt: "desc" }],
    include: {
      progress: true,
      attempts: true,
      course: { include: { ...outlineInclude, quizzes: true, category: true } },
    },
  });

  return enrollments.map((enrollment) => ({
    enrollment,
    course: enrollment.course,
    progress: progressFor(enrollment.course, enrollment.course.quizzes, enrollment),
  }));
};
