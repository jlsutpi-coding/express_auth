import "dotenv/config";
import { defineConfig } from "prisma/config";
import { baseEnv } from "./src/config/env";

const databaseUrl = process.env["DATABASE_URL"];
if (!databaseUrl) {
  throw new Error("DATABASE_URL environment variable is missing.");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: baseEnv.DATABASE_URL, // Use the validated DATABASE_URL from baseEnv
  },
});
