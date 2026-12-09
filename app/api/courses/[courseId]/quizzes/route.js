import { ApiError, readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { apiManagedCourse } from "@/lib/guard";
import { STAFF } from "@/lib/roles";
import { quiz } from "@/lib/schemas";

export const POST = route(
  async ({ req, params, user }) => {
    const { courseId } = params;
    await apiManagedCourse(user, courseId);
    const data = await readBody(req, quiz);

    if (data.lessonId) {
      const inCourse = await Prisma.lesson.count({
        where: { id: data.lessonId, topic: { module: { courseId } } },
      });
      if (!inCourse) throw new ApiError(400, "That lesson is not part of this course");
    }

    const created = await Prisma.quiz.create({ data: { ...data, lessonId: data.lessonId || null, courseId } });
    return { id: created.id };
  },
  { roles: STAFF }
);
