// Finds the course behind a module, topic, lesson, quiz or question and checks
// that the user may manage it.
import { Prisma } from "./db";
import { ApiError } from "./errors";
import { apiManagedCourse } from "./guard";

const found = (record) => {
  if (!record) throw new ApiError(404, "Not found");
  return record;
};

export const managedModule = async (user, id) => {
  const record = found(await Prisma.module.findUnique({ where: { id } }));
  await apiManagedCourse(user, record.courseId);
  return record;
};

export const managedTopic = async (user, id) => {
  const topic = found(await Prisma.topic.findUnique({ where: { id }, include: { module: true } }));
  await apiManagedCourse(user, topic.module.courseId);
  return topic;
};

export const managedLesson = async (user, id) => {
  const lesson = found(
    await Prisma.lesson.findUnique({ where: { id }, include: { topic: { include: { module: true } } } })
  );
  await apiManagedCourse(user, lesson.topic.module.courseId);
  return lesson;
};

export const managedQuiz = async (user, id) => {
  const quiz = found(await Prisma.quiz.findUnique({ where: { id } }));
  await apiManagedCourse(user, quiz.courseId);
  return quiz;
};

export const managedQuestion = async (user, id) => {
  const question = found(await Prisma.question.findUnique({ where: { id }, include: { quiz: true } }));
  await apiManagedCourse(user, question.quiz.courseId);
  return question;
};

export const nextPosition = async (model, where) => {
  const last = await Prisma[model].findFirst({ where, orderBy: { position: "desc" } });
  return (last?.position ?? 0) + 1;
};

// Swaps an item with its neighbour among the siblings matched by `where`
export const move = async (model, item, where, direction) => {
  const neighbour = await Prisma[model].findFirst({
    where: { ...where, position: direction === "up" ? { lt: item.position } : { gt: item.position } },
    orderBy: { position: direction === "up" ? "desc" : "asc" },
  });
  if (!neighbour) return;
  await Prisma.$transaction([
    Prisma[model].update({ where: { id: item.id }, data: { position: neighbour.position } }),
    Prisma[model].update({ where: { id: neighbour.id }, data: { position: item.position } }),
  ]);
};
