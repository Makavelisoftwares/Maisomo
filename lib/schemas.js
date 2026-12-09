import * as z from "zod";
import { optionalText, optionalUrl, text } from "./validate";

export const course = z.object({
  title: text(160),
  description: text(5000),
  categoryId: text(),
  access: z.enum(["OPEN", "RESTRICTED"]),
  certificateEnabled: z.boolean(),
  image: optionalUrl,
});

export const heading = z.object({ title: text(160) });

export const quiz = z.object({
  title: text(160),
  instructions: optionalText(2000),
  kind: z.enum(["PRE", "LESSON", "POST"]),
  passMark: z.number().int().min(0).max(100),
  maxAttempts: z.number().int().min(0).max(100),
  isRequired: z.boolean(),
  lessonId: z.string().nullish(),
});

export const question = z
  .object({
    type: z.enum(["SINGLE", "MULTIPLE", "TRUE_FALSE", "SHORT_TEXT"]),
    prompt: text(2000),
    points: z.number().int().min(1).max(100),
    options: z.array(z.object({ text: text(500), isCorrect: z.boolean() })).min(1).max(10),
  })
  .superRefine((value, ctx) => {
    const correct = value.options.filter((option) => option.isCorrect).length;
    const problem = (message) => ctx.addIssue({ code: "custom", path: ["options"], message });
    if (value.type === "SHORT_TEXT") return;
    if (value.options.length < 2) return problem("add at least two options");
    if (value.type === "MULTIPLE") {
      if (correct < 1) problem("mark at least one correct option");
    } else if (correct !== 1) {
      problem("mark exactly one correct option");
    }
  });

// Short-text options are all accepted answers
export const questionData = ({ options, ...data }) => ({
  data,
  options: options.map((option, index) => ({
    text: option.text,
    isCorrect: data.type === "SHORT_TEXT" ? true : option.isCorrect,
    position: index + 1,
  })),
});
