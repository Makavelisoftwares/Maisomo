import * as z from "zod";
import { readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { STAFF } from "@/lib/roles";
import { heading } from "@/lib/schemas";
import { managedModule, move } from "@/lib/structure";

const update = heading.partial().extend({ move: z.enum(["up", "down"]).optional() });

export const PATCH = route(
  async ({ req, params, user }) => {
    const item = await managedModule(user, params.id);
    const { move: direction, ...data } = await readBody(req, update);
    if (direction) await move("module", item, { courseId: item.courseId }, direction);
    else await Prisma.module.update({ where: { id: item.id }, data });
  },
  { roles: STAFF }
);

export const DELETE = route(
  async ({ params, user }) => {
    const item = await managedModule(user, params.id);
    await Prisma.module.delete({ where: { id: item.id } });
  },
  { roles: STAFF }
);
