import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/ActionButton";
import { FormDialog } from "@/components/FormDialog";
import { PageHeader } from "@/components/PageHeader";
import { quizFields } from "@/lib/course-fields";
import { flattenLessons, outlineInclude } from "@/lib/courses";
import { Prisma } from "@/lib/db";
import { plural } from "@/lib/format";
import { pageManagedCourse } from "@/lib/guard";
import { QuestionDialog } from "./QuestionDialog";

export default async function QuizEditorPage({ params }) {
  const { courseId, quizId } = await params;
  const { course } = await pageManagedCourse(courseId, { include: outlineInclude });
  const quiz = await Prisma.quiz.findFirst({
    where: { id: quizId, courseId },
    include: {
      questions: { orderBy: { position: "asc" }, include: { options: { orderBy: { position: "asc" } } } },
    },
  });
  if (!quiz) notFound();

  const url = `/api/quizzes/${quiz.id}`;

  return (
    <>
      <PageHeader
        title={quiz.title}
        description={`${course.title} · pass mark ${quiz.passMark}%`}
        actions={<Button label="Back to course" variant="ghost" href={`/dashboard/manage/courses/${course.id}`} />}
      />
      <HStack gap={2} wrap="wrap">
        <FormDialog label="Settings" method="patch" url={url} fields={quizFields(flattenLessons(course), quiz)} />
        <ActionButton
          label="Delete assessment"
          variant="ghost"
          method="delete"
          url={url}
          redirect={`/dashboard/manage/courses/${course.id}`}
          confirm={{ title: "Delete this assessment?", description: "Learners' results for it are deleted too." }}
        />
      </HStack>

      <VStack gap={3}>
        <Heading level={2}>Questions</Heading>
        {quiz.questions.map((question, index) => (
          <Card key={question.id}>
            <VStack gap={2}>
              <Text weight="semibold" display="block">
                {index + 1}. {question.prompt}
              </Text>
              {question.options.map((option) => (
                <Text key={option.id} display="block">
                  {option.isCorrect ? "✔" : "○"} {option.text}
                </Text>
              ))}
              <HStack gap={2} hAlign="between" vAlign="center">
                <Text type="supporting" color="secondary">
                  {plural(question.points, "point")}
                </Text>
                <HStack gap={2}>
                  <QuestionDialog
                    label="Edit"
                    size="sm"
                    method="patch"
                    url={`/api/questions/${question.id}`}
                    question={{
                      type: question.type,
                      prompt: question.prompt,
                      points: question.points,
                      options: question.options.map((o) => ({ text: o.text, isCorrect: o.isCorrect })),
                    }}
                  />
                  <ActionButton
                    label="Delete"
                    size="sm"
                    variant="ghost"
                    method="delete"
                    url={`/api/questions/${question.id}`}
                    confirm={{ title: "Delete this question?", description: question.prompt }}
                  />
                </HStack>
              </HStack>
            </VStack>
          </Card>
        ))}
        <HStack>
          <QuestionDialog label="Add question" variant="primary" method="post" url={`${url}/questions`} />
        </HStack>
      </VStack>
    </>
  );
}
