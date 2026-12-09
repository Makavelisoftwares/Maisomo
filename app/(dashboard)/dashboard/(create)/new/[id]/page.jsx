import { CreatedCourse } from "../../_components/CreatedCourse";

export default async function CreatetedCoursePage({ params }) {
  const { id } = await params;

  return <CreatedCourse id={id} />;
}
