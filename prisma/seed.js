// Adds the course categories. Safe to run repeatedly: existing names are skipped.
// Run with `npm run db:seed`.
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const categories = [
  "Programming",
  "Web Development",
  "Data Science",
  "Artificial Intelligence",
  "Design",
  "Business",
  "Marketing",
  "Mathematics",
  "Science",
  "Languages",
  "Personal Development",
];

async function main() {
  // Category.name has no unique constraint, so look up by name instead of upserting
  const existing = await prisma.category.findMany({ select: { name: true } });
  const names = new Set(existing.map((category) => category.name?.toLowerCase()));
  const missing = categories.filter((name) => !names.has(name.toLowerCase()));

  if (missing.length > 0) {
    await prisma.category.createMany({ data: missing.map((name) => ({ name })) });
  }

  console.log(`Categories: ${missing.length} added, ${categories.length - missing.length} already present.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
