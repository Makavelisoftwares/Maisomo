// All access control lives here. Pages use the page* helpers, API routes the api* ones.
import { cache } from "react";
import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { ApiError } from "./errors";
import { Prisma } from "./db";
import { AuthOptions } from "@/utils/AuthOptions";

// Read from the database on each request, so a deactivation or role change applies at once
export const getCurrentUser = cache(async () => {
  const session = await getServerSession(AuthOptions);
  if (!session?.user?.id) return null;

  const user = await Prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user || user.deactivatedAt || user.sessionVersion !== session.user.version) return null;

  const { password, ...safe } = user;
  return { ...safe, hasPassword: Boolean(password) };
});

export const pageUser = async (roles) => {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");
  if (!user.consentAt) redirect("/consent");
  if (roles && !roles.includes(user.role)) redirect("/dashboard");
  return user;
};

export const apiUser = async (roles) => {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, "Please sign in");
  if (roles && !roles.includes(user.role)) throw new ApiError(403, "You are not allowed to do this");
  return user;
};

// Course administrators manage their own courses; system administrators manage all
export const canManageCourse = (user, course) =>
  user.role === "SYSTEM_ADMIN" || (user.role === "COURSE_ADMIN" && course.ownerId === user.id);

export const courseScope = (user) => (user.role === "SYSTEM_ADMIN" ? {} : { ownerId: user.id });

export const pageManagedCourse = async (courseId, args = {}) => {
  const user = await pageUser(["COURSE_ADMIN", "SYSTEM_ADMIN"]);
  const course = await Prisma.course.findUnique({ where: { id: courseId }, ...args });
  if (!course || !canManageCourse(user, course)) notFound();
  return { user, course };
};

export const apiManagedCourse = async (user, courseId) => {
  const course = courseId && (await Prisma.course.findUnique({ where: { id: courseId } }));
  // The same answer for "missing" and "not yours", so ids cannot be probed
  if (!course || !canManageCourse(user, course)) throw new ApiError(404, "Course not found");
  return course;
};
