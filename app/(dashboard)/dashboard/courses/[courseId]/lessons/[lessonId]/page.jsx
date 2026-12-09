import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/ActionButton";
import { PageHeader } from "@/components/PageHeader";
import { Preview } from "@/components/Preview";
import { ResourceList } from "@/components/ResourceList";
import { VideoPlayer } from "@/components/Video-player";
import { Prisma } from "@/lib/db";
import { viewCourse } from "@/lib/view";

export default async function LessonPage({ params }) {
  const { courseId, lessonId } = await params;
  const { course, manages, enrollment, lessons } = await viewCourse(courseId);
  const index = lessons.findIndex((item) => item.id === lessonId);
  if (index === -1 || !(enrollment || manages)) notFound();

  const lesson = await Prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { resources: true, topic: { include: { module: true } }, quizzes: true },
  });

  if (enrollment) {
    await Prisma.enrollment.update({
      where: { id: enrollment.id },
      data: { lastLessonId: lessonId, lastAccessedAt: new Date() },
    });
  }

  const isDone = enrollment?.progress.some((item) => item.lessonId === lessonId);
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  const href = (item) => `/dashboard/courses/${course.id}/lessons/${item.id}`;

  return (
    <>
      <PageHeader
        title={lesson.title}
        description={`${course.title} · ${lesson.topic.module.title} · ${lesson.topic.title} · Lesson ${index + 1} of ${lessons.length}`}
        actions={<Button label="Course outline" variant="ghost" href={`/dashboard/courses/${course.id}`} />}
      />
      {lesson.videoUrl && <VideoPlayer value={lesson.videoUrl} />}
      <Preview key={lesson.id} value={lesson.content} />

      {lesson.resources.length > 0 && (
        <VStack gap={2}>
          <Heading level={2}>Materials</Heading>
          <ResourceList resources={lesson.resources} />
        </VStack>
      )}

      {lesson.quizzes.map((quiz) => (
        <HStack key={quiz.id}>
          <Button label={`Take quiz: ${quiz.title}`} href={`/dashboard/courses/${course.id}/quizzes/${quiz.id}`} />
        </HStack>
      ))}

      <HStack gap={2} hAlign="between" vAlign="center" wrap="wrap">
        {previous ? <Button label="Previous" icon={<ArrowLeft size={16} />} href={href(previous)} /> : <span />}
        {enrollment &&
          (isDone ? (
            <Badge variant="success" label="Lesson completed" />
          ) : (
            <ActionButton
              key={lesson.id}
              label="Mark as complete"
              variant="primary"
              url={`/api/lessons/${lesson.id}/progress`}
              success="Progress saved"
            />
          ))}
        {next ? <Button label="Next" icon={<ArrowRight size={16} />} href={href(next)} /> : <span />}
      </HStack>
    </>
  );
}
