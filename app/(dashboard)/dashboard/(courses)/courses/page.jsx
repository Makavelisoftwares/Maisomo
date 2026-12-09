import { Button } from "@astryxdesign/core/Button";
import { PlusCircle } from "lucide-react";
import { MyCourses } from "@/app/(dashboard)/_components/Mycourses/MyCourses";
import { PageHeader } from "@/components/PageHeader";

export default function MyCoursesPage() {
  return (
    <>
      <PageHeader
        title="My courses"
        description="All the courses you have created."
        actions={
          <Button label="New course" variant="primary" icon={<PlusCircle size={16} />} href="/dashboard/new" />
        }
      />
      <MyCourses />
    </>
  );
}
