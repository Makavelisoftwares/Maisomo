import { Card } from "@astryxdesign/core/Card";
import { ApiForm } from "@/components/ApiForm";
import { PageHeader } from "@/components/PageHeader";
import { courseFields } from "@/lib/course-fields";
import { Prisma } from "@/lib/db";
import { pageUser } from "@/lib/guard";
import { STAFF } from "@/lib/roles";

export const metadata = { title: "New course" };

export default async function NewCoursePage() {
  await pageUser(STAFF);
  const categories = await Prisma.category.findMany({ orderBy: { name: "asc" } });

  return (
    <>
      <PageHeader title="New course" description="Add the details, then build the content. Nothing is visible until you publish." />
      <Card maxWidth={640} padding={5}>
        <ApiForm
          url="/api/courses"
          submitLabel="Create course"
          success="Course created"
          redirect="/dashboard/manage/courses/:id"
          fields={courseFields(categories)}
        />
      </Card>
    </>
  );
}
