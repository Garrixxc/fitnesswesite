import { PrismaClient } from "../generated/client";

declare global {
  // allow global `var` declarations
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

console.log("Initializing Prisma Client from local source: ../generated/client");

// In development, the PrismaClient is attached to the global object to prevent 
// multiple instances from being created during hot-reloads.


export const prisma =
  global.prisma ??
  new PrismaClient({
    log: ['query', 'error', 'warn'],
  });

if (process.env.NODE_ENV !== 'production') global.prisma = prisma;
