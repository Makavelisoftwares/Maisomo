import test from "node:test";
import assert from "node:assert/strict";
import { gradeQuiz, isCorrect } from "../lib/grading.js";
import { courseProgress } from "../lib/progress.js";
import { toCsv } from "../lib/csv.js";

const choice = (type, correct) => ({
  id: type,
  type,
  points: 1,
  options: ["a", "b", "c"].map((id) => ({ id, text: id, isCorrect: correct.includes(id) })),
});

test("single and true/false questions need the correct option", () => {
  assert.equal(isCorrect(choice("SINGLE", ["b"]), "b"), true);
  assert.equal(isCorrect(choice("SINGLE", ["b"]), "a"), false);
  assert.equal(isCorrect(choice("TRUE_FALSE", ["a"]), undefined), false);
});

test("multiple choice needs exactly the correct set", () => {
  const question = choice("MULTIPLE", ["a", "c"]);
  assert.equal(isCorrect(question, ["c", "a"]), true);
  assert.equal(isCorrect(question, ["a"]), false);
  assert.equal(isCorrect(question, ["a", "b", "c"]), false);
  assert.equal(isCorrect(question, "a"), false);
});

test("short text ignores case and extra spaces", () => {
  const question = { type: "SHORT_TEXT", options: [{ id: "1", text: "Faith to Action", isCorrect: true }] };
  assert.equal(isCorrect(question, "  faith  to ACTION "), true);
  assert.equal(isCorrect(question, ""), false);
});

test("score is weighted, rounded down and compared with the pass mark", () => {
  const quiz = {
    passMark: 67,
    questions: [
      { ...choice("SINGLE", ["a"]), id: "q1", points: 2 },
      { ...choice("SINGLE", ["a"]), id: "q2", points: 1 },
    ],
  };
  const result = gradeQuiz(quiz, { q1: "a", q2: "b" });
  assert.equal(result.score, 66);
  assert.equal(result.passed, false);
  assert.equal(gradeQuiz(quiz, { q1: "a", q2: "a" }).passed, true);
});

test("completion needs every lesson and required quiz", () => {
  const quizzes = [
    { id: "pre", kind: "PRE", isRequired: true },
    { id: "post", kind: "POST", isRequired: true },
    { id: "extra", kind: "LESSON", isRequired: false },
  ];
  const base = { lessonIds: ["l1"], completedLessonIds: ["l1"], quizzes };

  const failed = courseProgress({
    ...base,
    attempts: [{ quizId: "pre", passed: false }, { quizId: "post", passed: false }],
  });
  assert.equal(failed.isComplete, false);
  assert.equal(failed.percent, 66);

  const passed = courseProgress({
    ...base,
    attempts: [{ quizId: "pre", passed: false }, { quizId: "post", passed: true }],
  });
  assert.equal(passed.isComplete, true);
});

test("an empty course is never complete", () => {
  const result = courseProgress({ lessonIds: [], completedLessonIds: [], quizzes: [], attempts: [] });
  assert.equal(result.isComplete, false);
});

test("CSV quotes values and neutralises spreadsheet formulas", () => {
  const csv = toCsv(
    [{ key: "name", header: "Name" }, { key: "score", header: "Score" }],
    [{ name: '=HYPERLINK("x")', score: -1 }, { name: "Doe, Jane", score: 90 }]
  );
  assert.equal(csv, '﻿Name,Score\r\n"\'=HYPERLINK(""x"")",-1\r\n"Doe, Jane",90');
});
