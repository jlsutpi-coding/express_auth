import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";
import { baseEnv } from "../src/config/env";
import { hashPassword } from "../src/utils/helpers";

const adapter = new PrismaMariaDb(baseEnv.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

async function main() {
  // ---- Admin user ----
  const hashedPasswordAdmin = await hashPassword(baseEnv.ADMIN_PASSWORD);
  const admin = await prisma.user.upsert({
    where: { email: baseEnv.ADMIN_EMAIL },
    update: {
      username: baseEnv.ADMIN_NAME,
      passwordHash: hashedPasswordAdmin,
      role: "ADMIN",
    },
    create: {
      username: baseEnv.ADMIN_NAME,
      email: baseEnv.ADMIN_EMAIL,
      passwordHash: hashedPasswordAdmin,
      role: "ADMIN",
    },
    select: { id: true, email: true, username: true },
  });

  console.log("Admin user created:", admin);

  //  ---- Normal user ----

  const defaultPassword = "User@123";
  const hashedPassword = await hashPassword(defaultPassword);

  const users = Array.from({ length: 5 }, (_, i) => {
    const number = i + 1;
    return {
      username: `User ${number}`,
      email: `user${number}@gmail.com`,
      passwordHash: hashedPassword,
      role: "USER" as const,
    };
  });

  for (const user of users) {
    const created = await prisma.user.upsert({
      where: {
        email: user.email,
      },
      update: {
        username: user.username,
        passwordHash: user.passwordHash,
        role: user.role,
      },
      create: user,
      select: { id: true, username: true, email: true, role: true },
    });
    console.log("Normal user created", created);
  }
  console.log("Seeding complete!");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
