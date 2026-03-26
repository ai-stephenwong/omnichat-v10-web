import {
  listPages,
  createPage,
  getPage,
  updatePage,
  deletePage,
  submitTranslation,
  approveTranslation,
  rejectTranslation,
  publishTranslation,
  unpublishTranslation,
} from '../services/content.service';

jest.mock('../config/database', () => ({
  getPrisma: jest.fn(),
}));

jest.mock('../config/env', () => ({
  getEnv: jest.fn().mockReturnValue({
    FRONTEND_URL: 'http://localhost:3000',
    JWT_PREVIEW_SECRET: 'test_preview_secret_that_is_at_least_32_chars',
  }),
}));

jest.mock('../utils/jwt', () => ({
  signPreviewToken: jest.fn().mockReturnValue('preview_token'),
}));

import { getPrisma } from '../config/database';

const mockPrisma = {
  page: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
  },
  pageTranslation: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  section: {
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn(),
    findUnique: jest.fn(),
  },
  approvalRequest: {
    create: jest.fn(),
    update: jest.fn(),
  },
  contentVersion: {
    create: jest.fn(),
    findMany: jest.fn(),
    deleteMany: jest.fn(),
  },
  $transaction: jest.fn(),
};

(getPrisma as jest.Mock).mockReturnValue(mockPrisma);

