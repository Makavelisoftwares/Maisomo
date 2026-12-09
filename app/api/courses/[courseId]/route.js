import * as z from "zod";
import { ApiError, readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { apiManagedCourse } from "@/lib/guard";
import { STAFF } from "@/lib/roles";
import { course } from "@/lib/schemas";

const update = course.partial().extend({ status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional() });

export const PATCH = route(
  async ({ req, params, user }) => {
    await apiManagedCourse(user, params.courseId);
    const body = await req.clone().json().catch(() => ({}));
    const parsed = await readBody(req, update);
    // Only change what was sent: schema defaults must not blank other fields
    const data = Object.fromEntries(Object.entries(parsed).filter(([key]) => key in body));
    if (data.image === "") data.image = null;

    if (data.status === "PUBLISHED") {
      const lessons = await Prisma.lesson.count({
        where: { topic: { module: { courseId: params.courseId } } },
      });
      if (!lessons) throw new ApiError(400, "Add at least one lesson before publishing");
    }

    await Prisma.course.update({ where: { id: params.courseId }, data });
  },
  { roles: STAFF }
);

export const DELETE = route(
  async ({ params, user }) => {
    await apiManagedCourse(user, params.courseId);
    // Deleting would erase learners' records; archive those courses instead
    const learners = await Prisma.enrollment.count({ where: { courseId: params.courseId } });
    if (learners) throw new ApiError(400, "This course has learners. Archive it instead.");
    await Prisma.course.delete({ where: { id: params.courseId } });
  },
  { roles: STAFF }
);
