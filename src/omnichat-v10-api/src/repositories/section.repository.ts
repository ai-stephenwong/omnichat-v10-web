import { PrismaClient, Prisma } from '@prisma/client';
import { getPrisma } from '../config/database';

export class SectionRepository {
  private prisma: PrismaClient;

  constructor(prisma?: PrismaClient) {
    this.prisma = prisma || getPrisma();
  }

  async findById(id: string) {
    return this.prisma.section.findUnique({ where: { id } });
  }

  async findByTranslation(pageTranslationId: string) {
    return this.prisma.section.findMany({
      where: { pageTranslationId },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async create(data: Prisma.SectionCreateInput) {
    return this.prisma.section.create({ data });
  }

  async update(id: string, data: Prisma.SectionUpdateInput) {
    return this.prisma.section.update({ where: { id }, data });
  }

  async delete(id: string) {
    return this.prisma.section.delete({ where: { id } });
  }

  async reorder(sectionIds: string[]) {
    const updates = sectionIds.map((id, index) =>
      this.prisma.section.update({
        where: { id },
        data: { sortOrder: index },
      }),
    );
    return this.prisma.$transaction(updates);
  }
}
