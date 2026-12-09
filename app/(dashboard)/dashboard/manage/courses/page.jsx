import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Link } from "@astryxdesign/core/Link";
import { DataTable } from "@/components/DataTable";
import { FormDialog } from "@/components/FormDialog";
import { PageHeader } from "@/components/PageHeader";
import { Prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { courseScope, pageUser } from "@/lib/guard";
import { STAFF } from "@/lib/roles";

export const metadata = { title: "Manage courses" };

const statusBadge = { DRAFT: "neutral", PUBLISHED: "success", ARCHIVED: "warning" };

export default async function ManageCoursesPage() {
  const user = await pageUser(STAFF);
  const courses = await Prisma.course.findMany({
    where: courseScope(user),
    include: { category: true, owner: true, _count: { select: { enrollments: { where: { withdrawnAt: null } } } } },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <>
      <PageHeader
        title="Manage courses"
        description="Create courses and keep their content up to date."
        actions={
          <>
            {user.role === "SYSTEM_ADMIN" && (
              <FormDialog
                label="Add category"
                url="/api/categories"
                success="Category added"
                fields={[{ name: "name", label: "Category name" }]}
              />
            )}
            <Button label="New course" variant="primary" href="/dashboard/manage/courses/new" />
          </>
        }
      />
      <DataTable
        emptyTitle="No courses yet"
        columns={[
          { key: "link", header: "Title" },
          { key: "category", header: "Category" },
          { key: "owner", header: "Owner" },
          { key: "status", header: "Status" },
          { key: "learners", header: "Learners" },
          { key: "updated", header: "Updated" },
        ]}
        rows={courses.map((course) => ({
          id: course.id,
          link: <Link href={`/dashboard/manage/courses/${course.id}`}>{course.title}</Link>,
          category: course.category.name,
          owner: course.owner.name ?? course.owner.email,
          status: <Badge variant={statusBadge[course.status]} label={course.status.toLowerCase()} />,
          learners: course._count.enrollments,
          updated: formatDate(course.updatedAt),
        }))}
      />
    </>
  );
}
