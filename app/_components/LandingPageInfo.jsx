import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Center } from "@astryxdesign/core/Center";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { Award, BookOpen, Smartphone } from "lucide-react";
import { LogoFull } from "@/components/Logo";

const features = [
  {
    icon: <BookOpen size={24} color="#E36123" />,
    title: "Learn at your own pace",
    text: "Short lessons with reading, audio, video and documents. Stop and carry on where you left off.",
  },
  {
    icon: <Award size={24} color="#34A5DE" />,
    title: "Earn a certificate",
    text: "Complete the lessons and assessments to download a certificate that others can verify.",
  },
  {
    icon: <Smartphone size={24} color="#E36123" />,
    title: "Works on your phone",
    text: "Use a phone, tablet or computer, wherever you are in the network.",
  },
];

export const LandingPageInfo = () => (
  <main>
    <Center axis="horizontal" paddingInline={4} paddingBlock={10}>
      <VStack gap={10} maxWidth={960}>
        <VStack gap={4} hAlign="center">
          <LogoFull width={260} />
          <Heading level={1} type="display-2" justify="center" textWrap="balance">
            Learning for faith actors working for healthy, peaceful and just communities
          </Heading>
          <Text type="large" color="secondary" justify="center" display="block">
            Online courses from Faith to Action Network on family health and wellbeing, women&apos;s rights, gender
            justice and inclusive communities.
          </Text>
          <HStack gap={2} hAlign="center" wrap="wrap">
            <Button label="Create an account" href="/auth/sign-up" variant="primary" size="lg" />
            <Button label="Sign in" href="/auth/sign-in" size="lg" />
          </HStack>
        </VStack>

        <Grid columns={{ minWidth: 240, max: 3 }} gap={4}>
          {features.map((feature) => (
            <Card key={feature.title} padding={5}>
              <VStack gap={2}>
                {feature.icon}
                <Heading level={2}>{feature.title}</Heading>
                <Text color="secondary">{feature.text}</Text>
              </VStack>
            </Card>
          ))}
        </Grid>
      </VStack>
    </Center>
  </main>
);
