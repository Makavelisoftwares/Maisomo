import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Text } from "@astryxdesign/core/Text";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { Prisma } from "@/lib/db";
import { viewCourse } from "@/lib/view";
import { QuizRunner } from "./QuizRunner";

export default async function QuizPage({ params }) {
  const { courseId, quizId } = await params;
  const { course, manages, enrollment } = await viewCourse(courseId);
  if (!(enrollment || manages)) notFound();

  const quiz = await Prisma.quiz.findFirst({
    where: { id: quizId, courseId },
    include: {
      questions: {
        orderBy: { position: "asc" },
        // isCorrect is left out so answers never reach the browser
        include: { options: { orderBy: { position: "asc" }, select: { id: true, text: true } } },
      },
    },
  });
  if (!quiz) notFound();

  const attempts = enrollment?.attempts.filter((a) => a.quizId === quiz.id) ?? [];
  const best = attempts.length ? Math.max(...attempts.map((a) => a.score)) : null;
  const exhausted = quiz.maxAttempts > 0 && attempts.length >= quiz.maxAttempts;
  const questions = quiz.questions.map((q) => ({
    id: q.id,
    type: q.type,
    prompt: q.prompt,
    // The options of a short-text question are its accepted answers
    options: q.type === "SHORT_TEXT" ? [] : q.options,
  }));

  return (
    <>
      <PageHeader
        title={quiz.title}
        description={`${course.title} · pass mark ${quiz.passMark}% · ${
          quiz.maxAttempts ? `${quiz.maxAttempts} attempts allowed` : "unlimited attempts"
        }`}
        actions={<Button label="Course outline" variant="ghost" href={`/dashboard/courses/${course.id}`} />}
      />
      {quiz.instructions && <Text display="block">{quiz.instructions}</Text>}
      {best !== null && <Banner status="info" title={`Your best score so far: ${best}%`} />}
      {!enrollment ? (
        <Banner status="info" title="Preview" description="Only enrolled learners can submit answers." />
      ) : questions.length === 0 ? (
        <Banner status="info" title="This assessment has no questions yet" />
      ) : (
        <>
          {exhausted && <Banner status="warning" title="You have used all your attempts" />}
          {/* Stays mounted after the last attempt so the result remains visible */}
          <QuizRunner quizId={quiz.id} questions={questions} passMark={quiz.passMark} />
        </>
      )}
    </>
  );
}
