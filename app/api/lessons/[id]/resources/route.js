import * as z from "zod";
import { readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { STAFF } from "@/lib/roles";
import { managedLesson } from "@/lib/structure";
import { text, uploadUrl } from "@/lib/validate";

const schema = z.object({
  name: text(190),
  url: uploadUrl,
  key: text(190),
  mimeType: z.string().max(150),
  size: z.number().int().nonnegative(),
});

export const POST = route(
  async ({ req, params, user }) => {
    const { id: lessonId } = await managedLesson(user, params.id);
    const data = await readBody(req, schema);
    await Prisma.resource.create({ data: { ...data, lessonId } });
  },
  { roles: STAFF }
);
