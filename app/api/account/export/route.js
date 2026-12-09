import { NextResponse } from "next/server";
import { route } from "@/lib/api";
import { Prisma } from "@/lib/db";

// A learner's copy of the data held about them
export const GET = route(async ({ user }) => {
  const record = await Prisma.user.findUnique({
    where: { id: user.id },
    include: {
      enrollments: { include: { course: { select: { title: true } }, progress: true, attempts: true } },
      certificates: true,
      activity: true,
    },
  });
  const { password, sessionVersion, ...data } = record;

  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="my-data.json"',
    },
  });
});
