import { readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { STAFF } from "@/lib/roles";
import { course } from "@/lib/schemas";

export const POST = route(
  async ({ req, user }) => {
    const data = await readBody(req, course);
    const created = await Prisma.course.create({
      data: { ...data, image: data.image || null, ownerId: user.id },
    });
    return { id: created.id };
  },
  { roles: STAFF }
);
