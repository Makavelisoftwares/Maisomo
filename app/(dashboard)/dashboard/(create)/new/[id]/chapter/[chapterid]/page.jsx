import { ChapterInfoCard } from "../../../../_components/Chapter-Info-Card";

export default async function ChapterPage({ params }) {
  const { chapterid } = await params;

  return <ChapterInfoCard id={chapterid} />;
}
