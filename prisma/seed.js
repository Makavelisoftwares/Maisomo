// Adds the course categories and the first system administrator.
// Safe to run repeatedly. Run with `npm run db:seed`.
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

const categories = [
  "Family Health and Wellbeing",
  "Women's Rights and Gender Justice",
  "Peace and Inclusive Communities",
  "Interfaith Collaboration",
  "Organisational Capacity",
  "Advocacy",
];

async function main() {
  await prisma.category.createMany({ data: categories.map((name) => ({ name })), skipDuplicates: true });

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (await prisma.user.count({ where: { role: "SYSTEM_ADMIN", deactivatedAt: null } })) return;

  if (!email || !password || password.length < 8) {
    console.log("No administrator yet. Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) and run again.");
    return;
  }

  // An existing account is promoted but keeps its own password
  await prisma.user.upsert({
    where: { email },
    update: { role: "SYSTEM_ADMIN", deactivatedAt: null },
    create: {
      email,
      name: "System Administrator",
      firstname: "System",
      lastname: "Administrator",
      password: await bcrypt.hash(password, 12),
      role: "SYSTEM_ADMIN",
    },
  });
  console.log(`Administrator ready: ${email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
