import { Divider } from "@astryxdesign/core/Divider";
import { Heading } from "@astryxdesign/core/Heading";
import { List, ListItem } from "@astryxdesign/core/List";
import { ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Preview } from "@/components/Preview";
import { Prisma } from "@/lib/db";

export const CourseDescription = async ({ courseId }) => {
  const Course = await Prisma.course.findUnique({
    where: {
      id: courseId,
    },
    include: {
      chapters: { orderBy: { createdAt: "asc" } },
    },
  });

  return (
    <>
      <PageHeader title={Course?.title} />
      <Preview value={Course?.description} />
      <Divider />
      <Heading level={2}>
        {Course?.chapters?.length} {Course?.chapters?.length === 1 ? "chapter" : "chapters"}
      </Heading>
      <List hasDividers>
        {Course?.chapters?.map((chapter) => (
          <ListItem
            key={chapter.id}
            label={chapter.title}
            href={`/dashboard/enrolled/${courseId}/chapter/${chapter.id}`}
            endContent={<ChevronRight size={16} />}
          />
        ))}
      </List>
    </>
  );
};
