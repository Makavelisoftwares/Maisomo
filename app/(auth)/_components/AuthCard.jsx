"use client";

import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Divider } from "@astryxdesign/core/Divider";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import Image from "next/image";
import { signIn } from "next-auth/react";

export function AuthCard({ title, description, footerText, footerHref, footerLabel, children }) {
  return (
    <Card width="100%" maxWidth={420} padding={6}>
      <VStack gap={4}>
        <VStack gap={1}>
          <Heading level={1}>{title}</Heading>
          <Text color="secondary">{description}</Text>
        </VStack>

        <Button
          label="Continue with Google"
          icon={<Image src="/google.svg" alt="" height={20} width={20} />}
          onClick={() => signIn("google", { redirect: true, callbackUrl: window.location.origin })}
        />
        <Divider label="or" />

        {children}

        <HStack gap={1} hAlign="center">
          <Text type="supporting" color="secondary">
            {footerText}
          </Text>
          <Link href={footerHref} type="supporting">
            {footerLabel}
          </Link>
        </HStack>
      </VStack>
    </Card>
  );
}
