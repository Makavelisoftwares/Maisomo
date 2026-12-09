import { Badge } from "@astryxdesign/core/Badge";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { PageHeader } from "@/components/PageHeader";
import { Preview } from "@/components/Preview";
import { Prisma } from "@/lib/db";
import { PublishButton } from "./PublishButton";
import { UnitButton } from "./UnitButton";
import { UnitsSideBar } from "./Units";

export const CreatedCourse = async ({ id }) => {
  const Course = await Prisma.course.findUnique({
    where: {
      id,
    },
  });

  const Chapters = await Prisma.chapter.findMany({
    where: {
      courseId: Course?.id,
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  return (
    <>
      <PageHeader
        title={Course?.title}
        actions={
          <>
            <Badge
              variant={Course?.published ? "success" : "neutral"}
              label={Course?.published ? "Published" : "Draft"}
            />
            {Chapters.length > 0 && (
              <PublishButton courseId={Course?.id} isPublished={Course?.published} />
            )}
          </>
        }
      />
      <Preview value={Course?.description} />
      <Divider />
      <HStack hAlign="between" vAlign="center">
        <Heading level={2}>Chapters</Heading>
        <UnitButton />
      </HStack>
      {Chapters.length === 0 ? (
        <EmptyState
          title="No chapters yet"
          description="A course needs at least one chapter before it can be published."
        />
      ) : (
        <UnitsSideBar
          courseId={Course?.id}
          chapters={Chapters.map(({ id, title }) => ({ id, title }))}
        />
      )}
    </>
  );
};
