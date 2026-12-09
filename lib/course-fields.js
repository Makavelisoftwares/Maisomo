// Fields of the course details form, used when creating and editing
export const courseFields = (categories, course = {}) => [
  { name: "title", label: "Course title", defaultValue: course.title },
  { name: "description", label: "Description", type: "textarea", defaultValue: course.description },
  {
    name: "categoryId",
    label: "Category",
    type: "select",
    options: categories.map((c) => ({ value: c.id, label: c.name })),
    defaultValue: course.categoryId,
  },
  {
    name: "access",
    label: "Who can join",
    type: "select",
    options: [
      { value: "OPEN", label: "Any registered user" },
      { value: "RESTRICTED", label: "Only people an administrator enrols" },
    ],
    defaultValue: course.access ?? "OPEN",
  },
  {
    name: "certificateEnabled",
    label: "Issue a certificate on completion",
    type: "checkbox",
    defaultValue: course.certificateEnabled ?? true,
  },
];

export const quizFields = (lessons, quiz = {}) => [
  { name: "title", label: "Title", defaultValue: quiz.title },
  { name: "instructions", label: "Instructions", type: "textarea", optional: true, defaultValue: quiz.instructions ?? "" },
  {
    name: "kind",
    label: "When is it taken",
    type: "select",
    options: [
      { value: "PRE", label: "Before the course (pre-assessment)" },
      { value: "LESSON", label: "During the course" },
      { value: "POST", label: "At the end (post-assessment)" },
    ],
    defaultValue: quiz.kind ?? "LESSON",
  },
  {
    name: "lessonId",
    label: "Show under lesson",
    type: "select",
    optional: true,
    options: [{ value: "", label: "No particular lesson" }, ...lessons.map((l) => ({ value: l.id, label: l.title }))],
    defaultValue: quiz.lessonId ?? "",
  },
  { name: "passMark", label: "Pass mark (%)", type: "number", defaultValue: quiz.passMark ?? 70 },
  { name: "maxAttempts", label: "Attempts allowed (0 = unlimited)", type: "number", defaultValue: quiz.maxAttempts ?? 0 },
  { name: "isRequired", label: "Required to complete the course", type: "checkbox", defaultValue: quiz.isRequired ?? true },
];
