import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import { DataTable } from "@/components/DataTable";
import { DownloadButton } from "@/components/DownloadButton";
import { PageHeader } from "@/components/PageHeader";
import { StatCards } from "@/components/StatCards";
import { Prisma } from "@/lib/db";
import { courseScope, pageUser } from "@/lib/guard";
import { reports } from "@/lib/reports";
import { STAFF } from "@/lib/roles";

export const metadata = { title: "Reports" };

const headline = async (user) => {
  const isAdmin = user.role === "SYSTEM_ADMIN";
  const course = courseScope(user);
  const active = { course, withdrawnAt: null };
  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000);

  const [people, recent, enrolments, completed, certificates] = await Promise.all([
    isAdmin
      ? Prisma.user.count({ where: { deletedAt: null } })
      : Prisma.course.count({ where: course }),
    isAdmin
      ? Prisma.user.count({ where: { lastActiveAt: { gte: since } } })
      : Prisma.enrollment.count({ where: { ...active, lastAccessedAt: { gte: since } } }),
    Prisma.enrollment.count({ where: active }),
    Prisma.enrollment.count({ where: { ...active, completedAt: { not: null } } }),
    Prisma.certificate.count({ where: { revokedAt: null, ...(isAdmin ? {} : { course }) } }),
  ]);

  return [
    { label: isAdmin ? "Registered users" : "Your courses", value: people },
    { label: isAdmin ? "Active in last 30 days" : "Enrolments active in 30 days", value: recent },
    { label: "Enrolments", value: enrolments },
    { label: "Completion rate", value: `${enrolments ? Math.round((completed * 100) / enrolments) : 0}%` },
    { label: "Certificates issued", value: certificates },
  ];
};

export default async function ReportsPage({ searchParams }) {
  const user = await pageUser(STAFF);
  const { type } = await searchParams;
  const available = Object.entries(reports).filter(([, r]) => !r.adminOnly || user.role === "SYSTEM_ADMIN");
  const [key, report] = available.find(([name]) => name === type) ?? available[0];
  const [stats, { columns, rows }] = await Promise.all([headline(user), report.run(user)]);

  return (
    <>
      <PageHeader
        title="Reports"
        description="Participation, completion and assessment results."
        actions={
          <>
            {user.role === "SYSTEM_ADMIN" && <DownloadButton href="/api/admin/export" label="Export all data" />}
            <DownloadButton href={`/api/reports/${key}`} label="Download CSV" variant="primary" />
          </>
        }
      />
      <StatCards stats={stats} />
      <HStack gap={2} wrap="wrap">
        {available.map(([name, item]) => (
          <Button
            key={name}
            label={item.title}
            variant={name === key ? "primary" : "secondary"}
            href={`/dashboard/admin/reports?type=${name}`}
          />
        ))}
      </HStack>
      <DataTable key={key} columns={columns} rows={rows} emptyTitle="No data yet" />
    </>
  );
}
