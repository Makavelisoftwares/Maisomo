import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { FormDialog } from "@/components/FormDialog";
import { PageHeader } from "@/components/PageHeader";
import { Prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { courseScope, pageUser } from "@/lib/guard";
import { STAFF } from "@/lib/roles";

export const metadata = { title: "Announcements" };

export default async function AnnouncementsPage() {
  const user = await pageUser(STAFF);
  const isAdmin = user.role === "SYSTEM_ADMIN";
  const courses = await Prisma.course.findMany({ where: courseScope(user), orderBy: { title: "asc" } });
  const announcements = await Prisma.announcement.findMany({
    where: isAdmin ? {} : { course: courseScope(user) },
    include: { course: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const audience = [
    ...(isAdmin ? [{ value: "", label: "All registered users" }] : []),
    ...courses.map((c) => ({ value: c.id, label: `Learners of ${c.title}` })),
  ];

  return (
    <>
      <PageHeader
        title="Announcements"
        description="Sent by email and shown on learners' dashboards."
        actions={
          audience.length > 0 && (
            <FormDialog
              label="New announcement"
              variant="primary"
              url="/api/announcements"
              submitLabel="Send"
              success="Announcement sent"
              fields={[
                { name: "courseId", label: "Send to", type: "select", options: audience, defaultValue: audience[0].value },
                { name: "title", label: "Subject" },
                { name: "body", label: "Message", type: "textarea" },
              ]}
            />
          )
        }
      />
      {announcements.length === 0 && <EmptyState title="No announcements yet" />}
      <VStack gap={3}>
        {announcements.map((item) => (
          <Card key={item.id}>
            <VStack gap={1}>
              <Heading level={2}>{item.title}</Heading>
              <Text type="supporting" color="secondary">
                {item.course?.title ?? "All users"} · {formatDate(item.createdAt)}
              </Text>
              <Text display="block">{item.body}</Text>
            </VStack>
          </Card>
        ))}
      </VStack>
    </>
  );
}
