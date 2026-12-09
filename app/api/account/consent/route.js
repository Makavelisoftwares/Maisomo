import * as z from "zod";
import { readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";

export const POST = route(async ({ req, user }) => {
  await readBody(req, z.object({ consent: z.literal(true, { error: "You must accept the privacy notice" }) }));
  await Prisma.user.update({ where: { id: user.id }, data: { consentAt: new Date() } });
});
