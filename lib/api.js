import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ApiError } from "./errors";
import { apiUser } from "./guard";

export { ApiError };

// Wraps a route handler with sign-in and role checks and consistent error responses.
// `public: true` skips the sign-in check.
export const route = (handler, { roles, public: isPublic } = {}) =>
  async (req, context) => {
    try {
      const params = (await context?.params) ?? {};
      const user = isPublic ? null : await apiUser(roles);
      const result = await handler({ req, params, user });
      return result instanceof Response ? result : NextResponse.json(result ?? { ok: true });
    } catch (error) {
      if (error instanceof ApiError) return fail(error.status, error.message);
      if (error instanceof ZodError) {
        const issue = error.issues[0];
        return fail(400, `${issue.path.join(".") || "request"}: ${issue.message}`);
      }
      if (error?.code === "P2025") return fail(404, "Not found");
      if (error?.code === "P2002") return fail(409, "That already exists");
      console.error(error);
      return fail(500, "Something went wrong. Please try again.");
    }
  };

const fail = (status, error) => NextResponse.json({ error }, { status });

export const readBody = async (req, schema) => {
  const body = await req.json().catch(() => {
    throw new ApiError(400, "Invalid request");
  });
  return schema.parse(body);
};
