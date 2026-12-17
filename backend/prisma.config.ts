import type { PrismaConfig } from "prisma";
import dotenv from 'dotenv';

dotenv.config();

export default {
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  engine: "classic",
  datasource: {
    url: process.env.DATABASE_URL || "file:./dev.db",
  }
} satisfies PrismaConfig;