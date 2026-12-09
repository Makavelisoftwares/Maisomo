import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { Prisma } from "@/lib/db";
import { ServerSession } from "@/utils/ServerSession";
import { ProfileNamesForm } from "./Profile-names-form";
import { ProfilePasswordForm } from "./Profile-passwprd-form";

const Panel = ({ title, description, children }) => (
  <Card padding={5}>
    <VStack gap={4}>
      <VStack gap={1}>
        <Heading level={2}>{title}</Heading>
        <Text color="secondary">{description}</Text>
      </VStack>
      {children}
    </VStack>
  </Card>
);

export const ProfileCard = async () => {
  const { email } = await ServerSession();
  const User = await Prisma.user.findUnique({ where: { email } });

  return (
    <Grid columns={{ minWidth: 320, max: 2 }} gap={4} align="start">
      <Panel title="Profile" description="Your personal details. Some are visible to the public.">
        <ProfileNamesForm name={User?.name ?? ""} email={User?.email ?? ""} />
      </Panel>
      <Panel title="Password" description="Enter your current password to change it.">
        <ProfilePasswordForm />
      </Panel>
    </Grid>
  );
};
