import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const connectionString = process.env.DATABASE_URL;
const provider = process.env.DATABASE_PROVIDER;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const prismaClient =
  provider === "postgresql"
    ? new PrismaClient({ adapter: new PrismaPg({ connectionString }) })
    : new PrismaClient();

export const prisma = globalForPrisma.prisma ?? prismaClient;

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
