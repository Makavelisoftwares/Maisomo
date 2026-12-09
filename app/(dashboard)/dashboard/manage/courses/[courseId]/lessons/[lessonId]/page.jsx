import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/ActionButton";
import { PageHeader } from "@/components/PageHeader";
import { UploadField } from "@/components/UploadField";
import { Prisma } from "@/lib/db";
import { pageManagedCourse } from "@/lib/guard";
import { LessonForm } from "./LessonForm";

export default async function LessonEditorPage({ params }) {
  const { courseId, lessonId } = await params;
  const { course } = await pageManagedCourse(courseId);
  const lesson = await Prisma.lesson.findFirst({
    where: { id: lessonId, topic: { module: { courseId } } },
    include: { resources: true },
  });
  if (!lesson) notFound();

  return (
    <>
      <PageHeader
        title="Edit lesson"
        description={course.title}
        actions={<Button label="Back to course" variant="ghost" href={`/dashboard/manage/courses/${course.id}`} />}
      />
      <LessonForm
        key={lesson.id}
        lesson={{ id: lesson.id, title: lesson.title, content: lesson.content, videoUrl: lesson.videoUrl }}
      />

      <VStack gap={3}>
        <Heading level={2}>Downloadable materials</Heading>
        <Text color="secondary" display="block">
          Documents, presentations, spreadsheets, images, audio and video.
        </Text>
        {lesson.resources.map((resource) => (
          <Card key={resource.id}>
            <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
              <Link href={resource.url} isExternalLink>
                {resource.name}
              </Link>
              <ActionButton
                label="Remove"
                variant="ghost"
                size="sm"
                method="delete"
                url={`/api/resources/${resource.id}`}
                confirm={{ title: "Remove this file?", description: resource.name }}
              />
            </HStack>
          </Card>
        ))}
        <HStack>
          <UploadField endpoint="lessonResource" url={`/api/lessons/${lesson.id}/resources`} success="Files added" />
        </HStack>
      </VStack>
    </>
  );
}
