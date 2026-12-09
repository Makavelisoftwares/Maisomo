import { Button } from "@astryxdesign/core/Button";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Preview } from "@/components/Preview";
import { VideoPlayer } from "@/components/Video-player";
import { Prisma } from "@/lib/db";
import { AiSheet } from "./_components/AiSheet";

async function StudentChapterPage({ params }) {
  const resolvedParams = await params;
  const chapterId = resolvedParams.name;

  const chapter = await Prisma.chapter.findUnique({
    where: {
      id: chapterId,
    },
  });

  return (
    <>
      <PageHeader
        title={chapter?.title}
        actions={
          <>
            <Button
              label="All chapters"
              variant="ghost"
              icon={<ArrowLeft size={16} />}
              href={`/dashboard/enrolled/${resolvedParams.id}`}
            />
            <AiSheet params={resolvedParams} />
          </>
        }
      />
      {chapter?.video && <VideoPlayer value={chapter.video} />}
      <Preview value={chapter?.content} />
    </>
  );
}

export default StudentChapterPage;
