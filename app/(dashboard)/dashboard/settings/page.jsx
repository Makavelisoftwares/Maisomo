import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { ApiForm } from "@/components/ApiForm";
import { DownloadButton } from "@/components/DownloadButton";
import { FormDialog } from "@/components/FormDialog";
import { PageHeader } from "@/components/PageHeader";
import { pageUser } from "@/lib/guard";
import { ROLES } from "@/lib/roles";

export const metadata = { title: "Settings" };

const Section = ({ title, children }) => (
  <Card maxWidth={640} padding={5}>
    <VStack gap={3}>
      <Heading level={2}>{title}</Heading>
      {children}
    </VStack>
  </Card>
);

export default async function SettingsPage() {
  const user = await pageUser();
  const field = (name, label, extra = {}) => ({ name, label, defaultValue: user[name] ?? "", ...extra });

  return (
    <>
      <PageHeader title="Settings" description={`Signed in as ${user.email} (${ROLES[user.role]})`} />

      <Section title="Profile">
        <ApiForm
          method="patch"
          url="/api/account"
          success="Profile updated"
          fields={[
            field("firstname", "First name"),
            field("lastname", "Last name"),
            field("email", "Email address", { type: "email", isDisabled: !user.hasPassword }),
            field("country", "Country", { optional: true }),
            field("organisation", "Organisation", { optional: true }),
            ...(user.hasPassword
              ? [{ name: "currentPassword", label: "Current password (only to change your email)", type: "password", optional: true }]
              : []),
          ]}
        />
      </Section>

      {user.hasPassword && (
        <Section title="Change password">
          <ApiForm
            method="put"
            url="/api/account/password"
            submitLabel="Change password"
            success="Password changed. Please sign in again."
            signOutAfter
            fields={[
              { name: "currentPassword", label: "Current password", type: "password" },
              { name: "newPassword", label: "New password", type: "password", description: "At least 8 characters" },
            ]}
          />
        </Section>
      )}

      <Section title="Your data">
        <Text display="block" color="secondary">
          Read how your information is used in the <Link href="/privacy">privacy notice</Link>.
        </Text>
        <HStack gap={2} wrap="wrap">
          <DownloadButton href="/api/account/export" label="Download my data" />
          <FormDialog
            label="Delete my account"
            variant="destructive"
            method="delete"
            url="/api/account"
            submitLabel="Delete permanently"
            success="Your account has been deleted"
            signOutAfter
            fields={[
              {
                name: "confirm",
                label: "Type DELETE to confirm",
                description: "Your personal details are removed and your certificates stop being valid.",
              },
            ]}
          />
        </HStack>
      </Section>
    </>
  );
}
