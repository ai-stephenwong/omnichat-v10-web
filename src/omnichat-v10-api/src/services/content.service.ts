import { getPrisma } from '../config/database';
import { notFound, forbidden, unprocessable, conflict, badRequest } from '../utils/errors';
import { parseOffsetPagination, buildPaginationMeta, getSkip } from '../utils/pagination';
import { CreatePageInput, UpdatePageInput, UpdateTranslationInput, AddSectionInput, ReorderSectionsInput, ScheduleInput, BatchOperationInput } from '../validators/content.validator';
import { LocaleCode as PrismaLocaleCode, ContentStatus, Prisma } from '@prisma/client';
import { signPreviewToken } from '../utils/jwt';
import { getEnv } from '../config/env';

const LOCALE_MAP: Record<string, PrismaLocaleCode> = {
  'en': 'en', 'en-hk': 'en_hk', 'en-sea': 'en_sea',
  'zh-hk': 'zh_hk', 'zh-tw': 'zh_tw', 'zh-cn': 'zh_cn', 'ja': 'ja',
};

const LOCALE_REVERSE: Record<string, string> = {
  'en': 'en', 'en_hk': 'en-hk', 'en_sea': 'en-sea',
  'zh_hk': 'zh-hk', 'zh_tw': 'zh-tw', 'zh_cn': 'zh-cn', 'ja': 'ja',
};

function toPrismaLocale(locale: string): PrismaLocaleCode {
  const mapped = LOCALE_MAP[locale];
  if (!mapped) throw badRequest(`Invalid locale: ${locale}`);
  return mapped;
}

// ── Pages ──

export async function listPages(query: {
  page?: string | number;
  limit?: string | number;
  status?: string;
  page_group?: string;
  locale?: string;
  search?: string;
}) {
  const prisma = getPrisma();
  const { page, limit } = parseOffsetPagination(query);

  const where: Prisma.PageWhereInput = { isDeleted: false };
  if (query.page_group) where.pageGroup = query.page_group;
  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: 'insensitive' } },
      { slug: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const [pages, total] = await Promise.all([
    prisma.page.findMany({
      where,
      skip: getSkip(page, limit),
      take: limit,
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.page.count({ where }),
  ]);

  const data = pages.map(p => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    page_group: p.pageGroup,
    template: p.template,
    meta_title_default: p.metaTitleDefault,
    meta_description_default: p.metaDescriptionDefault,
    isDeleted: p.isDeleted,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }));

  return { data, meta: buildPaginationMeta(page, limit, total) };
}

export async function createPage(input: CreatePageInput, userId: string) {
  const prisma = getPrisma();

  const existing = await prisma.page.findUnique({ where: { slug: input.slug } });
  if (existing) throw conflict('A page with this slug already exists', 'DUPLICATE_SLUG');

  const page = await prisma.page.create({
    data: {
      title: input.title,
      slug: input.slug,
      pageGroup: input.page_group,
      template: input.template,
      metaTitleDefault: input.meta_title_default,
      metaDescriptionDefault: input.meta_description_default,
      createdBy: userId,
    },
  });

  return formatPageResponse(page);
}

export async function getPage(pageId: string) {
  const prisma = getPrisma();
  const page = await prisma.page.findUnique({
    where: { id: pageId },
    include: { translations: { include: { sections: true } } },
  });
  if (!page || page.isDeleted) throw notFound('Page', pageId);

  const translations = page.translations.map(t => ({
    locale: LOCALE_REVERSE[t.locale] || t.locale,
    status: t.status,
    progress: 0, // Simplified
    totalFields: 0,
    publishedFields: 0,
    isStale: false,
    updatedAt: t.updatedAt.toISOString(),
  }));

  return { page: formatPageResponse(page), translations };
}

