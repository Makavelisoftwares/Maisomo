import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { PageHeader } from "@/components/PageHeader";
import { flattenLessons, learnerCourses } from "@/lib/courses";
import { Prisma } from "@/lib/db";
import { formatDate, plural } from "@/lib/format";
import { pageUser } from "@/lib/guard";
import { CourseCard } from "../_components/CourseCard";

export const metadata = { title: "My learning" };

export default async function DashboardPage() {
  const user = await pageUser();
  const courses = await learnerCourses(user.id);
  const announcements = await Prisma.announcement.findMany({
    where: { OR: [{ courseId: null }, { courseId: { in: courses.map((item) => item.course.id) } }] },
    include: { course: { select: { title: true } } },
    orderBy: { createdAt: "desc" },
    take: 3,
  });
  const completed = courses.filter((item) => item.enrollment.completedAt).length;

  return (
    <>
      <PageHeader
        title={`Welcome, ${user.firstname || user.name || "learner"}`}
        description={
          courses.length
            ? `You are enrolled in ${plural(courses.length, "course")} and have completed ${completed}.`
            : "Pick a course to start learning."
        }
      />

      {announcements.length > 0 && (
        <VStack gap={2}>
          <Heading level={2}>Updates</Heading>
          {announcements.map((item) => (
            <Card key={item.id}>
              <VStack gap={1}>
                <Heading level={3}>{item.title}</Heading>
                <Text type="supporting" color="secondary">
                  {item.course?.title ?? "All learners"} · {formatDate(item.createdAt)}
                </Text>
                <Text display="block">{item.body}</Text>
              </VStack>
            </Card>
          ))}
        </VStack>
      )}

      {courses.length === 0 ? (
        <EmptyState
          title="You are not enrolled in any course"
          description="Browse the catalogue to get started."
          actions={<Button label="Browse courses" variant="primary" href="/dashboard/catalog" />}
        />
      ) : (
        <Grid columns={{ minWidth: 280, max: 3 }} gap={4}>
          {courses.map(({ course, enrollment, progress }) => {
            const lessons = flattenLessons(course);
            // Resume where the learner stopped
            const resume = lessons.find((lesson) => lesson.id === enrollment.lastLessonId) ?? lessons[0];
            return (
              <CourseCard
                key={course.id}
                course={course}
                lessonCount={lessons.length}
                percent={progress.percent}
                completed={Boolean(enrollment.completedAt)}
                actions={
                  <>
                    <Button label="Overview" variant="ghost" href={`/dashboard/courses/${course.id}`} />
                    {resume && (
                      <Button
                        label={enrollment.lastLessonId ? "Resume" : "Start"}
                        variant="primary"
                        href={`/dashboard/courses/${course.id}/lessons/${resume.id}`}
                      />
                    )}
                  </>
                }
              />
            );
          })}
        </Grid>
      )}
    </>
  );
}
