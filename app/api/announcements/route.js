import * as z from "zod";
import { ApiError, readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { apiManagedCourse } from "@/lib/guard";
import { mail } from "@/lib/mail";
import { STAFF } from "@/lib/roles";
import { optionalText, text } from "@/lib/validate";

const schema = z.object({ title: text(160), body: text(5000), courseId: optionalText() });

export const POST = route(
  async ({ req, user }) => {
    const { courseId, ...data } = await readBody(req, schema);

    if (courseId) await apiManagedCourse(user, courseId);
    else if (user.role !== "SYSTEM_ADMIN") throw new ApiError(403, "Choose one of your courses");

    const announcement = await Prisma.announcement.create({
      data: { ...data, courseId: courseId || null, authorId: user.id },
    });

    const recipients = await Prisma.user.findMany({
      where: {
        deactivatedAt: null,
        ...(courseId ? { enrollments: { some: { courseId, withdrawnAt: null } } } : {}),
      },
      select: { email: true },
    });
    mail.announcement(recipients, announcement);
  },
  { roles: STAFF }
);
