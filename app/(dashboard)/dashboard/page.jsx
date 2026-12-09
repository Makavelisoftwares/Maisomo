import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { Prisma } from "@/lib/db";
import { ServerSession } from "@/utils/ServerSession";
import { EnrolledCourses } from "../_components/EnrolledCourses";

async function DasboardPage() {
  const { user } = await ServerSession();

  if (!user) {
    return redirect("/auth/sign-in");
  }

  // CHECKING FOR ROLE
  const User = await Prisma.user.findUnique({
    where: {
      email: user?.email,
    },
  });

  if (!User) {
    return redirect("/auth/sign-in");
  }

  if (User.role == "NONE") {
    return redirect("/role");
  }

  const enrollments = await Prisma.enrollment.findMany({
    where: {
      studentId: User.id,
    },
    include: {
      course: {
        include: {
          instructor: true,
          chapters: true,
        },
      },
    },
  });

  if (User.role == "STUDENT") {
    if (enrollments.length == 0) {
      return redirect("/dashboard/search");
    }

    return (
      <>
        <PageHeader
          title="My enrolments"
          description={`You are enrolled in ${enrollments.length} ${enrollments.length === 1 ? "course" : "courses"}.`}
        />
        <EnrolledCourses enrollments={enrollments} userId={User.id} />
      </>
    );
  }

  const own = { instructorId: User.id };
  const [courses, published, chapters, enrolments] = await Promise.all([
    Prisma.course.count({ where: own }),
    Prisma.course.count({ where: { ...own, published: true } }),
    Prisma.chapter.count({ where: { course: own } }),
    Prisma.enrollment.count({ where: { course: own } }),
  ]);

  const stats = [
    { label: "Your courses", value: courses },
    { label: "Published", value: published },
    { label: "Chapters", value: chapters },
    { label: "Enrolments", value: enrolments },
  ];

  return (
    <>
      <PageHeader title={`Welcome, ${User.name ?? "instructor"}`} description="An overview of your teaching." />
      <Grid columns={{ minWidth: 200, max: 4 }} gap={4}>
        {stats.map((stat) => (
          <Card key={stat.label}>
            <VStack gap={1}>
              <Text type="supporting" color="secondary">
                {stat.label}
              </Text>
              <Text type="display-2" hasTabularNumbers>
                {stat.value}
              </Text>
            </VStack>
          </Card>
        ))}
      </Grid>
      <Heading level={2}>Enrolled courses</Heading>
      <EnrolledCourses enrollments={enrollments} userId={User.id} />
    </>
  );
}

export default DasboardPage;
