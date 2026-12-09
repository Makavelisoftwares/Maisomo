import { CourseDescription } from "../_components/CourseDescription";

export default async function EnrolledCoursePage({ params }) {
  const { id } = await params;

  return <CourseDescription courseId={id} />;
}
