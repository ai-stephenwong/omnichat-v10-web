import {
  getPublicPage,
  listPublicPages,
  getPublicNavigation,
  getPreviewContent,
  getPublicCaseStudies,
  getPublicSitemap,
  getPublicRedirects,
} from '../services/public.service';

jest.mock('../config/database', () => ({
  getPrisma: jest.fn(),
}));

jest.mock('../utils/jwt', () => ({
  verifyPreviewToken: jest.fn(),
}));

import { getPrisma } from '../config/database';
import { verifyPreviewToken } from '../utils/jwt';

const mockPrisma = {
  page: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
  },
  pageTranslation: {
    findMany: jest.fn(),
  },
  redirect: {
    findMany: jest.fn(),
  },
};

(getPrisma as jest.Mock).mockReturnValue(mockPrisma);

describe('Public Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getPrisma as jest.Mock).mockReturnValue(mockPrisma);
  });

  describe('getPublicPage', () => {
    it('should return published page with sections and hreflang', async () => {
      mockPrisma.page.findUnique.mockResolvedValue({
        id: 'page-1',
        slug: 'home',
        title: 'Home',
        isDeleted: false,
        metaTitleDefault: 'Home Title',
        metaDescriptionDefault: 'Home Description',
        translations: [
          {
            locale: 'en',
            status: 'published',
            metaTitle: 'Home EN',
            metaDescription: 'Home EN Desc',
            ogImage: null,
            publishedAt: new Date('2026-01-01'),
            sections: [
              { widgetType: 'hero_banner', sortOrder: 0, content: { title: 'Welcome' } },
              { widgetType: 'feature_grid', sortOrder: 1, content: { items: [] } },
            ],
          },
        ],
      });
      mockPrisma.pageTranslation.findMany.mockResolvedValue([
        { locale: 'en' },
        { locale: 'zh_hk' },
      ]);

      const result = await getPublicPage('en', 'home');
      expect(result.slug).toBe('home');
      expect(result.locale).toBe('en');
      expect(result.sections).toHaveLength(2);
      expect(result.sections[0].widget_type).toBe('hero_banner');
      expect(result.hreflang).toHaveLength(2);
      expect(result.seo.meta_title).toBe('Home EN');
    });

    it('should throw notFound for non-existent page', async () => {
      mockPrisma.page.findUnique.mockResolvedValue(null);
      await expect(getPublicPage('en', 'missing')).rejects.toThrow('not found');
    });

    it('should throw notFound for soft-deleted page', async () => {
      mockPrisma.page.findUnique.mockResolvedValue({
        id: 'page-1',
        slug: 'deleted',
        isDeleted: true,
        translations: [],
      });
      await expect(getPublicPage('en', 'deleted')).rejects.toThrow('not found');
    });

    it('should throw notFound for page with no published translation', async () => {
      mockPrisma.page.findUnique.mockResolvedValue({
        id: 'page-1',
        slug: 'draft-only',
        isDeleted: false,
        translations: [],
      });
      await expect(getPublicPage('en', 'draft-only')).rejects.toThrow('not found');
    });

    it('should throw notFound for invalid locale', async () => {
      await expect(getPublicPage('invalid', 'home')).rejects.toThrow('not found');
    });

    it('should fall back to default meta when translation has none', async () => {
      mockPrisma.page.findUnique.mockResolvedValue({
        id: 'page-1',
        slug: 'home',
        title: 'Home',
        isDeleted: false,
        metaTitleDefault: 'Default Title',
        metaDescriptionDefault: 'Default Desc',
        translations: [
          {
            locale: 'en',
            status: 'published',
            metaTitle: null,
            metaDescription: null,
            ogImage: null,
            publishedAt: new Date(),
            sections: [],
          },
        ],
      });
      mockPrisma.pageTranslation.findMany.mockResolvedValue([{ locale: 'en' }]);

      const result = await getPublicPage('en', 'home');
      expect(result.seo.meta_title).toBe('Default Title');
      expect(result.seo.meta_description).toBe('Default Desc');
    });
  });

  describe('listPublicPages', () => {
    it('should return list of published pages for locale', async () => {
      mockPrisma.pageTranslation.findMany.mockResolvedValue([
        {
          locale: 'en',
          updatedAt: new Date('2026-01-01'),
          page: { slug: 'home', title: 'Home', pageGroup: 'marketing', isDeleted: false },
        },
        {
          locale: 'en',
          updatedAt: new Date('2026-01-02'),
          page: { slug: 'deleted', title: 'Deleted', pageGroup: 'marketing', isDeleted: true },
        },
      ]);

      const result = await listPublicPages('en');
      expect(result.data).toHaveLength(1);
      expect(result.data[0].slug).toBe('home');
    });

    it('should filter out soft-deleted pages', async () => {
      mockPrisma.pageTranslation.findMany.mockResolvedValue([
        {
          locale: 'en',
          updatedAt: new Date(),
          page: { slug: 'deleted', title: 'Del', pageGroup: 'marketing', isDeleted: true },
        },
      ]);

      const result = await listPublicPages('en');
      expect(result.data).toHaveLength(0);
    });
  });

  describe('getPublicNavigation', () => {
    it('should return grouped navigation for header and footer', async () => {
      mockPrisma.page.findMany.mockResolvedValue([
        { slug: 'features', title: 'Features', pageGroup: 'platform' },
        { slug: 'pricing', title: 'Pricing', pageGroup: 'platform' },
        { slug: 'about', title: 'About', pageGroup: 'company' },
      ]);

      const result = await getPublicNavigation('en');
      expect(result.header).toHaveLength(2);
      expect(result.footer).toHaveLength(2);

      const platformGroup = result.header.find(g => g.label === 'Platform');
      expect(platformGroup).toBeDefined();
      expect(platformGroup!.children).toHaveLength(2);
    });
  });

  describe('getPreviewContent', () => {
    it('should return preview content for valid token', async () => {
      (verifyPreviewToken as jest.Mock).mockReturnValue({ pageId: 'page-1', locale: 'en' });
      mockPrisma.page.findUnique.mockResolvedValue({
        id: 'page-1',
        slug: 'preview-page',
        title: 'Preview',
        translations: [
          {
            locale: 'en',
            metaTitle: 'Preview Title',
            metaDescription: null,
            ogImage: null,
            sections: [{ widgetType: 'rich_text', sortOrder: 0, content: { body: 'Hello' } }],
          },
        ],
      });

      const result = await getPreviewContent('valid-token');
      expect(result.slug).toBe('preview-page');
      expect(result.publishedAt).toBeNull();
      expect(result.hreflang).toEqual([]);
    });

    it('should throw notFound for missing page', async () => {
      (verifyPreviewToken as jest.Mock).mockReturnValue({ pageId: 'missing', locale: 'en' });
      mockPrisma.page.findUnique.mockResolvedValue(null);

      await expect(getPreviewContent('token')).rejects.toThrow('not found');
    });
  });

  describe('getPublicSitemap', () => {
    it('should generate valid XML sitemap', async () => {
      mockPrisma.pageTranslation.findMany.mockResolvedValue([
        {
          locale: 'en',
          updatedAt: new Date('2026-01-15T10:00:00Z'),
          page: { slug: 'home', isDeleted: false },
        },
      ]);

      const xml = await getPublicSitemap('en');
      expect(xml).toContain('<?xml version="1.0"');
      expect(xml).toContain('<urlset');
      expect(xml).toContain('<loc>/en/home</loc>');
    });

    it('should exclude soft-deleted pages from sitemap', async () => {
      mockPrisma.pageTranslation.findMany.mockResolvedValue([
        {
          locale: 'en',
          updatedAt: new Date(),
          page: { slug: 'deleted', isDeleted: true },
        },
      ]);

      const xml = await getPublicSitemap('en');
      expect(xml).not.toContain('deleted');
    });
  });

  describe('getPublicRedirects', () => {
    it('should return redirect mappings', async () => {
      mockPrisma.redirect.findMany.mockResolvedValue([
        { fromPath: '/old', toPath: '/new', statusCode: 301, createdAt: new Date() },
      ]);

      const result = await getPublicRedirects();
      expect(result.data).toHaveLength(1);
      expect(result.data[0]).toEqual({ from: '/old', to: '/new', status_code: 301 });
    });
  });

  describe('getPublicCaseStudies', () => {
    it('should return customer case studies', async () => {
      mockPrisma.page.findMany.mockResolvedValue([
        {
          slug: 'acme-story',
          title: 'Acme Corp',
          translations: [
            { locale: 'en', sections: [] },
          ],
        },
      ]);

      const result = await getPublicCaseStudies('en', {});
      expect(result.data).toHaveLength(1);
      expect(result.data[0].slug).toBe('acme-story');
    });
  });
});
