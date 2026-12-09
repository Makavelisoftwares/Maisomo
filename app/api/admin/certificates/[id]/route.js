import * as z from "zod";
import { readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { ADMIN } from "@/lib/roles";
import { optionalText } from "@/lib/validate";

export const PATCH = route(
  async ({ req, params }) => {
    const data = await readBody(req, z.object({ revoked: z.boolean(), reason: optionalText(190) }));
    await Prisma.certificate.update({
      where: { id: params.id },
      data: {
        revokedAt: data.revoked ? new Date() : null,
        revokedReason: data.revoked ? data.reason || null : null,
      },
    });
  },
  { roles: ADMIN }
);
