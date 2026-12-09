// What a learner still has to do. Every lesson counts, and so does every required
// quiz: it must be passed, except a pre-course assessment, which only has to be taken.
export const courseProgress = ({ lessonIds, completedLessonIds, quizzes, attempts }) => {
  const done = new Set(completedLessonIds);
  const required = quizzes.filter((quiz) => quiz.isRequired);

  const quizDone = (quiz) =>
    attempts.some((attempt) => attempt.quizId === quiz.id && (quiz.kind === "PRE" || attempt.passed));

  const total = lessonIds.length + required.length;
  const completed = lessonIds.filter((id) => done.has(id)).length + required.filter(quizDone).length;

  return {
    total,
    completed,
    percent: total ? Math.floor((completed * 100) / total) : 0,
    isComplete: total > 0 && completed === total,
  };
};
