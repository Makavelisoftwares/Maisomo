import { Banner } from "@astryxdesign/core/Banner";
import { Center } from "@astryxdesign/core/Center";
import { Text } from "@astryxdesign/core/Text";
import { Prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { AuthCard } from "../../(auth)/_components/AuthCard";

export const metadata = { title: "Certificate verification", robots: { index: false } };

export default async function VerifyResultPage({ params }) {
  const { code } = await params;
  const certificate = await Prisma.certificate.findUnique({ where: { code } });

  return (
    <main>
      <Center minHeight="100dvh" padding={4}>
        <AuthCard title="Certificate verification" footerText="Check another?" footerHref="/verify" footerLabel="Verify">
          {!certificate ? (
            <Banner status="error" title="No certificate has this number" />
          ) : certificate.revokedAt ? (
            <Banner status="error" title="This certificate has been revoked" />
          ) : (
            <>
              <Banner status="success" title="This certificate is genuine" />
              <Text display="block">
                <strong>{certificate.learnerName}</strong> completed <strong>{certificate.courseTitle}</strong> on{" "}
                {formatDate(certificate.issuedAt)}.
              </Text>
              <Text type="supporting" color="secondary">
                {certificate.code}
              </Text>
            </>
          )}
        </AuthCard>
      </Center>
    </main>
  );
}
