import { readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { STAFF } from "@/lib/roles";
import { heading } from "@/lib/schemas";
import { managedModule, nextPosition } from "@/lib/structure";

export const POST = route(
  async ({ req, params, user }) => {
    const { id: moduleId } = await managedModule(user, params.id);
    const data = await readBody(req, heading);
    await Prisma.topic.create({
      data: { ...data, moduleId, position: await nextPosition("topic", { moduleId }) },
    });
  },
  { roles: STAFF }
);
