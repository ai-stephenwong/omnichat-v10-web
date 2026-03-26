import { PrismaClient } from '@prisma/client';
import { getPrisma } from '../config/database';

export class RedirectRepository {
  private prisma: PrismaClient;

  constructor(prisma?: PrismaClient) {
    this.prisma = prisma || getPrisma();
  }

  async findAll() {
    return this.prisma.redirect.findMany({
      orderBy: { fromPath: 'asc' },
    });
  }
}
