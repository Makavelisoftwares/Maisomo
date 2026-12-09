import { outlineInclude, progressFor } from "./courses";
import { Prisma } from "./db";
import { formatDate } from "./format";
import { courseScope } from "./guard";
import { ROLES } from "./roles";

const column = (key, header) => ({ key, header });
const average = (values) => (values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : "");
const percent = (part, whole) => (whole ? Math.round((part * 100) / whole) : 0);

// Course administrators only see figures for their own courses
export const reports = {
  courses: {
    title: "Course performance",
    run: async (user) => {
      const courses = await Prisma.course.findMany({
        where: courseScope(user),
        orderBy: { title: "asc" },
        include: {
          enrollments: { select: { completedAt: true, withdrawnAt: true, attempts: { select: { score: true } } } },
          _count: { select: { certificates: true } },
        },
      });
      return {
        columns: [
          column("course", "Course"),
          column("status", "Status"),
          column("enrolled", "Enrolled"),
          column("completed", "Completed"),
          column("rate", "Completion rate %"),
          column("score", "Average quiz score %"),
          column("certificates", "Certificates"),
        ],
        rows: courses.map((course) => {
          const active = course.enrollments.filter((e) => !e.withdrawnAt);
          const completed = active.filter((e) => e.completedAt).length;
          return {
            id: course.id,
            course: course.title,
            status: course.status.toLowerCase(),
            enrolled: active.length,
            completed,
            rate: percent(completed, active.length),
            score: average(active.flatMap((e) => e.attempts.map((a) => a.score))),
            certificates: course._count.certificates,
          };
        }),
      };
    },
  },

  learners: {
    title: "Learner progress",
    run: async (user, courseId) => {
      const courses = await Prisma.course.findMany({
        where: { ...courseScope(user), ...(courseId ? { id: courseId } : {}) },
        include: {
          ...outlineInclude,
          quizzes: true,
          enrollments: { where: { withdrawnAt: null }, include: { user: true, progress: true, attempts: true } },
        },
      });
      return {
        columns: [
          column("learner", "Learner"),
          column("email", "Email"),
          column("course", "Course"),
          column("enrolled", "Enrolled on"),
          column("progress", "Progress %"),
          column("score", "Average quiz score %"),
          column("completed", "Completed on"),
          column("lastActive", "Last in course"),
        ],
        rows: courses.flatMap((course) =>
          course.enrollments.map((e) => ({
            id: e.id,
            userId: e.userId,
            learner: e.user.name ?? "",
            email: e.user.email,
            course: course.title,
            enrolled: formatDate(e.createdAt),
            progress: progressFor(course, course.quizzes, e).percent,
            score: average(e.attempts.map((a) => a.score)),
            completed: formatDate(e.completedAt),
            lastActive: formatDate(e.lastAccessedAt),
          }))
        ),
      };
    },
  },

  scores: {
    title: "Assessment results",
    run: async (user, courseId) => {
      const attempts = await Prisma.quizAttempt.findMany({
        where: { quiz: { course: courseScope(user), ...(courseId ? { courseId } : {}) } },
        orderBy: { createdAt: "desc" },
        include: { quiz: { include: { course: true } }, enrollment: { include: { user: true } } },
      });
      return {
        columns: [
          column("date", "Date"),
          column("learner", "Learner"),
          column("email", "Email"),
          column("course", "Course"),
          column("quiz", "Assessment"),
          column("kind", "Type"),
          column("score", "Score %"),
          column("result", "Result"),
        ],
        rows: attempts.map((a) => ({
          id: a.id,
          date: formatDate(a.createdAt),
          learner: a.enrollment.user.name ?? "",
          email: a.enrollment.user.email,
          course: a.quiz.course.title,
          quiz: a.quiz.title,
          kind: { PRE: "Pre-course", LESSON: "In course", POST: "Post-course" }[a.quiz.kind],
          score: a.score,
          result: a.passed ? "Passed" : "Not passed",
        })),
      };
    },
  },

  certificates: {
    title: "Certificates issued",
    run: async (user) => {
      const certificates = await Prisma.certificate.findMany({
        where: user.role === "SYSTEM_ADMIN" ? {} : { course: courseScope(user) },
        orderBy: { issuedAt: "desc" },
      });
      return {
        columns: [
          column("code", "Certificate number"),
          column("learner", "Learner"),
          column("course", "Course"),
          column("issued", "Issued on"),
          column("status", "Status"),
        ],
        rows: certificates.map((c) => ({
          id: c.id,
          code: c.code,
          learner: c.learnerName,
          course: c.courseTitle,
          issued: formatDate(c.issuedAt),
          status: c.revokedAt ? "Revoked" : "Valid",
        })),
      };
    },
  },

  users: {
    title: "Registered users and activity",
    adminOnly: true,
    run: async () => {
      const users = await Prisma.user.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { enrollments: true, activity: true } } },
      });
      return {
        columns: [
          column("name", "Name"),
          column("email", "Email"),
          column("role", "Role"),
          column("country", "Country"),
          column("organisation", "Organisation"),
          column("joined", "Registered on"),
          column("lastActive", "Last active"),
          column("enrolments", "Enrolments"),
          column("actions", "Recorded actions"),
          column("status", "Status"),
        ],
        rows: users.map((u) => ({
          id: u.id,
          name: u.name ?? "",
          email: u.email,
          role: ROLES[u.role],
          country: u.country ?? "",
          organisation: u.organisation ?? "",
          joined: formatDate(u.createdAt),
          lastActive: formatDate(u.lastActiveAt),
          enrolments: u._count.enrollments,
          actions: u._count.activity,
          status: u.deactivatedAt ? "Deactivated" : "Active",
        })),
      };
    },
  },
};