export async function updatePage(pageId: string, input: UpdatePageInput, userId: string) {
  const prisma = getPrisma();
  const page = await prisma.page.findUnique({ where: { id: pageId } });
  if (!page || page.isDeleted) throw notFound('Page', pageId);

  if (input.slug) {
    const existing = await prisma.page.findFirst({
      where: { slug: input.slug, id: { not: pageId } },
    });
    if (existing) throw conflict('A page with this slug already exists', 'DUPLICATE_SLUG');
  }

  const updated = await prisma.page.update({
    where: { id: pageId },
    data: {
      ...(input.title !== undefined && { title: input.title }),
      ...(input.slug !== undefined && { slug: input.slug }),
      ...(input.page_group !== undefined && { pageGroup: input.page_group }),
      ...(input.template !== undefined && { template: input.template }),
      ...(input.meta_title_default !== undefined && { metaTitleDefault: input.meta_title_default }),
      ...(input.meta_description_default !== undefined && { metaDescriptionDefault: input.meta_description_default }),
      updatedBy: userId,
    },
  });

  return formatPageResponse(updated);
}

export async function deletePage(pageId: string) {
  const prisma = getPrisma();
  const page = await prisma.page.findUnique({ where: { id: pageId } });
  if (!page || page.isDeleted) throw notFound('Page', pageId);

  await prisma.page.update({
    where: { id: pageId },
    data: { isDeleted: true, status: 'archived' },
  });
}

// ── Translations ──

export async function getTranslation(pageId: string, locale: string) {
  const prisma = getPrisma();
  const prismaLocale = toPrismaLocale(locale);

  const translation = await prisma.pageTranslation.findUnique({
    where: { pageId_locale: { pageId, locale: prismaLocale } },
    include: {
      sections: { orderBy: { sortOrder: 'asc' } },
      approvalRequests: { orderBy: { submittedAt: 'desc' }, take: 1 },
    },
  });

  if (!translation) {
    // Auto-create draft translation
    const page = await prisma.page.findUnique({ where: { id: pageId } });
    if (!page || page.isDeleted) throw notFound('Page', pageId);

    const newTranslation = await prisma.pageTranslation.create({
      data: { pageId, locale: prismaLocale, status: 'draft' },
      include: { sections: true, approvalRequests: true },
    });

    return formatTranslationResponse(newTranslation);
  }

  return formatTranslationResponse(translation);
}

export async function updateTranslation(pageId: string, locale: string, input: UpdateTranslationInput) {
  const prisma = getPrisma();
  const prismaLocale = toPrismaLocale(locale);

  let translation = await prisma.pageTranslation.findUnique({
    where: { pageId_locale: { pageId, locale: prismaLocale } },
  });

  if (!translation) {
    const page = await prisma.page.findUnique({ where: { id: pageId } });
    if (!page || page.isDeleted) throw notFound('Page', pageId);

    translation = await prisma.pageTranslation.create({
      data: { pageId, locale: prismaLocale, status: 'draft' },
    });
  }

  await prisma.pageTranslation.update({
    where: { id: translation.id },
    data: {
      ...(input.meta_title !== undefined && { metaTitle: input.meta_title }),
      ...(input.meta_description !== undefined && { metaDescription: input.meta_description }),
    },
  });

  // Update section fields if provided
  if (input.sections) {
    for (const sectionInput of input.sections) {
      if (sectionInput.id && sectionInput.fields) {
        await prisma.section.update({
          where: { id: sectionInput.id },
          data: { content: sectionInput.fields as Prisma.InputJsonValue },
        });
      }
    }
  }

  return getTranslation(pageId, locale);
}

export async function addSection(pageId: string, locale: string, input: AddSectionInput) {
  const prisma = getPrisma();
  const prismaLocale = toPrismaLocale(locale);

  let translation = await prisma.pageTranslation.findUnique({
    where: { pageId_locale: { pageId, locale: prismaLocale } },
  });

  if (!translation) {
    const page = await prisma.page.findUnique({ where: { id: pageId } });
    if (!page || page.isDeleted) throw notFound('Page', pageId);

    translation = await prisma.pageTranslation.create({
      data: { pageId, locale: prismaLocale, status: 'draft' },
    });
  }

  const section = await prisma.section.create({
    data: {
      pageTranslationId: translation.id,
      widgetType: input.widget_type,
      sortOrder: input.position,
      content: (input.fields || []) as Prisma.InputJsonValue,
    },
  });

  return {
    id: section.id,
    widget_type: section.widgetType,
    position: section.sortOrder,
    status: 'draft',
    fields: section.content,
    createdAt: section.createdAt.toISOString(),
    updatedAt: section.updatedAt.toISOString(),
  };
}

