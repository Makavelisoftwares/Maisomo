const normalise = (value) => String(value ?? "").trim().replace(/\s+/g, " ").toLocaleLowerCase();

// question: { id, type, points, options: [{ id, text, isCorrect }] }
export const isCorrect = (question, answer) => {
  const correct = question.options.filter((option) => option.isCorrect);

  if (question.type === "SHORT_TEXT") {
    const given = normalise(answer);
    return given !== "" && question.options.some((option) => normalise(option.text) === given);
  }

  if (question.type === "MULTIPLE") {
    const chosen = new Set(Array.isArray(answer) ? answer : []);
    return chosen.size === correct.length && correct.every((option) => chosen.has(option.id));
  }

  return correct.some((option) => option.id === answer);
};

export const gradeQuiz = (quiz, answers = {}) => {
  const results = quiz.questions.map((question) => ({
    questionId: question.id,
    correct: isCorrect(question, answers[question.id]),
    points: question.points,
  }));
  const total = results.reduce((sum, result) => sum + result.points, 0);
  const earned = results.reduce((sum, result) => sum + (result.correct ? result.points : 0), 0);
  // Rounded down, so 69.9% does not pass a 70% mark
  const score = total ? Math.floor((earned * 100) / total) : 0;

  return { score, passed: score >= quiz.passMark, results };
};
