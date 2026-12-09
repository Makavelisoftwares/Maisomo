import { Button } from "@astryxdesign/core/Button";
import { ActionButton } from "@/components/ActionButton";
import { DataTable } from "@/components/DataTable";
import { DownloadButton } from "@/components/DownloadButton";
import { FormDialog } from "@/components/FormDialog";
import { PageHeader } from "@/components/PageHeader";
import { pageManagedCourse } from "@/lib/guard";
import { reports } from "@/lib/reports";

export default async function CourseLearnersPage({ params }) {
  const { courseId } = await params;
  const { user, course } = await pageManagedCourse(courseId);
  const { columns, rows } = await reports.learners.run(user, course.id);

  return (
    <>
      <PageHeader
        title="Learners"
        description={course.title}
        actions={
          <>
            <Button label="Back to course" variant="ghost" href={`/dashboard/manage/courses/${course.id}`} />
            <DownloadButton href={`/api/reports/learners?courseId=${course.id}`} label="Download CSV" />
            <FormDialog
              label="Enrol a learner"
              variant="primary"
              url={`/api/courses/${course.id}/learners`}
              success="Learner enrolled"
              fields={[{ name: "email", label: "Learner's email address", type: "email" }]}
            />
          </>
        }
      />
      <DataTable
        emptyTitle="No learners yet"
        columns={[...columns.filter((c) => c.key !== "course"), { key: "actions", header: "" }]}
        rows={rows.map((row) => ({
          ...row,
          actions: (
            <ActionButton
              label="Remove"
              size="sm"
              variant="ghost"
              method="delete"
              url={`/api/courses/${course.id}/learners/${row.userId}`}
              confirm={{ title: "Remove this learner?", description: `${row.email} will lose access to the course.` }}
            />
          ),
        }))}
      />
    </>
  );
}
