import { PrismaClient, Prisma } from '@prisma/client';
import { getPrisma } from '../config/database';

export class PageRepository {
  private prisma: PrismaClient;

  constructor(prisma?: PrismaClient) {
    this.prisma = prisma || getPrisma();
  }

  async findById(id: string) {
    return this.prisma.page.findUnique({
      where: { id },
      include: {
        translations: {
          include: { sections: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    });
  }

  async findBySlug(slug: string) {
    return this.prisma.page.findUnique({
      where: { slug },
      include: {
        translations: {
          include: { sections: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    });
  }

  async findMany(params: {
    page: number;
    limit: number;
    status?: string;
    pageGroup?: string;
    locale?: string;
    search?: string;
  }) {
    const where: Prisma.PageWhereInput = { isDeleted: false };

    if (params.status) {
      where.status = params.status as 'active' | 'archived';
    }
    if (params.pageGroup) {
      where.pageGroup = params.pageGroup;
    }
    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { slug: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.page.findMany({
        where,
        skip: (params.page - 1) * params.limit,
        take: params.limit,
        orderBy: { updatedAt: 'desc' },
        include: {
          translations: {
            select: {
              id: true,
              locale: true,
              status: true,
              version: true,
              updatedAt: true,
            },
          },
        },
      }),
      this.prisma.page.count({ where }),
    ]);

    return { data, total };
  }

  async create(data: Prisma.PageCreateInput) {
    return this.prisma.page.create({
      data,
      include: { translations: true },
    });
  }

  async update(id: string, data: Prisma.PageUpdateInput) {
    return this.prisma.page.update({
      where: { id },
      data,
      include: { translations: true },
    });
  }

  async softDelete(id: string) {
    return this.prisma.page.update({
      where: { id },
      data: { isDeleted: true, status: 'archived' },
    });
  }
}
