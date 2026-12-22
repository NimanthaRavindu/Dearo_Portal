import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { 
  prisma: PrismaClient;
};

let connectionString = process.env.DATABASE_URL || "";

// parana sslmode eka ain karala VERIFY_IDENTITY danna
connectionString = connectionString.replace(/([?&])sslmode=[^&]*/g, "");
connectionString = connectionString.replace(/([?&])sslcert=[^&]*/g, "");

if (connectionString) {
  connectionString += connectionString.includes("?")
    ? "&sslmode=VERIFY_IDENTITY"
    : "?sslmode=VERIFY_IDENTITY";
}

if (!connectionString.includes("connection_limit")) {
  connectionString += "&connection_limit=1&pool_timeout=30";
}

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    datasourceUrl: connectionString,
    log: ['error', 'warn'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}