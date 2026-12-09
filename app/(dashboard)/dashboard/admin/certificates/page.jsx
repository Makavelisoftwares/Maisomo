import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { ActionButton } from "@/components/ActionButton";
import { ApiForm } from "@/components/ApiForm";
import { DataTable } from "@/components/DataTable";
import { DownloadButton } from "@/components/DownloadButton";
import { PageHeader } from "@/components/PageHeader";
import { UploadField } from "@/components/UploadField";
import { Prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { pageUser } from "@/lib/guard";
import { ADMIN } from "@/lib/roles";

export const metadata = { title: "Certificates" };

export default async function AdminCertificatesPage() {
  await pageUser(ADMIN);
  const [certificates, template] = await Promise.all([
    Prisma.certificate.findMany({ orderBy: { issuedAt: "desc" } }),
    Prisma.certificateTemplate.upsert({ where: { id: 1 }, update: {}, create: {} }),
  ]);
  const { id, signatureUrl, ...wording } = template;
  const field = (name, label, extra = {}) => ({ name, label, defaultValue: wording[name], ...extra });

  return (
    <>
      <PageHeader title="Certificates" description="Check issued certificates and edit the template." />

      <DataTable
        emptyTitle="No certificates issued yet"
        columns={[
          { key: "code", header: "Number" },
          { key: "learner", header: "Learner" },
          { key: "course", header: "Course" },
          { key: "issued", header: "Issued" },
          { key: "status", header: "Status" },
          { key: "actions", header: "" },
        ]}
        rows={certificates.map((c) => ({
          id: c.id,
          code: c.code,
          learner: c.learnerName,
          course: c.courseTitle,
          issued: formatDate(c.issuedAt),
          status: <Badge variant={c.revokedAt ? "error" : "success"} label={c.revokedAt ? "Revoked" : "Valid"} />,
          actions: (
            <HStack gap={1}>
              <Link href={`/verify/${c.code}`}>Verify</Link>
              {!c.revokedAt && <DownloadButton href={`/api/certificates/${c.code}/pdf`} label="PDF" size="sm" variant="ghost" />}
              <ActionButton
                label={c.revokedAt ? "Restore" : "Revoke"}
                size="sm"
                variant="ghost"
                method="patch"
                url={`/api/admin/certificates/${c.id}`}
                body={{ revoked: !c.revokedAt }}
                confirm={{
                  title: c.revokedAt ? "Restore this certificate?" : "Revoke this certificate?",
                  description: `${c.learnerName}: ${c.courseTitle}`,
                }}
              />
            </HStack>
          ),
        }))}
      />

      <Card maxWidth={640} padding={5}>
        <VStack gap={3}>
          <Heading level={2}>Certificate template</Heading>
          <Text color="secondary" display="block">
            The F2AN logo and colours are added automatically.
          </Text>
          <ApiForm
            method="put"
            url="/api/admin/certificate-template"
            success="Template saved"
            fields={[
              field("heading", "Heading"),
              field("body", "Sentence before the course title"),
              field("signatoryName", "Signatory name", { optional: true }),
              field("signatoryTitle", "Signatory title", { optional: true }),
            ]}
          />
          <Text type="supporting" color="secondary">
            Signature image (PNG or JPG){signatureUrl ? " · one is set" : ""}
          </Text>
          <HStack gap={2}>
            <UploadField
              endpoint="image"
              method="put"
              url="/api/admin/certificate-template"
              field="signatureUrl"
              extra={wording}
              success="Signature saved"
            />
          </HStack>
        </VStack>
      </Card>
    </>
  );
}