describe('Content Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getPrisma as jest.Mock).mockReturnValue(mockPrisma);
  });

  describe('listPages', () => {
    it('should return paginated pages', async () => {
      const pages = [
        {
          id: 'page-1',
          title: 'Home',
          slug: 'home',
          pageGroup: 'marketing',
          template: 'landing',
          metaTitleDefault: 'Home Title',
          metaDescriptionDefault: 'Home Description',
          isDeleted: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
      mockPrisma.page.findMany.mockResolvedValue(pages);
      mockPrisma.page.count.mockResolvedValue(1);

      const result = await listPages({ page: 1, limit: 20 });
      expect(result.data).toHaveLength(1);
      expect(result.data[0].slug).toBe('home');
      expect(result.meta.total).toBe(1);
    });

    it('should filter by page_group', async () => {
      mockPrisma.page.findMany.mockResolvedValue([]);
      mockPrisma.page.count.mockResolvedValue(0);

      await listPages({ page_group: 'marketing' });
      expect(mockPrisma.page.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ pageGroup: 'marketing' }),
        }),
      );
    });
  });

  describe('createPage', () => {
    it('should create a page with valid input', async () => {
      mockPrisma.page.findUnique.mockResolvedValue(null);
      mockPrisma.page.create.mockResolvedValue({
        id: 'page-1',
        title: 'New Page',
        slug: 'new-page',
        pageGroup: 'marketing',
        template: 'standard',
        metaTitleDefault: null,
        metaDescriptionDefault: null,
        isDeleted: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await createPage(
        { title: 'New Page', slug: 'new-page', page_group: 'marketing' },
        'user-1',
      );
      expect(result.slug).toBe('new-page');
    });

    it('should throw conflict for duplicate slug', async () => {
      mockPrisma.page.findUnique.mockResolvedValue({ id: 'existing' });
      await expect(
        createPage({ title: 'New', slug: 'existing', page_group: 'marketing' }, 'user-1'),
      ).rejects.toThrow('A page with this slug already exists');
    });
  });

  describe('getPage', () => {
    it('should return page with translations', async () => {
      mockPrisma.page.findUnique.mockResolvedValue({
        id: 'page-1',
        title: 'Home',
        slug: 'home',
        pageGroup: 'marketing',
        template: 'landing',
        metaTitleDefault: 'Home',
        metaDescriptionDefault: 'Desc',
        isDeleted: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        translations: [
          {
            locale: 'en',
            status: 'published',
            updatedAt: new Date(),
          },
        ],
      });

      const result = await getPage('page-1');
      expect(result.page.slug).toBe('home');
      expect(result.translations).toHaveLength(1);
    });

    it('should throw notFound for missing page', async () => {
      mockPrisma.page.findUnique.mockResolvedValue(null);
      await expect(getPage('missing')).rejects.toThrow('not found');
    });

    it('should throw notFound for soft-deleted page', async () => {
      mockPrisma.page.findUnique.mockResolvedValue({ id: 'page-1', isDeleted: true });
      await expect(getPage('page-1')).rejects.toThrow('not found');
    });
  });

  describe('deletePage', () => {
    it('should soft-delete a page', async () => {
      mockPrisma.page.findUnique.mockResolvedValue({ id: 'page-1', isDeleted: false });
      mockPrisma.page.update.mockResolvedValue({});

      await deletePage('page-1');
      expect(mockPrisma.page.update).toHaveBeenCalledWith({
        where: { id: 'page-1' },
        data: { isDeleted: true, status: 'archived' },
      });
    });
  });

  describe('Workflow State Machine', () => {
    describe('submitTranslation', () => {
      const pendingTranslationResponse = {
        id: 'trans-1',
        pageId: 'page-1',
        locale: 'en',
        status: 'pending',
        metaTitle: null,
        metaDescription: null,
        version: 0,
        publishedAt: null,
        scheduledPublishAt: null,
        updatedAt: new Date(),
        sections: [],
        approvalRequests: [{ submittedBy: 'user-1', reviewedBy: null, reviewComment: null, submittedAt: new Date(), reviewedAt: null }],
      };

      it('should transition from draft to pending', async () => {
        // First call: submitTranslation finds the translation
        mockPrisma.pageTranslation.findUnique
          .mockResolvedValueOnce({
            id: 'trans-1',
            pageId: 'page-1',
            locale: 'en',
            status: 'draft',
          })
          // Second call: getTranslation (called at end of submit)
          .mockResolvedValueOnce(pendingTranslationResponse);

        mockPrisma.$transaction.mockResolvedValue([{}, {}]);

        const result = await submitTranslation('page-1', 'en', 'user-1');
        expect(mockPrisma.$transaction).toHaveBeenCalled();
      });

      it('should allow resubmission from rejected', async () => {
        mockPrisma.pageTranslation.findUnique
          .mockResolvedValueOnce({
            id: 'trans-1',
            status: 'rejected',
          })
          .mockResolvedValueOnce(pendingTranslationResponse);

        mockPrisma.$transaction.mockResolvedValue([{}, {}]);

        await submitTranslation('page-1', 'en', 'user-1');
        expect(mockPrisma.$transaction).toHaveBeenCalled();
      });

      it('should reject submission from published status', async () => {
        mockPrisma.pageTranslation.findUnique.mockResolvedValue({
          id: 'trans-1',
          status: 'published',
        });

        await expect(submitTranslation('page-1', 'en', 'user-1'))
          .rejects.toThrow("Cannot submit from status 'published'");
      });
    });

    describe('approveTranslation', () => {
      it('should enforce maker-checker: reviewer cannot be submitter', async () => {
        mockPrisma.pageTranslation.findUnique.mockResolvedValue({
          id: 'trans-1',
          status: 'pending',
          approvalRequests: [{ submittedBy: 'user-1', status: 'pending', submittedAt: new Date() }],
        });

        await expect(approveTranslation('page-1', 'en', 'user-1'))
          .rejects.toThrow('You cannot approve your own submission');
      });

      it('should reject approval from non-pending status', async () => {
        mockPrisma.pageTranslation.findUnique.mockResolvedValue({
          id: 'trans-1',
          status: 'draft',
          approvalRequests: [],
        });

        await expect(approveTranslation('page-1', 'en', 'reviewer-1'))
          .rejects.toThrow("Cannot approve from status 'draft'");
      });
    });

    describe('rejectTranslation', () => {
      it('should enforce maker-checker: reviewer cannot be submitter', async () => {
        mockPrisma.pageTranslation.findUnique.mockResolvedValue({
          id: 'trans-1',
          status: 'pending',
          approvalRequests: [{ submittedBy: 'user-1', status: 'pending', submittedAt: new Date() }],
        });

        await expect(rejectTranslation('page-1', 'en', 'user-1', 'reason'))
          .rejects.toThrow('You cannot reject your own submission');
      });
    });

    describe('publishTranslation', () => {
      it('should reject publish from non-approved status', async () => {
        mockPrisma.pageTranslation.findUnique.mockResolvedValue({
          id: 'trans-1',
          status: 'pending',
        });

        await expect(publishTranslation('page-1', 'en', 'admin-1'))
          .rejects.toThrow("Cannot publish from status 'pending'");
      });
    });

    describe('unpublishTranslation', () => {
      it('should reject unpublish from non-published status', async () => {
        mockPrisma.pageTranslation.findUnique.mockResolvedValue({
          id: 'trans-1',
          status: 'draft',
        });

        await expect(unpublishTranslation('page-1', 'en'))
          .rejects.toThrow("Cannot unpublish from status 'draft'");
      });
    });
  });
});
