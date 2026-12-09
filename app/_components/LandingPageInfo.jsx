import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { Center } from "@astryxdesign/core/Center";
import { BookOpen, Bot, GraduationCap } from "lucide-react";

const features = [
  {
    icon: <BookOpen size={24} />,
    title: "Build courses",
    text: "Organise lessons into chapters with rich text and video, and publish when ready.",
  },
  {
    icon: <GraduationCap size={24} />,
    title: "Learn at your pace",
    text: "Browse published courses, enrol, and work through each chapter.",
  },
  {
    icon: <Bot size={24} />,
    title: "Ask the AI assistant",
    text: "Get key concepts and answers about the course and chapter you are studying.",
  },
];

export const LandingPageInfo = () => (
  <Center axis="horizontal" paddingInline={4} paddingBlock={10}>
    <VStack gap={10} maxWidth={960}>
      <VStack gap={4} hAlign="center">
        <Badge variant="green" label="AI-based learning management system" />
        <Heading level={1} type="display-1" justify="center" textWrap="balance">
          MAiSOMO improves learners&apos; and instructors&apos; knowledge
        </Heading>
        <Text type="large" color="secondary" justify="center" display="block">
          Transform education with an AI-powered LMS. Raise engagement, streamline
          content delivery, and support educators.
        </Text>
        <HStack gap={2} hAlign="center">
          <Button label="Get started" href="/auth/sign-up" variant="primary" size="lg" />
          <Button label="Sign in" href="/auth/sign-in" size="lg" />
        </HStack>
      </VStack>

      <Grid columns={{ minWidth: 240, max: 3 }} gap={4}>
        {features.map((feature) => (
          <Card key={feature.title} padding={5}>
            <VStack gap={2}>
              {feature.icon}
              <Heading level={2} accessibilityLevel={2}>
                {feature.title}
              </Heading>
              <Text color="secondary">{feature.text}</Text>
            </VStack>
          </Card>
        ))}
      </Grid>
    </VStack>
  </Center>
);
