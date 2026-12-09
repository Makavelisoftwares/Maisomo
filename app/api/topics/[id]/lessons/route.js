import { readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { STAFF } from "@/lib/roles";
import { heading } from "@/lib/schemas";
import { managedTopic, nextPosition } from "@/lib/structure";

export const POST = route(
  async ({ req, params, user }) => {
    const { id: topicId } = await managedTopic(user, params.id);
    const data = await readBody(req, heading);
    const lesson = await Prisma.lesson.create({
      data: { ...data, content: "", topicId, position: await nextPosition("lesson", { topicId }) },
    });
    return { id: lesson.id };
  },
  { roles: STAFF }
);