export async function updateSection(sectionId: string, fields: Array<{ field_id: string; value: string | null }>) {
  const prisma = getPrisma();

  const section = await prisma.section.findUnique({ where: { id: sectionId } });
  if (!section) throw notFound('Section', sectionId);

  const updated = await prisma.section.update({
    where: { id: sectionId },
    data: { content: fields as Prisma.InputJsonValue },
  });

  return {
    id: updated.id,
    widget_type: updated.widgetType,
    position: updated.sortOrder,
    status: 'draft',
    fields: updated.content,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
  };
}

export async function deleteSection(sectionId: string) {
  const prisma = getPrisma();
  const section = await prisma.section.findUnique({ where: { id: sectionId } });
  if (!section) throw notFound('Section', sectionId);
  await prisma.section.delete({ where: { id: sectionId } });
}

export async function reorderSections(pageId: string, locale: string, input: ReorderSectionsInput) {
  const prisma = getPrisma();
  const prismaLocale = toPrismaLocale(locale);

  const translation = await prisma.pageTranslation.findUnique({
    where: { pageId_locale: { pageId, locale: prismaLocale } },
  });
  if (!translation) throw notFound('Page translation');

  await prisma.$transaction(
    input.section_ids.map((id, index) =>
      prisma.section.update({ where: { id }, data: { sortOrder: index } })
    )
  );
}

// ── Workflow ──

export async function submitTranslation(pageId: string, locale: string, userId: string) {
  const prisma = getPrisma();
  const prismaLocale = toPrismaLocale(locale);

  const translation = await prisma.pageTranslation.findUnique({
    where: { pageId_locale: { pageId, locale: prismaLocale } },
  });
  if (!translation) throw notFound('Page translation');

  if (translation.status !== 'draft' && translation.status !== 'rejected') {
    throw unprocessable(`Cannot submit from status '${translation.status}'`, 'INVALID_TRANSITION');
  }

  await prisma.$transaction([
    prisma.pageTranslation.update({
      where: { id: translation.id },
      data: { status: 'pending' },
    }),
    prisma.approvalRequest.create({
      data: {
        pageTranslationId: translation.id,
        submittedBy: userId,
        status: 'pending',
      },
    }),
  ]);

  return getTranslation(pageId, locale);
}

export async function approveTranslation(pageId: string, locale: string, reviewerId: string) {
  const prisma = getPrisma();
  const prismaLocale = toPrismaLocale(locale);

  const translation = await prisma.pageTranslation.findUnique({
    where: { pageId_locale: { pageId, locale: prismaLocale } },
    include: { approvalRequests: { where: { status: 'pending' }, orderBy: { submittedAt: 'desc' }, take: 1 } },
  });
  if (!translation) throw notFound('Page translation');
  if (translation.status !== 'pending') {
    throw unprocessable(`Cannot approve from status '${translation.status}'`, 'INVALID_TRANSITION');
  }

  const pendingRequest = translation.approvalRequests[0];
  if (!pendingRequest) throw unprocessable('No pending approval request found');

  // Maker-checker: reviewer must not be the submitter
  if (pendingRequest.submittedBy === reviewerId) {
    throw forbidden('You cannot approve your own submission', 'SELF_APPROVAL_NOT_ALLOWED');
  }

  await prisma.$transaction([
    prisma.pageTranslation.update({
      where: { id: translation.id },
      data: { status: 'approved' },
    }),
    prisma.approvalRequest.update({
      where: { id: pendingRequest.id },
      data: { status: 'approved', reviewedBy: reviewerId, reviewedAt: new Date() },
    }),
  ]);

  return getTranslation(pageId, locale);
}

