import { Center } from "@astryxdesign/core/Center";
import { Divider } from "@astryxdesign/core/Divider";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { siteConfig } from "@/config/site";

export const Footer = () => (
  <footer>
    <Divider />
    <Center axis="horizontal" padding={4}>
      <HStack gap={4} wrap="wrap" hAlign="center">
        <Text type="supporting" color="secondary">
          {siteConfig.organisation}
        </Text>
        <Link href={siteConfig.website} type="supporting" isExternalLink>
          Website
        </Link>
        <Link href="/privacy" type="supporting">
          Privacy
        </Link>
        <Link href="/verify" type="supporting">
          Verify a certificate
        </Link>
      </HStack>
    </Center>
  </footer>
);
