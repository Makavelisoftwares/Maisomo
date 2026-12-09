import { ApiError, readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { STAFF } from "@/lib/roles";
import { quiz } from "@/lib/schemas";
import { managedQuiz } from "@/lib/structure";

export const PATCH = route(
  async ({ req, params, user }) => {
    const existing = await managedQuiz(user, params.id);
    const data = await readBody(req, quiz);

    if (data.lessonId) {
      const inCourse = await Prisma.lesson.count({
        where: { id: data.lessonId, topic: { module: { courseId: existing.courseId } } },
      });
      if (!inCourse) throw new ApiError(400, "That lesson is not part of this course");
    }

    await Prisma.quiz.update({ where: { id: existing.id }, data: { ...data, lessonId: data.lessonId || null } });
  },
  { roles: STAFF }
);

export const DELETE = route(
  async ({ params, user }) => {
    const existing = await managedQuiz(user, params.id);
    await Prisma.quiz.delete({ where: { id: existing.id } });
  },
  { roles: STAFF }
);
