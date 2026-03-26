import { PrismaClient, Prisma } from '@prisma/client';
import { getPrisma } from '../config/database';

export class ApprovalRepository {
  private prisma: PrismaClient;

  constructor(prisma?: PrismaClient) {
    this.prisma = prisma || getPrisma();
  }

  async findLatestByTranslation(pageTranslationId: string) {
    return this.prisma.approvalRequest.findFirst({
      where: { pageTranslationId },
      orderBy: { submittedAt: 'desc' },
      include: {
        submitter: { select: { id: true, email: true, fullName: true, role: true } },
        reviewer: { select: { id: true, email: true, fullName: true, role: true } },
      },
    });
  }

  async create(data: Prisma.ApprovalRequestCreateInput) {
    return this.prisma.approvalRequest.create({
      data,
      include: {
        submitter: { select: { id: true, email: true, fullName: true, role: true } },
        reviewer: { select: { id: true, email: true, fullName: true, role: true } },
      },
    });
  }

  async update(id: string, data: Prisma.ApprovalRequestUpdateInput) {
    return this.prisma.approvalRequest.update({
      where: { id },
      data,
      include: {
        submitter: { select: { id: true, email: true, fullName: true, role: true } },
        reviewer: { select: { id: true, email: true, fullName: true, role: true } },
      },
    });
  }
}
