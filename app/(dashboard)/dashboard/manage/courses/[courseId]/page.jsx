import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { ActionButton } from "@/components/ActionButton";
import { FormDialog } from "@/components/FormDialog";
import { PageHeader } from "@/components/PageHeader";
import { UploadField } from "@/components/UploadField";
import { courseFields, quizFields } from "@/lib/course-fields";
import { flattenLessons, outlineInclude } from "@/lib/courses";
import { Prisma } from "@/lib/db";
import { plural } from "@/lib/format";
import { pageManagedCourse } from "@/lib/guard";

// Move up, move down, rename and delete for a module, topic or lesson
const ItemActions = ({ url, title, rename }) => (
  <HStack gap={1}>
    <ActionButton label={`Move ${title} up`} isIconOnly icon={<ArrowUp size={16} />} variant="ghost" size="sm" method="patch" url={url} body={{ move: "up" }} />
    <ActionButton label={`Move ${title} down`} isIconOnly icon={<ArrowDown size={16} />} variant="ghost" size="sm" method="patch" url={url} body={{ move: "down" }} />
    {rename && (
      <FormDialog label="Rename" size="sm" variant="ghost" method="patch" url={url} fields={[{ name: "title", label: "Title", defaultValue: title }]} />
    )}
    <ActionButton
      label="Delete"
      size="sm"
      variant="ghost"
      icon={<Trash2 size={16} />}
      method="delete"
      url={url}
      confirm={{ title: `Delete "${title}"?`, description: "Everything inside it is deleted too. This cannot be undone." }}
    />
  </HStack>
);

const addTitle = (label, url, extra = {}) => (
  <HStack>
    <FormDialog label={label} size="sm" url={url} success="Added" fields={[{ name: "title", label: "Title" }]} {...extra} />
  </HStack>
);

export default async function CourseBuilderPage({ params }) {
  const { courseId } = await params;
  const { course } = await pageManagedCourse(courseId, {
    include: { ...outlineInclude, quizzes: { include: { _count: { select: { questions: true } } } } },
  });
  const categories = await Prisma.category.findMany({ orderBy: { name: "asc" } });
  const lessons = flattenLessons(course);
  const base = `/dashboard/manage/courses/${course.id}`;
  const api = `/api/courses/${course.id}`;
  const published = course.status === "PUBLISHED";

  return (
    <>
      <PageHeader
        title={course.title}
        description={`${course.status.toLowerCase()} · ${plural(lessons.length, "lesson")} · ${course.access === "OPEN" ? "open to everyone" : "restricted"}`}
        actions={
          <>
            <ActionButton
              label={published ? "Unpublish" : "Publish"}
              variant={published ? "secondary" : "primary"}
              method="patch"
              url={api}
              body={{ status: published ? "DRAFT" : "PUBLISHED" }}
              success={published ? "Course unpublished" : "Course published"}
            />
          </>
        }
      />

      <HStack gap={2} wrap="wrap">
        <FormDialog label="Edit details" method="patch" url={api} fields={courseFields(categories, course)} />
        <Button label="Preview" href={`/dashboard/courses/${course.id}`} />
        <Button label="Learners" href={`${base}/learners`} />
        {course.status !== "ARCHIVED" && (
          <ActionButton
            label="Archive"
            variant="ghost"
            method="patch"
            url={api}
            body={{ status: "ARCHIVED" }}
            confirm={{ title: "Archive this course?", description: "Learners can no longer open it. Records and certificates are kept." }}
          />
        )}
        <ActionButton
          label="Delete course"
          variant="ghost"
          method="delete"
          url={api}
          redirect="/dashboard/manage/courses"
          confirm={{ title: "Delete this course?", description: "Only courses without learners can be deleted." }}
        />
      </HStack>

      <VStack gap={1}>
        <Text type="supporting" color="secondary">
          Cover image (up to 4 MB){course.image ? " · one is set" : ""}
        </Text>
        <HStack>
          <UploadField endpoint="image" method="patch" url={api} field="image" success="Cover image saved" />
        </HStack>
      </VStack>

      <VStack gap={3}>
        <Heading level={2}>Content</Heading>
        <Text color="secondary" display="block">
          A course has modules, each module has topics, and each topic has lessons.
        </Text>
        {course.modules.map((module) => (
          <Card key={module.id}>
            <VStack gap={3}>
              <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
                <Heading level={3}>{module.title}</Heading>
                <ItemActions url={`/api/modules/${module.id}`} title={module.title} rename />
              </HStack>
              {module.topics.map((topic) => (
                <VStack key={topic.id} gap={2}>
                  <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
                    <Text weight="semibold">{topic.title}</Text>
                    <ItemActions url={`/api/topics/${topic.id}`} title={topic.title} rename />
                  </HStack>
                  {topic.lessons.map((lesson) => (
                    <HStack key={lesson.id} hAlign="between" vAlign="center" wrap="wrap" gap={2}>
                      <Link href={`${base}/lessons/${lesson.id}`}>{lesson.title}</Link>
                      <ItemActions url={`/api/lessons/${lesson.id}`} title={lesson.title} />
                    </HStack>
                  ))}
                  {addTitle("Add lesson", `/api/topics/${topic.id}/lessons`, { redirect: `${base}/lessons/:id` })}
                </VStack>
              ))}
              {addTitle("Add topic", `/api/modules/${module.id}/topics`)}
            </VStack>
          </Card>
        ))}
        {addTitle("Add module", `${api}/modules`)}
      </VStack>

      <VStack gap={3}>
        <Heading level={2}>Assessments</Heading>
        {course.quizzes.map((quiz) => (
          <Card key={quiz.id}>
            <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
              <Link href={`${base}/quizzes/${quiz.id}`}>{quiz.title}</Link>
              <HStack gap={2}>
                <Badge label={quiz.kind === "PRE" ? "Pre-course" : quiz.kind === "POST" ? "Post-course" : "In course"} />
                <Badge label={plural(quiz._count.questions, "question")} variant={quiz._count.questions ? "neutral" : "warning"} />
              </HStack>
            </HStack>
          </Card>
        ))}
        <HStack>
          <FormDialog
            label="New assessment"
            url={`${api}/quizzes`}
            success="Assessment created"
            redirect={`${base}/quizzes/:id`}
            fields={quizFields(lessons)}
          />
        </HStack>
      </VStack>
    </>
  );
}
