import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { 
  prisma: PrismaClient;
};

const databaseUrl = process.env.DATABASE_URL || "";

let connectionString = databaseUrl;


if (connectionString && !connectionString.includes("sslmode")) {
  connectionString += connectionString.includes("?")
    ? "&sslmode=VERIFY_IDENTITY"
    : "?sslmode=VERIFY_IDENTITY";
}

if (connectionString && !connectionString.includes("sslcert")) {
  connectionString += "&sslcert=./isrgrootx1.pem";
}

if (connectionString && !connectionString.includes("connection_limit")) {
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