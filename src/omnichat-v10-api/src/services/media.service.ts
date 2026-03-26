import { getPrisma } from '../config/database';
import { notFound, conflict, badRequest } from '../utils/errors';
import { parseOffsetPagination, buildPaginationMeta, getSkip } from '../utils/pagination';
import { Prisma } from '@prisma/client';

export async function uploadMedia(file: {
  originalname: string;
  mimetype: string;
  size: number;
  path: string;
  filename: string;
}, altText: string, userId: string) {
  const prisma = getPrisma();

  // In production, we'd upload to CDN and get URL back
  const originalUrl = `/uploads/${file.filename}`;

  const media = await prisma.media.create({
    data: {
      filename: file.originalname,
      originalUrl,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      altText,
      createdBy: userId,
    },
    include: {
      variants: true,
      creator: { select: { id: true, email: true, fullName: true, role: true } },
    },
  });

  return formatMediaResponse(media);
}

export async function listMedia(query: {
  page?: string | number;
  limit?: string | number;
  mime_type?: string;
  search?: string;
}) {
  const prisma = getPrisma();
  const { page, limit } = parseOffsetPagination(query);

  const where: Prisma.MediaWhereInput = {};
  if (query.mime_type) where.mimeType = { startsWith: query.mime_type };
  if (query.search) {
    where.OR = [
      { filename: { contains: query.search, mode: 'insensitive' } },
      { altText: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.media.findMany({
      where,
      skip: getSkip(page, limit),
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        variants: true,
        creator: { select: { id: true, email: true, fullName: true, role: true } },
      },
    }),
    prisma.media.count({ where }),
  ]);

  return {
    data: items.map(formatMediaResponse),
    meta: buildPaginationMeta(page, limit, total),
  };
}

export async function getMedia(mediaId: string) {
  const prisma = getPrisma();
  const media = await prisma.media.findUnique({
    where: { id: mediaId },
    include: {
      variants: true,
      creator: { select: { id: true, email: true, fullName: true, role: true } },
    },
  });
  if (!media) throw notFound('Media', mediaId);
  return formatMediaResponse(media);
}

export async function updateMedia(mediaId: string, altText: string) {
  const prisma = getPrisma();
  const media = await prisma.media.findUnique({ where: { id: mediaId } });
  if (!media) throw notFound('Media', mediaId);

  const updated = await prisma.media.update({
    where: { id: mediaId },
    data: { altText },
    include: {
      variants: true,
      creator: { select: { id: true, email: true, fullName: true, role: true } },
    },
  });

  return formatMediaResponse(updated);
}

export async function deleteMedia(mediaId: string) {
  const prisma = getPrisma();
  const media = await prisma.media.findUnique({ where: { id: mediaId } });
  if (!media) throw notFound('Media', mediaId);

  // Check referential integrity — search sections content for media ID
  const referencingSections = await prisma.section.findMany({
    where: {
      content: { path: [], string_contains: mediaId },
    },
    include: { pageTranslation: { select: { pageId: true } } },
  });

  if (referencingSections.length > 0) {
    throw conflict('Media is referenced by content items', 'MEDIA_IN_USE');
  }

  await prisma.media.delete({ where: { id: mediaId } });
}

function formatMediaResponse(media: {
  id: string;
  filename: string;
  originalUrl: string;
  mimeType: string;
  sizeBytes: number;
  altText: string;
  width: number | null;
  height: number | null;
  createdAt: Date;
  creator: { id: string; email: string; fullName: string; role: string };
  variants: Array<{ variantType: string; url: string; width: number | null; height: number | null }>;
}) {
  return {
    id: media.id,
    original_filename: media.filename,
    mime_type: media.mimeType,
    file_size: media.sizeBytes,
    width: media.width,
    height: media.height,
    alt_text: media.altText,
    url: media.originalUrl,
    variants: media.variants.map(v => ({
      size: v.variantType,
      format: 'original',
      url: v.url,
      width: v.width || 0,
    })),
    used_in: [],
    uploadedBy: {
      id: media.creator.id,
      email: media.creator.email,
      name: media.creator.fullName,
      role: media.creator.role,
    },
    createdAt: media.createdAt.toISOString(),
    updatedAt: media.createdAt.toISOString(),
  };
}
