import { PrismaClient, Prisma } from '@prisma/client';
import { getPrisma } from '../config/database';

export class MediaRepository {
  private prisma: PrismaClient;

  constructor(prisma?: PrismaClient) {
    this.prisma = prisma || getPrisma();
  }

  async findById(id: string) {
    return this.prisma.media.findUnique({
      where: { id },
      include: {
        variants: true,
        creator: { select: { id: true, email: true, fullName: true, role: true } },
      },
    });
  }

  async findMany(params: {
    page: number;
    limit: number;
    mimeType?: string;
    search?: string;
  }) {
    const where: Prisma.MediaWhereInput = {};

    if (params.mimeType) {
      where.mimeType = { startsWith: params.mimeType };
    }
    if (params.search) {
      where.OR = [
        { filename: { contains: params.search, mode: 'insensitive' } },
        { altText: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.media.findMany({
        where,
        skip: (params.page - 1) * params.limit,
        take: params.limit,
        orderBy: { createdAt: 'desc' },
        include: {
          variants: true,
          creator: { select: { id: true, email: true, fullName: true, role: true } },
        },
      }),
      this.prisma.media.count({ where }),
    ]);

    return { data, total };
  }

  async create(data: Prisma.MediaCreateInput) {
    return this.prisma.media.create({
      data,
      include: {
        variants: true,
        creator: { select: { id: true, email: true, fullName: true, role: true } },
      },
    });
  }

  async update(id: string, data: Prisma.MediaUpdateInput) {
    return this.prisma.media.update({
      where: { id },
      data,
      include: {
        variants: true,
        creator: { select: { id: true, email: true, fullName: true, role: true } },
      },
    });
  }

  async delete(id: string) {
    return this.prisma.$transaction(async (tx) => {
      await tx.mediaVariant.deleteMany({ where: { mediaId: id } });
      return tx.media.delete({ where: { id } });
    });
  }

  async createVariant(data: Prisma.MediaVariantCreateInput) {
    return this.prisma.mediaVariant.create({ data });
  }

  async findReferencesInContent(mediaId: string): Promise<Array<{ sectionId: string; pageTranslationId: string }>> {
    // Check if any section content references this media ID
    const sections = await this.prisma.section.findMany({
      where: {
        content: {
          path: [],
          string_contains: mediaId,
        },
      },
      select: {
        id: true,
        pageTranslationId: true,
      },
    });
    return sections.map((s) => ({ sectionId: s.id, pageTranslationId: s.pageTranslationId }));
  }
}
