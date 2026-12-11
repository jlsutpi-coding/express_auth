import "dotenv/config";
import { defineConfig } from "prisma/config";
import { env } from "./src/configs/env.app";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: env.DATABASE_URL, // Use the validated DATABASE_URL from env
  },
});
