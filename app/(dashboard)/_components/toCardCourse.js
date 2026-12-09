import moment from "moment";
import { excerpt } from "@/lib/text";

// Only the fields a card shows, so full user records are not sent to the browser.
export const toCardCourse = (course) => ({
  id: course.id,
  categoryId: course.categoryId,
  title: course.title ?? "Untitled course",
  summary: excerpt(course.description),
  chapterCount: course.chapters?.length ?? 0,
  instructorName: course.instructor?.name || "Instructor",
  instructorImage: course.instructor?.image ?? null,
  updatedOn: moment(course.updatedAt).format("YYYY-MM-DD"),
});
