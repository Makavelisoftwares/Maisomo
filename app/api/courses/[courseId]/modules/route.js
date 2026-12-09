import { readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { apiManagedCourse } from "@/lib/guard";
import { STAFF } from "@/lib/roles";
import { heading } from "@/lib/schemas";
import { nextPosition } from "@/lib/structure";

export const POST = route(
  async ({ req, params, user }) => {
    const { courseId } = params;
    await apiManagedCourse(user, courseId);
    const data = await readBody(req, heading);
    await Prisma.module.create({
      data: { ...data, courseId, position: await nextPosition("module", { courseId }) },
    });
  },
  { roles: STAFF }
);
