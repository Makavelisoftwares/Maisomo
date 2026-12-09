import { Button } from "@astryxdesign/core/Button";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Preview } from "@/components/Preview";
import { VideoPlayer } from "@/components/Video-player";
import { Prisma } from "@/lib/db";
import { ChapterDelete } from "./Delete-Chapter";

export const ChapterInfoCard = async ({ id }) => {
  const chapter = await Prisma.chapter.findUnique({
    where: {
      id: id,
    },
  });

  return (
    <>
      <PageHeader
        title={chapter?.title}
        actions={
          <>
            <Button
              label="Back to course"
              variant="ghost"
              icon={<ArrowLeft size={16} />}
              href={`/dashboard/new/${chapter?.courseId}`}
            />
            <ChapterDelete id={chapter?.id} />
          </>
        }
      />
      {chapter?.video && <VideoPlayer value={chapter.video} />}
      <Preview value={chapter?.content} />
    </>
  );
};
