import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../../generated/prisma/client";
import { baseEnv } from "../configs/env.base";

const adapter = new PrismaMariaDb(baseEnv.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

export { prisma };
