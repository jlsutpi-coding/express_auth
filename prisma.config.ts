import "dotenv/config";
import { defineConfig } from "prisma/config";
import { baseEnv } from "./src/configs/env.base";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: baseEnv.DATABASE_URL, // Use the validated DATABASE_URL from env
  },
});
