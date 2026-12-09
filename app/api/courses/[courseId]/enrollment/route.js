import { ApiError, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { enrol } from "@/lib/enrollment";

export const POST = route(async ({ params, user }) => {
  const course = await Prisma.course.findUnique({ where: { id: params.courseId } });
  if (!course || course.status !== "PUBLISHED") throw new ApiError(404, "Course not found");
  if (course.access === "RESTRICTED") {
    throw new ApiError(403, "An administrator has to enrol you in this course");
  }
  await enrol(user, course);
});

export const DELETE = route(async ({ params, user }) => {
  await Prisma.enrollment.updateMany({
    where: { userId: user.id, courseId: params.courseId, withdrawnAt: null },
    data: { withdrawnAt: new Date() },
  });
});
