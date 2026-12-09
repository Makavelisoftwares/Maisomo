import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { LogoFull } from "@/components/Logo";

export function AuthCard({ title, description, footerText, footerHref, footerLabel, children }) {
  return (
    <Card width="100%" maxWidth={440} padding={6}>
      <VStack gap={4}>
        <Link href="/" label="Home">
          <LogoFull width={160} />
        </Link>
        <VStack gap={1}>
          <Heading level={1}>{title}</Heading>
          {description && (
            <Text color="secondary" display="block">
              {description}
            </Text>
          )}
        </VStack>

        {children}

        {footerHref && (
          <HStack gap={1} hAlign="center" wrap="wrap">
            <Text type="supporting" color="secondary">
              {footerText}
            </Text>
            <Link href={footerHref} type="supporting">
              {footerLabel}
            </Link>
          </HStack>
        )}
      </VStack>
    </Card>
  );
}
