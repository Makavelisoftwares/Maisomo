import { Button } from "@astryxdesign/core/Button";
import { PageHeader } from "@/components/PageHeader";
import { flattenLessons, outlineInclude } from "@/lib/courses";
import { Prisma } from "@/lib/db";
import { pageUser } from "@/lib/guard";
import { CourseCard } from "../../_components/CourseCard";
import { CatalogGrid } from "./CatalogGrid";

export const metadata = { title: "Course catalogue" };

export default async function CatalogPage() {
  const user = await pageUser();
  const enrolled = { some: { userId: user.id, withdrawnAt: null } };

  const [courses, categories] = await Promise.all([
    Prisma.course.findMany({
      // Restricted courses are only listed for people already enrolled
      where: { status: "PUBLISHED", OR: [{ access: "OPEN" }, { enrollments: enrolled }] },
      include: { ...outlineInclude, category: true },
      orderBy: { createdAt: "desc" },
    }),
    Prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <>
      <PageHeader title="Course catalogue" description="Choose a course and learn at your own pace." />
      <CatalogGrid
        categories={categories}
        items={courses.map((course) => ({
          id: course.id,
          title: course.title,
          categoryId: course.categoryId,
          card: (
            <CourseCard
              course={course}
              lessonCount={flattenLessons(course).length}
              actions={<Button label="View course" variant="primary" href={`/dashboard/courses/${course.id}`} />}
            />
          ),
        }))}
      />
    </>
  );
}
