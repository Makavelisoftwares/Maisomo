import { CourseCatalog } from "@/app/(dashboard)/_components/CourseCatalog";
import { toCardCourse } from "@/app/(dashboard)/_components/toCardCourse";
import { PageHeader } from "@/components/PageHeader";
import { Prisma } from "@/lib/db";
import { ServerSession } from "@/utils/ServerSession";

async function BrowsePage() {
  const { email } = await ServerSession();
  const User = await Prisma.user.findUnique({
    where: {
      email: email,
    },
  });

  const Courses = await Prisma.course.findMany({
    where: {
      published: true,
      NOT: {
        instructorId: User?.id,
      },
    },
    include: {
      instructor: true,
      chapters: true,
    },
    orderBy: {
      updatedAt: "desc",
    },
  });

  const Category = await Prisma.category.findMany();
  const enrollments = await Prisma.enrollment.findMany({ where: { studentId: User?.id } });

  return (
    <>
      <PageHeader title="Browse courses" description="Find a course and enrol." />
      <CourseCatalog
        courses={Courses.map(toCardCourse)}
        categories={Category.map(({ id, name }) => ({ id, name }))}
        userId={User?.id}
        enrolledIds={enrollments.map((e) => e.courseId)}
      />
    </>
  );
}

export default BrowsePage;
