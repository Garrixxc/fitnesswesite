import { PrismaClient } from "../generated/client";

declare global {
  // allow global `var` declarations
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

console.log("Initializing Prisma Client from local source: ../generated/client");

// Force clear global instance to pick up new schema fields
if (process.env.NODE_ENV !== 'production') {
  global.prisma = undefined;
}

export const prisma =
  global.prisma ??
  new PrismaClient({
    log: ['query', 'error', 'warn'],
  });

if (process.env.NODE_ENV !== 'production') global.prisma = prisma;