export async function rejectTranslation(pageId: string, locale: string, reviewerId: string, comment: string) {
  const prisma = getPrisma();
  const prismaLocale = toPrismaLocale(locale);

  const translation = await prisma.pageTranslation.findUnique({
    where: { pageId_locale: { pageId, locale: prismaLocale } },
    include: { approvalRequests: { where: { status: 'pending' }, orderBy: { submittedAt: 'desc' }, take: 1 } },
  });
  if (!translation) throw notFound('Page translation');
  if (translation.status !== 'pending') {
    throw unprocessable(`Cannot reject from status '${translation.status}'`, 'INVALID_TRANSITION');
  }

  const pendingRequest = translation.approvalRequests[0];
  if (!pendingRequest) throw unprocessable('No pending approval request found');

  if (pendingRequest.submittedBy === reviewerId) {
    throw forbidden('You cannot reject your own submission', 'SELF_APPROVAL_NOT_ALLOWED');
  }

  await prisma.$transaction([
    prisma.pageTranslation.update({
      where: { id: translation.id },
      data: { status: 'rejected' },
    }),
    prisma.approvalRequest.update({
      where: { id: pendingRequest.id },
      data: { status: 'rejected', reviewedBy: reviewerId, reviewedAt: new Date(), reviewComment: comment },
    }),
  ]);

  return getTranslation(pageId, locale);
}

export async function publishTranslation(pageId: string, locale: string, userId: string) {
  const prisma = getPrisma();
  const prismaLocale = toPrismaLocale(locale);

  const translation = await prisma.pageTranslation.findUnique({
    where: { pageId_locale: { pageId, locale: prismaLocale } },
    include: { sections: true },
  });
  if (!translation) throw notFound('Page translation');
  if (translation.status !== 'approved') {
    throw unprocessable(`Cannot publish from status '${translation.status}'`, 'INVALID_TRANSITION');
  }

  const newVersion = translation.version + 1;
  const snapshot = {
    metaTitle: translation.metaTitle,
    metaDescription: translation.metaDescription,
    sections: translation.sections.map(s => ({
      widgetType: s.widgetType,
      sortOrder: s.sortOrder,
      content: s.content,
    })),
  };

  await prisma.$transaction([
    prisma.pageTranslation.update({
      where: { id: translation.id },
      data: { status: 'published', version: newVersion, publishedAt: new Date() },
    }),
    prisma.contentVersion.create({
      data: {
        pageTranslationId: translation.id,
        versionNumber: newVersion,
        contentSnapshot: snapshot as Prisma.InputJsonValue,
        publishedBy: userId,
      },
    }),
  ]);

  // Prune old versions (keep last 10)
  const versions = await prisma.contentVersion.findMany({
    where: { pageTranslationId: translation.id },
    orderBy: { versionNumber: 'desc' },
    skip: 10,
  });
  if (versions.length > 0) {
    await prisma.contentVersion.deleteMany({
      where: { id: { in: versions.map(v => v.id) } },
    });
  }

  return getTranslation(pageId, locale);
}

export async function unpublishTranslation(pageId: string, locale: string) {
  const prisma = getPrisma();
  const prismaLocale = toPrismaLocale(locale);

  const translation = await prisma.pageTranslation.findUnique({
    where: { pageId_locale: { pageId, locale: prismaLocale } },
  });
  if (!translation) throw notFound('Page translation');
  if (translation.status !== 'published') {
    throw unprocessable(`Cannot unpublish from status '${translation.status}'`, 'INVALID_TRANSITION');
  }

  await prisma.pageTranslation.update({
    where: { id: translation.id },
    data: { status: 'draft', publishedAt: null },
  });

  return getTranslation(pageId, locale);
}

export async function scheduleTranslation(pageId: string, locale: string, input: ScheduleInput) {
  const prisma = getPrisma();
  const prismaLocale = toPrismaLocale(locale);

  const translation = await prisma.pageTranslation.findUnique({
    where: { pageId_locale: { pageId, locale: prismaLocale } },
  });
  if (!translation) throw notFound('Page translation');

  const scheduledAt = new Date(input.scheduled_at);
  if (scheduledAt <= new Date()) {
    throw badRequest('Scheduled time must be in the future');
  }

  if (input.action_type === 'publish' && translation.status !== 'approved') {
    throw unprocessable('Content must be approved before scheduling publish', 'INVALID_TRANSITION');
  }

  await prisma.pageTranslation.update({
    where: { id: translation.id },
    data: {
      status: input.action_type === 'publish' ? 'scheduled' : translation.status,
      scheduledPublishAt: input.action_type === 'publish' ? scheduledAt : translation.scheduledPublishAt,
      scheduledUnpublishAt: input.action_type === 'unpublish' ? scheduledAt : translation.scheduledUnpublishAt,
    },
  });

  return {
    id: translation.id,
    action_type: input.action_type,
    scheduled_at: scheduledAt.toISOString(),
    pageId,
    locale,
    createdAt: new Date().toISOString(),
  };
}

