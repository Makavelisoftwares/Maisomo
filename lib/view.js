import { notFound } from "next/navigation";
import { flattenLessons, getEnrollment, outlineInclude } from "./courses";
import { Prisma } from "./db";
import { canManageCourse, pageUser } from "./guard";

// A course as the signed-in person may see it: published to learners, and any
// status to the people who manage it (as a preview).
export const viewCourse = async (courseId) => {
  const user = await pageUser();
  const course = await Prisma.course.findUnique({
    where: { id: courseId },
    include: { ...outlineInclude, quizzes: { orderBy: { createdAt: "asc" } }, category: true },
  });
  if (!course) notFound();

  const manages = canManageCourse(user, course);
  const enrollment = course.status === "PUBLISHED" ? await getEnrollment(user.id, courseId) : null;
  const visible = manages || enrollment || (course.status === "PUBLISHED" && course.access === "OPEN");
  if (!visible) notFound();

  return { user, course, manages, enrollment, lessons: flattenLessons(course) };
};
