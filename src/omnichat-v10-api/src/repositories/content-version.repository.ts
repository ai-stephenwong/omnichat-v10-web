import { PrismaClient, Prisma } from '@prisma/client';
import { getPrisma } from '../config/database';

export class ContentVersionRepository {
  private prisma: PrismaClient;

  constructor(prisma?: PrismaClient) {
    this.prisma = prisma || getPrisma();
  }

  async findByTranslation(pageTranslationId: string, limit = 10) {
    return this.prisma.contentVersion.findMany({
      where: { pageTranslationId },
      orderBy: { versionNumber: 'desc' },
      take: limit,
      include: {
        publisher: {
          select: { id: true, email: true, fullName: true, role: true },
        },
      },
    });
  }

  async findById(id: string) {
    return this.prisma.contentVersion.findUnique({
      where: { id },
      include: {
        publisher: {
          select: { id: true, email: true, fullName: true, role: true },
        },
      },
    });
  }

  async create(data: Prisma.ContentVersionCreateInput) {
    return this.prisma.contentVersion.create({ data });
  }

  async getNextVersionNumber(pageTranslationId: string): Promise<number> {
    const latest = await this.prisma.contentVersion.findFirst({
      where: { pageTranslationId },
      orderBy: { versionNumber: 'desc' },
    });
    return (latest?.versionNumber ?? 0) + 1;
  }

  async pruneOldVersions(pageTranslationId: string, keepCount = 10) {
    const versions = await this.prisma.contentVersion.findMany({
      where: { pageTranslationId },
      orderBy: { versionNumber: 'desc' },
      skip: keepCount,
    });

    if (versions.length > 0) {
      await this.prisma.contentVersion.deleteMany({
        where: { id: { in: versions.map((v) => v.id) } },
      });
    }
  }
}
