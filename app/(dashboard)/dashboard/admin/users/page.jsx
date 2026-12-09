import { Badge } from "@astryxdesign/core/Badge";
import { HStack } from "@astryxdesign/core/HStack";
import { ActionButton } from "@/components/ActionButton";
import { DataTable } from "@/components/DataTable";
import { DownloadButton } from "@/components/DownloadButton";
import { FormDialog } from "@/components/FormDialog";
import { PageHeader } from "@/components/PageHeader";
import { Prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { pageUser } from "@/lib/guard";
import { ADMIN, ROLES } from "@/lib/roles";

export const metadata = { title: "Users" };

const roleOptions = Object.entries(ROLES).map(([value, label]) => ({ value, label }));

export default async function UsersPage() {
  const admin = await pageUser(ADMIN);
  const users = await Prisma.user.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" } });

  const actions = (user) => {
    const url = `/api/admin/users/${user.id}`;
    const self = user.id === admin.id;
    return (
      <HStack gap={1} wrap="wrap">
        {!self && (
          <FormDialog
            label="Role"
            title={`Role of ${user.name ?? user.email}`}
            size="sm"
            variant="ghost"
            method="patch"
            url={url}
            success="Role changed"
            fields={[{ name: "role", label: "Role", type: "select", options: roleOptions, defaultValue: user.role }]}
          />
        )}
        <ActionButton label="Send password link" size="sm" variant="ghost" method="patch" url={url} body={{ sendReset: true }} success="Link sent" />
        {!self && (
          <ActionButton
            label={user.deactivatedAt ? "Reactivate" : "Deactivate"}
            size="sm"
            variant="ghost"
            method="patch"
            url={url}
            body={{ active: Boolean(user.deactivatedAt) }}
            success={user.deactivatedAt ? "Account reactivated" : "Account deactivated"}
          />
        )}
        {!self && (
          <ActionButton
            label="Erase"
            size="sm"
            variant="ghost"
            method="delete"
            url={url}
            success="Personal data erased"
            confirm={{ title: "Erase this person's data?", description: `${user.email}: this cannot be undone.` }}
          />
        )}
      </HStack>
    );
  };

  return (
    <>
      <PageHeader
        title="Users"
        description={`${users.length} accounts`}
        actions={
          <>
            <DownloadButton href="/api/reports/users" label="Download CSV" />
            <FormDialog
              label="Add user"
              variant="primary"
              url="/api/admin/users"
              success="Account created. A password link has been emailed."
              fields={[
                { name: "firstname", label: "First name" },
                { name: "lastname", label: "Last name" },
                { name: "email", label: "Email address", type: "email" },
                { name: "role", label: "Role", type: "select", options: roleOptions, defaultValue: "LEARNER" },
              ]}
            />
          </>
        }
      />
      <DataTable
        columns={[
          { key: "name", header: "Name" },
          { key: "email", header: "Email" },
          { key: "role", header: "Role" },
          { key: "status", header: "Status" },
          { key: "lastActive", header: "Last active" },
          { key: "actions", header: "Actions" },
        ]}
        rows={users.map((user) => ({
          id: user.id,
          name: user.name ?? "",
          email: user.email,
          role: ROLES[user.role],
          status: user.deactivatedAt ? <Badge variant="warning" label="Deactivated" /> : <Badge variant="success" label="Active" />,
          lastActive: formatDate(user.lastActiveAt),
          actions: actions(user),
        }))}
      />
    </>
  );
}
