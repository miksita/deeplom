// import { PrismaClient } from '@prisma/client';
// import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

// const adapter = new PrismaBetterSqlite3({ url: 'file:./prisma/dev.db' });
// export const prisma = new PrismaClient({ adapter });

// lib/prisma.ts
// lib/prisma.ts
// lib/prisma.ts
import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

declare global {
  var prisma: PrismaClient | undefined;
}

const adapter = new PrismaBetterSqlite3({ url: 'file:./prisma/dev.db' });

export const prisma =
  global.prisma ??
  new PrismaClient({ adapter, log: ['query', 'info', 'warn', 'error'] });

if (process.env.NODE_ENV !== 'production') global.prisma = prisma;