export async function listVersions(pageId: string, locale: string) {
  const prisma = getPrisma();
  const prismaLocale = toPrismaLocale(locale);

  const translation = await prisma.pageTranslation.findUnique({
    where: { pageId_locale: { pageId, locale: prismaLocale } },
  });
  if (!translation) throw notFound('Page translation');

  const versions = await prisma.contentVersion.findMany({
    where: { pageTranslationId: translation.id },
    orderBy: { versionNumber: 'desc' },
    take: 10,
    include: {
      publisher: { select: { id: true, email: true, fullName: true, role: true } },
    },
  });

  return {
    data: versions.map(v => ({
      id: v.id,
      version: v.versionNumber,
      snapshot: v.contentSnapshot,
      publishedAt: v.publishedAt.toISOString(),
      publishedBy: {
        id: v.publisher.id,
        email: v.publisher.email,
        name: v.publisher.fullName,
        role: v.publisher.role,
      },
    })),
  };
}

export async function rollbackTranslation(pageId: string, locale: string, versionId: string) {
  const prisma = getPrisma();
  const prismaLocale = toPrismaLocale(locale);

  const translation = await prisma.pageTranslation.findUnique({
    where: { pageId_locale: { pageId, locale: prismaLocale } },
  });
  if (!translation) throw notFound('Page translation');

  const version = await prisma.contentVersion.findUnique({ where: { id: versionId } });
  if (!version || version.pageTranslationId !== translation.id) {
    throw notFound('Version', versionId);
  }

  const snapshot = version.contentSnapshot as { sections?: Array<{ widgetType: string; sortOrder: number; content: unknown }> };

  // Delete current sections and recreate from snapshot
  await prisma.$transaction(async (tx) => {
    await tx.section.deleteMany({ where: { pageTranslationId: translation.id } });

    if (snapshot.sections) {
      for (const s of snapshot.sections) {
        await tx.section.create({
          data: {
            pageTranslationId: translation.id,
            widgetType: s.widgetType,
            sortOrder: s.sortOrder,
            content: s.content as Prisma.InputJsonValue,
          },
        });
      }
    }

    await tx.pageTranslation.update({
      where: { id: translation.id },
      data: { status: 'draft' },
    });
  });

  return getTranslation(pageId, locale);
}

export async function generatePreviewTokenForTranslation(pageId: string, locale: string) {
  const prisma = getPrisma();
  const prismaLocale = toPrismaLocale(locale);

  const translation = await prisma.pageTranslation.findUnique({
    where: { pageId_locale: { pageId, locale: prismaLocale } },
    include: { page: true },
  });
  if (!translation) throw notFound('Page translation');

  const token = signPreviewToken(pageId, locale as 'en');
  const env = getEnv();
  const previewUrl = `${env.FRONTEND_URL}/${locale}/${translation.page.slug}?preview=${token}`;

  return {
    token,
    preview_url: previewUrl,
    expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
  };
}

export async function copyFromLocale(pageId: string, targetLocale: string, sourceLocale: string) {
  const prisma = getPrisma();
  const sourcePrisma = toPrismaLocale(sourceLocale);
  const targetPrisma = toPrismaLocale(targetLocale);

  const source = await prisma.pageTranslation.findUnique({
    where: { pageId_locale: { pageId, locale: sourcePrisma } },
    include: { sections: { orderBy: { sortOrder: 'asc' } } },
  });
  if (!source) throw notFound('Source translation');

  // Create or get target translation
  let target = await prisma.pageTranslation.findUnique({
    where: { pageId_locale: { pageId, locale: targetPrisma } },
  });

  await prisma.$transaction(async (tx) => {
    if (!target) {
      target = await tx.pageTranslation.create({
        data: { pageId, locale: targetPrisma, status: 'draft' },
      });
    }

    // Clear existing sections in target
    await tx.section.deleteMany({ where: { pageTranslationId: target!.id } });

    // Copy sections
    for (const s of source.sections) {
      await tx.section.create({
        data: {
          pageTranslationId: target!.id,
          widgetType: s.widgetType,
          sortOrder: s.sortOrder,
          content: s.content as Prisma.InputJsonValue,
        },
      });
    }

    await tx.pageTranslation.update({
      where: { id: target!.id },
      data: {
        status: 'draft',
        metaTitle: source.metaTitle,
        metaDescription: source.metaDescription,
      },
    });
  });

  return getTranslation(pageId, targetLocale);
}

