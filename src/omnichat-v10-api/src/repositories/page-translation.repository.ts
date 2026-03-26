import { PrismaClient, Prisma, ContentStatus } from '@prisma/client';
import { getPrisma } from '../config/database';

export class PageTranslationRepository {
  private prisma: PrismaClient;

  constructor(prisma?: PrismaClient) {
    this.prisma = prisma || getPrisma();
  }

  async findByPageAndLocale(pageId: string, locale: string) {
    return this.prisma.pageTranslation.findFirst({
      where: { pageId, locale: locale as never },
      include: {
        sections: { orderBy: { sortOrder: 'asc' } },
        approvalRequests: {
          orderBy: { submittedAt: 'desc' },
          take: 1,
          include: {
            submitter: { select: { id: true, email: true, fullName: true, role: true } },
            reviewer: { select: { id: true, email: true, fullName: true, role: true } },
          },
        },
      },
    });
  }

  async findOrCreate(pageId: string, locale: string) {
    let translation = await this.findByPageAndLocale(pageId, locale);
    if (!translation) {
      translation = await this.prisma.pageTranslation.create({
        data: {
          pageId,
          locale: locale as never,
          status: 'draft',
        },
        include: {
          sections: { orderBy: { sortOrder: 'asc' } },
          approvalRequests: {
            orderBy: { submittedAt: 'desc' },
            take: 1,
            include: {
              submitter: { select: { id: true, email: true, fullName: true, role: true } },
              reviewer: { select: { id: true, email: true, fullName: true, role: true } },
            },
          },
        },
      });
    }
    return translation;
  }

  async update(id: string, data: Prisma.PageTranslationUpdateInput) {
    return this.prisma.pageTranslation.update({
      where: { id },
      data,
      include: {
        sections: { orderBy: { sortOrder: 'asc' } },
        approvalRequests: {
          orderBy: { submittedAt: 'desc' },
          take: 1,
          include: {
            submitter: { select: { id: true, email: true, fullName: true, role: true } },
            reviewer: { select: { id: true, email: true, fullName: true, role: true } },
          },
        },
      },
    });
  }

  async updateStatus(id: string, status: ContentStatus) {
    return this.update(id, { status });
  }

  async findScheduledForPublish() {
    return this.prisma.pageTranslation.findMany({
      where: {
        status: 'scheduled',
        scheduledPublishAt: { lte: new Date() },
      },
      include: {
        sections: { orderBy: { sortOrder: 'asc' } },
        page: true,
      },
    });
  }

  async findScheduledForUnpublish() {
    return this.prisma.pageTranslation.findMany({
      where: {
        status: 'published',
        scheduledUnpublishAt: { lte: new Date() },
      },
    });
  }
}
