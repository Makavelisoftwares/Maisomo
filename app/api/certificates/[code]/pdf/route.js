import { NextResponse } from "next/server";
import { ApiError, route } from "@/lib/api";
import { certificatePdf } from "@/lib/certificate-pdf";
import { Prisma } from "@/lib/db";
import { appUrl } from "@/lib/mail";

export const GET = route(async ({ params, user }) => {
  const certificate = await Prisma.certificate.findUnique({
    where: { code: params.code },
    include: { course: { select: { ownerId: true } } },
  });
  const allowed =
    certificate &&
    (certificate.userId === user.id ||
      user.role === "SYSTEM_ADMIN" ||
      (user.role === "COURSE_ADMIN" && certificate.course?.ownerId === user.id));
  if (!allowed) throw new ApiError(404, "Certificate not found");
  if (certificate.revokedAt) throw new ApiError(410, "This certificate has been revoked");

  const template = await Prisma.certificateTemplate.upsert({ where: { id: 1 }, update: {}, create: {} });
  const pdf = await certificatePdf({ certificate, template, verifyUrl: appUrl(`/verify/${certificate.code}`) });

  return new NextResponse(pdf, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${certificate.code}.pdf"`,
    },
  });
});
