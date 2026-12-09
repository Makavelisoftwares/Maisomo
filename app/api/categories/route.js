import * as z from "zod";
import { readBody, route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { ADMIN } from "@/lib/roles";
import { text } from "@/lib/validate";

export const POST = route(
  async ({ req }) => {
    const data = await readBody(req, z.object({ name: text(80) }));
    await Prisma.category.create({ data });
  },
  { roles: ADMIN }
);
