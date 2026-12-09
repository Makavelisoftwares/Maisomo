import { NextResponse } from "next/server";
import { ApiError, route } from "@/lib/api";
import { toCsv } from "@/lib/csv";
import { reports } from "@/lib/reports";
import { STAFF } from "@/lib/roles";

export const GET = route(
  async ({ req, params, user }) => {
    const report = Object.hasOwn(reports, params.type) && reports[params.type];
    if (!report || (report.adminOnly && user.role !== "SYSTEM_ADMIN")) {
      throw new ApiError(404, "Report not found");
    }
    const courseId = new URL(req.url).searchParams.get("courseId") || undefined;
    const { columns, rows } = await report.run(user, courseId);

    return new NextResponse(toCsv(columns, rows), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${params.type}-report.csv"`,
      },
    });
  },
  { roles: STAFF }
);
