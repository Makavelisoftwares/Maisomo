import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Grid } from "@astryxdesign/core/Grid";
import { CourseCard } from "./CourseCard";
import { toCardCourse } from "./toCardCourse";

export const EnrolledCourses = ({ enrollments, userId }) => {
  if (enrollments.length === 0) {
    return (
      <EmptyState
        title="You are not enrolled in any course"
        description="Browse published courses to get started."
        actions={<Button label="Browse courses" variant="primary" href="/dashboard/search" />}
      />
    );
  }

  return (
    <Grid columns={{ minWidth: 280, max: 3 }} gap={4}>
      {enrollments.map((enrollment) => (
        <CourseCard
          key={enrollment.id}
          course={toCardCourse(enrollment.course)}
          userId={userId}
          isEnrolled
        />
      ))}
    </Grid>
  );
};
