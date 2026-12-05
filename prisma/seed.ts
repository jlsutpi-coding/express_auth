import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";
import { baseEnv } from "../src/config/env";
import { hashPassword } from "../src/util/helpers";

const adapter = new PrismaMariaDb(baseEnv.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

async function main() {
  const hashedPasswrod = await hashPassword(baseEnv.ADMIN_PASSWORD);
  const admin = await prisma.user.upsert({
    where: { email: baseEnv.ADMIN_EMAIL },
    update: {
      username: baseEnv.ADMIN_NAME,
      passwordHash: hashedPasswrod,
      role: "ADMIN",
    },
    create: {
      username: baseEnv.ADMIN_NAME,
      email: baseEnv.ADMIN_EMAIL,
      passwordHash: hashedPasswrod,
      role: "ADMIN",
    },
    select: { id: true, email: true, username: true },
  });
  console.log("Admin user created:", admin);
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
