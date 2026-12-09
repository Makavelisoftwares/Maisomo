import { Badge } from "@astryxdesign/core/Badge";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { CheckCircle2, Circle } from "lucide-react";
import { ActionButton } from "@/components/ActionButton";
import { PageHeader } from "@/components/PageHeader";
import { progressFor } from "@/lib/courses";
import { viewCourse } from "@/lib/view";

const kinds = { PRE: "Pre-course assessment", LESSON: "Quiz", POST: "Final assessment" };

export default async function CoursePage({ params }) {
  const { courseId } = await params;
  const { course, manages, enrollment, lessons } = await viewCourse(courseId);
  const canOpen = Boolean(enrollment) || manages;
  const done = new Set(enrollment?.progress.map((item) => item.lessonId));
  const progress = progressFor(course, course.quizzes, enrollment);
  const resume = lessons.find((lesson) => lesson.id === enrollment?.lastLessonId) ?? lessons[0];

  return (
    <>
      <PageHeader
        title={course.title}
        description={course.category.name}
        actions={
          enrollment ? (
            <>
              {resume && (
                <Button label="Continue" variant="primary" href={`/dashboard/courses/${course.id}/lessons/${resume.id}`} />
              )}
              <ActionButton
                label="Withdraw"
                variant="ghost"
                method="delete"
                url={`/api/courses/${course.id}/enrollment`}
                success="You have withdrawn from the course"
                confirm={{ title: "Withdraw from this course?", description: "Your progress is kept if you enrol again." }}
              />
            </>
          ) : (
            course.status === "PUBLISHED" &&
            course.access === "OPEN" && (
              <ActionButton label="Enrol" variant="primary" url={`/api/courses/${course.id}/enrollment`} success="You are enrolled" />
            )
          )
        }
      />

      {manages && !enrollment && (
        <Banner status="info" title="Preview" description="You are seeing this course because you manage it." />
      )}
      {enrollment && <ProgressBar label="Your progress" value={progress.percent} hasValueLabel />}
      {enrollment?.completedAt && (
        <Banner
          status="success"
          title="You completed this course"
          endContent={<Button label="My certificates" size="sm" href="/dashboard/certificates" />}
        />
      )}
      <Text display="block">{course.description}</Text>

      {course.quizzes.length > 0 && (
        <VStack gap={2}>
          <Heading level={2}>Assessments</Heading>
          {course.quizzes.map((quiz) => {
            const attempts = enrollment?.attempts.filter((a) => a.quizId === quiz.id) ?? [];
            const passed = attempts.some((a) => a.passed);
            return (
              <Card key={quiz.id}>
                <HStack gap={3} hAlign="between" vAlign="center" wrap="wrap">
                  <VStack gap={1}>
                    {canOpen ? (
                      <Link href={`/dashboard/courses/${course.id}/quizzes/${quiz.id}`}>{quiz.title}</Link>
                    ) : (
                      <Text>{quiz.title}</Text>
                    )}
                    <Text type="supporting" color="secondary">
                      {kinds[quiz.kind]} · pass mark {quiz.passMark}% · {quiz.isRequired ? "required" : "optional"}
                    </Text>
                  </VStack>
                  {attempts.length > 0 && (
                    <Badge variant={passed ? "success" : "warning"} label={passed ? "Passed" : "Not passed yet"} />
                  )}
                </HStack>
              </Card>
            );
          })}
        </VStack>
      )}

      <VStack gap={3}>
        <Heading level={2}>Course content</Heading>
        {course.modules.map((module) => (
          <Card key={module.id}>
            <VStack gap={3}>
              <Heading level={3}>{module.title}</Heading>
              {module.topics.map((topic) => (
                <VStack key={topic.id} gap={2}>
                  <Text weight="semibold">{topic.title}</Text>
                  {topic.lessons.map((lesson) => (
                    <HStack key={lesson.id} gap={2} vAlign="center">
                      {done.has(lesson.id) ? (
                        <CheckCircle2 size={18} aria-label="Completed" />
                      ) : (
                        <Circle size={18} aria-label="Not completed" />
                      )}
                      {canOpen ? (
                        <Link href={`/dashboard/courses/${course.id}/lessons/${lesson.id}`}>{lesson.title}</Link>
                      ) : (
                        <Text>{lesson.title}</Text>
                      )}
                    </HStack>
                  ))}
                </VStack>
              ))}
            </VStack>
          </Card>
        ))}
      </VStack>
    </>
  );
}
