import { PrismaClient, type Prisma } from "@prisma/client";
import { PerformanceService } from "@/services/system/performance-service";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ??
  createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

function createPrismaClient() {
  const client = new PrismaClient({
    log: [
      { emit: "stdout", level: "error" },
      { emit: "stdout", level: "warn" },
      { emit: "event", level: "query" },
    ],
  });

  client.$on("query", (event: Prisma.QueryEvent) => {
    PerformanceService.record("database_query", event.duration);
  });

  return client;
}
