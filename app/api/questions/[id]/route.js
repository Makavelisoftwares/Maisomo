import { readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { STAFF } from "@/lib/roles";
import { question, questionData } from "@/lib/schemas";
import { managedQuestion } from "@/lib/structure";

export const PATCH = route(
  async ({ req, params, user }) => {
    const existing = await managedQuestion(user, params.id);
    const { data, options } = questionData(await readBody(req, question));
    await Prisma.question.update({
      where: { id: existing.id },
      data: { ...data, options: { deleteMany: {}, create: options } },
    });
  },
  { roles: STAFF }
);

export const DELETE = route(
  async ({ params, user }) => {
    const existing = await managedQuestion(user, params.id);
    await Prisma.question.delete({ where: { id: existing.id } });
  },
  { roles: STAFF }
);
