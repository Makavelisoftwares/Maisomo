import * as z from "zod";
import { recordActivity } from "@/lib/activity";
import { ApiError, readBody, route } from "@/lib/api";
import { updateCompletion } from "@/lib/completion";
import { Prisma } from "@/lib/db";
import { gradeQuiz } from "@/lib/grading";
import { requireEnrollment } from "@/lib/learning";

const schema = z.object({
  answers: z.record(z.string(), z.union([z.string().max(2000), z.array(z.string().max(100)).max(20)])),
});

export const POST = route(async ({ req, params, user }) => {
  const quiz = await Prisma.quiz.findUnique({
    where: { id: params.id },
    include: { questions: { include: { options: true } } },
  });
  if (!quiz || !quiz.questions.length) throw new ApiError(404, "Quiz not found");

  const { enrollment, percent } = await requireEnrollment(user.id, quiz.courseId);
  const { answers } = await readBody(req, schema);
  const graded = gradeQuiz(quiz, answers);

  const used = await Prisma.$transaction(async (tx) => {
    // Locks the enrolment so parallel submissions cannot exceed the attempt limit
    await tx.$queryRaw`SELECT id FROM Enrollment WHERE id = ${enrollment.id} FOR UPDATE`;
    const count = await tx.quizAttempt.count({ where: { quizId: quiz.id, enrollmentId: enrollment.id } });
    if (quiz.maxAttempts && count >= quiz.maxAttempts) {
      throw new ApiError(403, "You have used all your attempts");
    }
    await tx.quizAttempt.create({
      data: {
        quizId: quiz.id,
        enrollmentId: enrollment.id,
        score: graded.score,
        passed: graded.passed,
        answers,
      },
    });
    return count + 1;
  });

  await recordActivity(user.id, "quiz", quiz.courseId);
  await updateCompletion(enrollment.id, percent);

  // Says which answers were wrong, but never what the right ones are
  return {
    score: graded.score,
    passed: graded.passed,
    results: graded.results.map(({ questionId, correct }) => ({ questionId, correct })),
    attemptsLeft: quiz.maxAttempts ? quiz.maxAttempts - used : null,
  };
});
