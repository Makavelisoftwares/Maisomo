import * as z from "zod";
import { readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { ADMIN } from "@/lib/roles";
import { optionalText, text, uploadUrl } from "@/lib/validate";

const schema = z.object({
  heading: text(80),
  body: text(190),
  signatoryName: optionalText(80),
  signatoryTitle: optionalText(80),
  signatureUrl: z.union([uploadUrl, z.literal("")]).optional(),
});

export const PUT = route(
  async ({ req }) => {
    const data = await readBody(req, schema);
    if (data.signatureUrl === "") data.signatureUrl = null;
    await Prisma.certificateTemplate.upsert({ where: { id: 1 }, update: data, create: data });
  },
  { roles: ADMIN }
);
