import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { DownloadButton } from "@/components/DownloadButton";
import { PageHeader } from "@/components/PageHeader";
import { Prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { pageUser } from "@/lib/guard";

export const metadata = { title: "My certificates" };

export default async function CertificatesPage() {
  const user = await pageUser();
  const certificates = await Prisma.certificate.findMany({ where: { userId: user.id }, orderBy: { issuedAt: "desc" } });

  return (
    <>
      <PageHeader title="My certificates" description="Certificates are issued when you complete a course." />
      {certificates.length === 0 && <EmptyState title="No certificates yet" />}
      <VStack gap={3}>
        {certificates.map((certificate) => (
          <Card key={certificate.id}>
            <HStack gap={3} hAlign="between" vAlign="center" wrap="wrap">
              <VStack gap={1}>
                <Heading level={2}>{certificate.courseTitle}</Heading>
                <Text type="supporting" color="secondary">
                  Issued {formatDate(certificate.issuedAt)} · {certificate.code}
                </Text>
                <Link href={`/verify/${certificate.code}`} type="supporting">
                  Verification page
                </Link>
              </VStack>
              {certificate.revokedAt ? (
                <Badge variant="error" label="Revoked" />
              ) : (
                <DownloadButton href={`/api/certificates/${certificate.code}/pdf`} label="Download PDF" variant="primary" />
              )}
            </HStack>
          </Card>
        ))}
      </VStack>
    </>
  );
}
