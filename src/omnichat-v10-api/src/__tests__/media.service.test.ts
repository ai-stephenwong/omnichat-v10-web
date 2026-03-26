import { uploadMedia, listMedia, getMedia, updateMedia, deleteMedia } from '../services/media.service';

jest.mock('../config/database', () => ({
  getPrisma: jest.fn(),
}));

import { getPrisma } from '../config/database';

const mockPrisma = {
  media: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
  },
  section: {
    findMany: jest.fn(),
  },
};

(getPrisma as jest.Mock).mockReturnValue(mockPrisma);

const mockMedia = {
  id: 'media-1',
  filename: 'test.png',
  originalUrl: '/uploads/test.png',
  mimeType: 'image/png',
  sizeBytes: 1024,
  altText: 'Test image',
  width: 800,
  height: 600,
  createdAt: new Date(),
  creator: { id: 'user-1', email: 'user@example.com', fullName: 'Test User', role: 'admin' },
  variants: [
    { variantType: 'thumbnail', url: '/uploads/test-thumb.png', width: 160, height: 120 },
  ],
};

describe('Media Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getPrisma as jest.Mock).mockReturnValue(mockPrisma);
  });

  describe('uploadMedia', () => {
    it('should create media record for valid file', async () => {
      const file = {
        originalname: 'test.png',
        mimetype: 'image/png',
        size: 1024,
        path: '/tmp/test.png',
        filename: 'abc123.png',
      };

      mockPrisma.media.create.mockResolvedValue(mockMedia);

      const result = await uploadMedia(file, 'Test image', 'user-1');
      expect(result.id).toBe('media-1');
      expect(result.original_filename).toBe('test.png');
      expect(mockPrisma.media.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            filename: 'test.png',
            mimeType: 'image/png',
            createdBy: 'user-1',
          }),
        }),
      );
    });
  });

  describe('listMedia', () => {
    it('should return paginated media list', async () => {
      mockPrisma.media.findMany.mockResolvedValue([mockMedia]);
      mockPrisma.media.count.mockResolvedValue(1);

      const result = await listMedia({ page: 1, limit: 20 });
      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });

    it('should filter by MIME type', async () => {
      mockPrisma.media.findMany.mockResolvedValue([]);
      mockPrisma.media.count.mockResolvedValue(0);

      await listMedia({ mime_type: 'image/png' });
      expect(mockPrisma.media.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            mimeType: { startsWith: 'image/png' },
          }),
        }),
      );
    });

    it('should search by filename or alt text', async () => {
      mockPrisma.media.findMany.mockResolvedValue([]);
      mockPrisma.media.count.mockResolvedValue(0);

      await listMedia({ search: 'hero' });
      expect(mockPrisma.media.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.arrayContaining([
              expect.objectContaining({ filename: expect.any(Object) }),
              expect.objectContaining({ altText: expect.any(Object) }),
            ]),
          }),
        }),
      );
    });
  });

  describe('getMedia', () => {
    it('should return media by ID', async () => {
      mockPrisma.media.findUnique.mockResolvedValue(mockMedia);

      const result = await getMedia('media-1');
      expect(result.id).toBe('media-1');
    });

    it('should throw notFound for missing media', async () => {
      mockPrisma.media.findUnique.mockResolvedValue(null);
      await expect(getMedia('missing')).rejects.toThrow('not found');
    });
  });

  describe('updateMedia', () => {
    it('should update alt text', async () => {
      mockPrisma.media.findUnique.mockResolvedValue(mockMedia);
      mockPrisma.media.update.mockResolvedValue({ ...mockMedia, altText: 'Updated alt' });

      const result = await updateMedia('media-1', 'Updated alt');
      expect(mockPrisma.media.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'media-1' },
          data: { altText: 'Updated alt' },
        }),
      );
    });
  });

  describe('deleteMedia', () => {
    it('should delete media when not referenced', async () => {
      mockPrisma.media.findUnique.mockResolvedValue(mockMedia);
      mockPrisma.section.findMany.mockResolvedValue([]);
      mockPrisma.media.delete.mockResolvedValue({});

      await deleteMedia('media-1');
      expect(mockPrisma.media.delete).toHaveBeenCalledWith({ where: { id: 'media-1' } });
    });

    it('should throw conflict when media is in use', async () => {
      mockPrisma.media.findUnique.mockResolvedValue(mockMedia);
      mockPrisma.section.findMany.mockResolvedValue([
        { id: 'section-1', pageTranslation: { pageId: 'page-1' } },
      ]);

      await expect(deleteMedia('media-1')).rejects.toThrow('Media is referenced by content items');
    });

    it('should throw notFound for missing media', async () => {
      mockPrisma.media.findUnique.mockResolvedValue(null);
      await expect(deleteMedia('missing')).rejects.toThrow('not found');
    });
  });
});
