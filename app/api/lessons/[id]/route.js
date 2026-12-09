import * as z from "zod";
import { readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { STAFF } from "@/lib/roles";
import { cleanHtml } from "@/lib/sanitize";
import { managedLesson, move } from "@/lib/structure";
import { optionalUrl, text } from "@/lib/validate";

const update = z.object({
  title: text(160).optional(),
  content: z.string().max(5_000_000).optional(),
  videoUrl: optionalUrl.optional(),
  move: z.enum(["up", "down"]).optional(),
});

export const PATCH = route(
  async ({ req, params, user }) => {
    const lesson = await managedLesson(user, params.id);
    const body = await req.clone().json().catch(() => ({}));
    const data = await readBody(req, update);

    if (data.move) {
      await move("lesson", lesson, { topicId: lesson.topicId }, data.move);
      return;
    }

    await Prisma.lesson.update({
      where: { id: lesson.id },
      data: {
        title: data.title,
        content: data.content === undefined ? undefined : cleanHtml(data.content),
        videoUrl: "videoUrl" in body ? data.videoUrl || null : undefined,
      },
    });
  },
  { roles: STAFF }
);

export const DELETE = route(
  async ({ params, user }) => {
    const lesson = await managedLesson(user, params.id);
    await Prisma.lesson.delete({ where: { id: lesson.id } });
  },
  { roles: STAFF }
);
