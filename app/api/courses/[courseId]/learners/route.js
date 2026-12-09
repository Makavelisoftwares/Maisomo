import * as z from "zod";
import { ApiError, readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { enrol } from "@/lib/enrollment";
import { apiManagedCourse } from "@/lib/guard";
import { STAFF } from "@/lib/roles";
import { email } from "@/lib/validate";

export const POST = route(
  async ({ req, params, user }) => {
    const course = await apiManagedCourse(user, params.courseId);
    const data = await readBody(req, z.object({ email }));
    const learner = await Prisma.user.findUnique({ where: { email: data.email } });
    if (!learner || learner.deactivatedAt) {
      throw new ApiError(404, "No active account has that email. Ask them to register first.");
    }
    await enrol(learner, course);
  },
  { roles: STAFF }
);
