import { NextResponse } from "next/server";
import { route } from "@/lib/api";
import { Prisma } from "@/lib/db";
import { ADMIN } from "@/lib/roles";

// Everything F2AN owns, for backup or migration to another system.
// Password hashes, sign-in tokens and reset links are left out.
const tables = [
  "category", "course", "module", "topic", "lesson", "resource", "enrollment", "lessonProgress",
  "quiz", "question", "option", "quizAttempt", "certificate", "certificateTemplate", "announcement",
  "activityEvent", "emailLog",
];

export const GET = route(
  async () => {
    const data = { exportedAt: new Date().toISOString() };
    data.user = (await Prisma.user.findMany()).map(({ password, sessionVersion, ...user }) => user);
    for (const table of tables) data[table] = await Prisma[table].findMany();

    return new NextResponse(JSON.stringify(data, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="f2an-lms-export-${data.exportedAt.slice(0, 10)}.json"`,
      },
    });
  },
  { roles: ADMIN }
);