export async function batchOperation(input: BatchOperationInput, userId: string) {
  const results: Array<{ page_id: string; locale: string; success: boolean; error: string | null }> = [];

  for (const item of input.items) {
    try {
      switch (input.operation) {
        case 'submit':
          await submitTranslation(item.page_id, item.locale, userId);
          break;
        case 'approve':
          await approveTranslation(item.page_id, item.locale, userId);
          break;
        case 'reject':
          if (!input.comment) throw badRequest('Comment required for batch reject');
          await rejectTranslation(item.page_id, item.locale, userId, input.comment);
          break;
        case 'publish':
          await publishTranslation(item.page_id, item.locale, userId);
          break;
      }
      results.push({ page_id: item.page_id, locale: item.locale, success: true, error: null });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      results.push({ page_id: item.page_id, locale: item.locale, success: false, error: message });
    }
  }

  return {
    operation: input.operation,
    total: results.length,
    succeeded: results.filter(r => r.success).length,
    failed: results.filter(r => !r.success).length,
    results,
  };
}

// ── Helpers ──

function formatPageResponse(page: { id: string; title: string; slug: string; pageGroup: string | null; template: string | null; metaTitleDefault: string | null; metaDescriptionDefault: string | null; isDeleted: boolean; createdAt: Date; updatedAt: Date }) {
  return {
    id: page.id,
    title: page.title,
    slug: page.slug,
    page_group: page.pageGroup || '',
    template: page.template,
    meta_title_default: page.metaTitleDefault,
    meta_description_default: page.metaDescriptionDefault,
    isDeleted: page.isDeleted,
    createdAt: page.createdAt.toISOString(),
    updatedAt: page.updatedAt.toISOString(),
  };
}

function formatTranslationResponse(translation: {
  id: string;
  pageId: string;
  locale: PrismaLocaleCode;
  status: ContentStatus;
  metaTitle: string | null;
  metaDescription: string | null;
  version: number;
  publishedAt: Date | null;
  scheduledPublishAt: Date | null;
  updatedAt: Date;
  sections: Array<{ id: string; widgetType: string; sortOrder: number; content: unknown; createdAt: Date; updatedAt: Date }>;
  approvalRequests?: Array<{ submittedBy: string; reviewedBy: string | null; reviewComment: string | null; submittedAt: Date; reviewedAt: Date | null }>;
}) {
  const lastApproval = translation.approvalRequests?.[0];

  return {
    pageId: translation.pageId,
    locale: LOCALE_REVERSE[translation.locale] || translation.locale,
    status: translation.status,
    meta_title: translation.metaTitle,
    meta_description: translation.metaDescription,
    sections: translation.sections.map(s => ({
      id: s.id,
      widget_type: s.widgetType,
      position: s.sortOrder,
      status: translation.status,
      fields: s.content,
      createdAt: s.createdAt.toISOString(),
      updatedAt: s.updatedAt.toISOString(),
    })),
    maker: null, // Simplified
    checker: null,
    checkerComment: lastApproval?.reviewComment || null,
    submittedAt: lastApproval?.submittedAt?.toISOString() || null,
    reviewedAt: lastApproval?.reviewedAt?.toISOString() || null,
    publishedAt: translation.publishedAt?.toISOString() || null,
    scheduledAt: translation.scheduledPublishAt?.toISOString() || null,
    version: translation.version,
    isStale: false,
    updatedAt: translation.updatedAt.toISOString(),
  };
}
