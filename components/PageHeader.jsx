import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";

export const PageHeader = ({ title, description, actions }) => (
  <HStack hAlign="between" vAlign="center" gap={4} wrap="wrap">
    <VStack gap={1}>
      <Heading level={1}>{title}</Heading>
      {description && (
        <Text type="body" color="secondary">
          {description}
        </Text>
      )}
    </VStack>
    {actions && (
      <HStack gap={2} vAlign="center">
        {actions}
      </HStack>
    )}
  </HStack>
);
