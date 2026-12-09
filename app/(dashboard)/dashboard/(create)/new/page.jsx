import { PageHeader } from "@/components/PageHeader";
import { CourseForm } from "../_components/CourseForm";

export default function CreateCoursesPage() {
  return (
    <>
      <PageHeader
        title="Create a course"
        description="Fill in the required fields. You can add chapters next."
      />
      <CourseForm />
    </>
  );
}
