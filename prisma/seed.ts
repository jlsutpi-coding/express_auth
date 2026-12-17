import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";
import { hashPassword } from "../src/utils/helpers";
import { registerValidationSchema } from "../src/schemas/auth.schema";
import z from "zod";
import {
  normalizeDisplayName,
  normalizeEmail,
  normalizeIdentifier,
} from "../src/utils/normalize";
import { safeUserSelect } from "../src/types/user.select";
import { baseEnv } from "../src/configs/env.base";

const adapter = new PrismaMariaDb(baseEnv.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

async function main() {
  // ---- Admin user ----

  const result = registerValidationSchema.safeParse({
    email: baseEnv.ADMIN_EMAIL,
    username: baseEnv.ADMIN_NAME,
    displayName: baseEnv.ADMIN_NAME,
    password: baseEnv.ADMIN_PASSWORD,
  });

  if (!result.success) {
    console.error(
      "Admin seed validation failed:",
      z.treeifyError(result.error),
    );
    process.exit(1);
  }

  const hashedPasswordAdmin = await hashPassword(result.data.password);
  const normalizedUsername = normalizeIdentifier(result.data.username);
  const normalizedDisplayName = normalizeDisplayName(
    result.data.displayName,
    normalizedUsername,
  );
  const normalizedEmail = normalizeEmail(result.data.email);

  if (!normalizedEmail) {
    console.error("Admin seed requires a valid ADMIN_EMAIL.");
    process.exit(1);
  }

  const admin = await prisma.user.upsert({
    where: { email: normalizedEmail },
    update: {
      username: normalizedUsername,
      passwordHash: hashedPasswordAdmin,
      displayName: normalizedDisplayName,
      role: "ADMIN",
    },
    create: {
      username: normalizedUsername,
      passwordHash: hashedPasswordAdmin,
      email: normalizedEmail,
      displayName: normalizedDisplayName,
      role: "ADMIN",
    },
    select: safeUserSelect,
  });

  console.log("Admin user created:", admin);

  //  ---- Normal user ----

  // const defaultPassword = "User@123";
  // const hashedPassword = await hashPassword(defaultPassword);

  // const users = Array.from({ length: 5 }, (_, i) => {
  //   const number = i + 1;
  //   return {
  //     username: `User ${number}`,
  //     email: `user${number}@gmail.com`,
  //     passwordHash: hashedPassword,
  //     role: "USER" as const,
  //   };
  // });

  // for (const user of users) {
  //   const created = await prisma.user.upsert({
  //     where: {
  //       email: user.email,
  //     },
  //     update: {
  //       username: user.username,
  //       passwordHash: user.passwordHash,
  //       role: user.role,
  //     },
  //     create: user,
  //     select: {
  //       id: true,
  //       username: true,
  //       email: true,
  //       role: true,
  //       displayName: true,
  //     },
  //   });
  //   console.log("Normal user created", created);
  // }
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
