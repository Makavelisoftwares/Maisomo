import moment from "moment";
import { Prisma } from "@/lib/db";
import { ServerSession } from "@/utils/ServerSession";
import { CoursesTable } from "./CoursesTable";

export const MyCourses = async () => {
  const { email } = await ServerSession();
  const User = await Prisma.user.findUnique({
    where: {
      email: email,
    },
  });
  const courses = await Prisma.course.findMany({
    where: {
      instructorId: User?.id,
    },
    include: {
      category: true,
    },
  });

  return (
    <CoursesTable
      courses={courses.map((course) => ({
        id: course.id,
        title: course.title ?? "Untitled course",
        category: course.category?.name ?? "",
        status: course.published ? "Published" : "Draft",
        updatedOn: moment(course.updatedAt).format("YYYY-MM-DD"),
      }))}
    />
  );
};
