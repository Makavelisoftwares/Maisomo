import { readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { STAFF } from "@/lib/roles";
import { question, questionData } from "@/lib/schemas";
import { managedQuiz, nextPosition } from "@/lib/structure";

export const POST = route(
  async ({ req, params, user }) => {
    const { id: quizId } = await managedQuiz(user, params.id);
    const { data, options } = questionData(await readBody(req, question));
    await Prisma.question.create({
      data: {
        ...data,
        quizId,
        position: await nextPosition("question", { quizId }),
        options: { create: options },
      },
    });
  },
  { roles: STAFF }
);
