import { PrismaClient } from "@prisma/client";

// Reused across hot reloads, so development does not exhaust database connections
const globalForPrisma = globalThis;
export const Prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = Prisma;
