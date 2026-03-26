/**
 * Content Workflow State Machine — comprehensive tests
 * Verifies all valid/invalid state transitions in the content approval workflow:
 *   draft → pending_review → approved → published
 *   rejected can go back to pending
 *   published can be unpublished back to draft
 */

import {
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
  pageTranslation: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  approvalRequest: {
    create: jest.fn(),
    update: jest.fn(),
  },
  contentVersion: {
    create: jest.fn(),
  },
  $transaction: jest.fn(),
};

(getPrisma as jest.Mock).mockReturnValue(mockPrisma);

describe('Workflow State Machine — Comprehensive', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getPrisma as jest.Mock).mockReturnValue(mockPrisma);
  });

  const translationResponse = (status: string) => ({
    id: 'trans-1',
    pageId: 'page-1',
    locale: 'en',
    status,
    metaTitle: null,
    metaDescription: null,
    version: 1,
    publishedAt: null,
    scheduledPublishAt: null,
    updatedAt: new Date(),
    sections: [],
    approvalRequests: [
      {
        submittedBy: 'user-1',
        reviewedBy: null,
        reviewComment: null,
        submittedAt: new Date(),
        reviewedAt: null,
      },
    ],
  });

  // --- SUBMIT transitions ---

  describe('submitTranslation — valid transitions', () => {
    it('should allow submit from draft', async () => {
      mockPrisma.pageTranslation.findUnique
        .mockResolvedValueOnce({ id: 'trans-1', pageId: 'page-1', locale: 'en', status: 'draft' })
        .mockResolvedValueOnce(translationResponse('pending'));
      mockPrisma.$transaction.mockResolvedValue([{}, {}]);

      const result = await submitTranslation('page-1', 'en', 'user-1');
      expect(mockPrisma.$transaction).toHaveBeenCalled();
    });

    it('should allow resubmit from rejected', async () => {
      mockPrisma.pageTranslation.findUnique
        .mockResolvedValueOnce({ id: 'trans-1', status: 'rejected' })
        .mockResolvedValueOnce(translationResponse('pending'));
      mockPrisma.$transaction.mockResolvedValue([{}, {}]);

      await submitTranslation('page-1', 'en', 'user-1');
      expect(mockPrisma.$transaction).toHaveBeenCalled();
    });
  });

  describe('submitTranslation — invalid transitions', () => {
    const invalidStatuses = ['published', 'pending', 'approved'];

    for (const status of invalidStatuses) {
      it(`should reject submit from ${status}`, async () => {
        mockPrisma.pageTranslation.findUnique.mockResolvedValue({
          id: 'trans-1',
          status,
        });

        await expect(submitTranslation('page-1', 'en', 'user-1')).rejects.toThrow(
          `Cannot submit from status '${status}'`,
        );
      });
    }
  });

  // --- APPROVE transitions ---

  describe('approveTranslation — valid transitions', () => {
    it('should allow approve from pending by different user', async () => {
      mockPrisma.pageTranslation.findUnique
        .mockResolvedValueOnce({
          id: 'trans-1',
          status: 'pending',
          approvalRequests: [
            { submittedBy: 'user-1', status: 'pending', submittedAt: new Date() },
          ],
        })
        .mockResolvedValueOnce(translationResponse('approved'));
      mockPrisma.$transaction.mockResolvedValue([{}, {}]);

      await approveTranslation('page-1', 'en', 'reviewer-1');
      expect(mockPrisma.$transaction).toHaveBeenCalled();
    });
  });

  describe('approveTranslation — invalid transitions', () => {
    const invalidStatuses = ['draft', 'approved', 'published', 'rejected'];

    for (const status of invalidStatuses) {
      it(`should reject approve from ${status}`, async () => {
        mockPrisma.pageTranslation.findUnique.mockResolvedValue({
          id: 'trans-1',
          status,
          approvalRequests: [],
        });

        await expect(approveTranslation('page-1', 'en', 'reviewer-1')).rejects.toThrow(
          `Cannot approve from status '${status}'`,
        );
      });
    }
  });

  // --- MAKER-CHECKER enforcement ---

  describe('Maker-Checker enforcement', () => {
    it('should reject approval by the submitter', async () => {
      mockPrisma.pageTranslation.findUnique.mockResolvedValue({
        id: 'trans-1',
        status: 'pending',
        approvalRequests: [
          { submittedBy: 'user-1', status: 'pending', submittedAt: new Date() },
        ],
      });

      await expect(approveTranslation('page-1', 'en', 'user-1')).rejects.toThrow(
        'You cannot approve your own submission',
      );
    });

    it('should reject rejection by the submitter', async () => {
      mockPrisma.pageTranslation.findUnique.mockResolvedValue({
        id: 'trans-1',
        status: 'pending',
        approvalRequests: [
          { submittedBy: 'user-1', status: 'pending', submittedAt: new Date() },
        ],
      });

      await expect(rejectTranslation('page-1', 'en', 'user-1', 'reason')).rejects.toThrow(
        'You cannot reject your own submission',
      );
    });

    it('should allow approval by a different user', async () => {
      mockPrisma.pageTranslation.findUnique
        .mockResolvedValueOnce({
          id: 'trans-1',
          status: 'pending',
          approvalRequests: [
            { submittedBy: 'user-1', status: 'pending', submittedAt: new Date() },
          ],
        })
        .mockResolvedValueOnce(translationResponse('approved'));
      mockPrisma.$transaction.mockResolvedValue([{}, {}]);

      await approveTranslation('page-1', 'en', 'reviewer-2');
      expect(mockPrisma.$transaction).toHaveBeenCalled();
    });
  });

  // --- PUBLISH transitions ---

  describe('publishTranslation — invalid transitions', () => {
    const invalidStatuses = ['draft', 'pending', 'rejected', 'published'];

    for (const status of invalidStatuses) {
      it(`should reject publish from ${status}`, async () => {
        mockPrisma.pageTranslation.findUnique.mockResolvedValue({
          id: 'trans-1',
          status,
        });

        await expect(publishTranslation('page-1', 'en', 'admin-1')).rejects.toThrow(
          `Cannot publish from status '${status}'`,
        );
      });
    }
  });

  // --- UNPUBLISH transitions ---

  describe('unpublishTranslation — invalid transitions', () => {
    const invalidStatuses = ['draft', 'pending', 'approved', 'rejected'];

    for (const status of invalidStatuses) {
      it(`should reject unpublish from ${status}`, async () => {
        mockPrisma.pageTranslation.findUnique.mockResolvedValue({
          id: 'trans-1',
          status,
        });

        await expect(unpublishTranslation('page-1', 'en')).rejects.toThrow(
          `Cannot unpublish from status '${status}'`,
        );
      });
    }
  });

  // --- REJECT transitions ---

  describe('rejectTranslation — valid transitions', () => {
    it('should allow rejection from pending by different user with comment', async () => {
      mockPrisma.pageTranslation.findUnique
        .mockResolvedValueOnce({
          id: 'trans-1',
          status: 'pending',
          approvalRequests: [
            { submittedBy: 'user-1', status: 'pending', submittedAt: new Date() },
          ],
        })
        .mockResolvedValueOnce(translationResponse('rejected'));
      mockPrisma.$transaction.mockResolvedValue([{}, {}]);

      await rejectTranslation('page-1', 'en', 'reviewer-1', 'Needs more detail');
      expect(mockPrisma.$transaction).toHaveBeenCalled();
    });
  });

  describe('rejectTranslation — invalid transitions', () => {
    const invalidStatuses = ['draft', 'approved', 'published', 'rejected'];

    for (const status of invalidStatuses) {
      it(`should reject rejection from ${status}`, async () => {
        mockPrisma.pageTranslation.findUnique.mockResolvedValue({
          id: 'trans-1',
          status,
          approvalRequests: [],
        });

        await expect(rejectTranslation('page-1', 'en', 'reviewer-1', 'reason')).rejects.toThrow(
          `Cannot reject from status '${status}'`,
        );
      });
    }
  });
});
