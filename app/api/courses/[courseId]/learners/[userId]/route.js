import { route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { apiManagedCourse } from "@/lib/guard";
import { STAFF } from "@/lib/roles";

export const DELETE = route(
  async ({ params, user }) => {
    await apiManagedCourse(user, params.courseId);
    await Prisma.enrollment.updateMany({
      where: { courseId: params.courseId, userId: params.userId },
      data: { withdrawnAt: new Date() },
    });
  },
  { roles: STAFF }
);
