import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock global fetch before importing the module
const mockFetch = vi.fn();
global.fetch = mockFetch;

import {
  getPublicPage,
  listPublicPages,
  getPublicNavigation,
  submitBookDemo,
  submitContact,
  submitSubscribe,
  getPublicRedirects,
} from '@/lib/api/client';

describe('API Client', () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  describe('getPublicPage', () => {
    it('should fetch page by locale and slug', async () => {
      const mockPage = {
        slug: 'home',
        locale: 'en',
        title: 'Home',
        seo: {},
        sections: [],
        hreflang: [],
      };

      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockPage),
      });

      const result = await getPublicPage('en', 'home');
      expect(result.slug).toBe('home');
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/public/pages/en/home'),
        expect.any(Object),
      );
    });

    it('should throw ApiError on non-ok response', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        statusText: 'Not Found',
        json: () =>
          Promise.resolve({
            error: { code: 'NOT_FOUND', message: 'Page not found' },
          }),
      });

      await expect(getPublicPage('en', 'missing')).rejects.toEqual({
        error: { code: 'NOT_FOUND', message: 'Page not found' },
      });
    });
  });

  describe('listPublicPages', () => {
    it('should fetch page list for locale', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [{ slug: 'home', title: 'Home' }] }),
      });

      const result = await listPublicPages('en');
      expect(result.data).toHaveLength(1);
    });
  });

  describe('getPublicNavigation', () => {
    it('should fetch navigation for locale', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({ header: [{ label: 'Platform', children: [] }], footer: [] }),
      });

      const result = await getPublicNavigation('en');
      expect(result.header).toHaveLength(1);
    });
  });

  describe('submitBookDemo', () => {
    it('should POST form data to book-demo endpoint', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ message: 'Success' }),
      });

      const result = await submitBookDemo({
        name: 'Test',
        email: 'test@example.com',
        company: 'Acme',
        phone: '+1234567890',
      });

      expect(result.message).toBe('Success');
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/public/book-demo'),
        expect.objectContaining({ method: 'POST' }),
      );
    });
  });

  describe('submitContact', () => {
    it('should POST form data to contact endpoint', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ message: 'Received' }),
      });

      const result = await submitContact({
        name: 'User',
        email: 'user@example.com',
        message: 'Hello',
      });

      expect(result.message).toBe('Received');
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/public/contact'),
        expect.objectContaining({ method: 'POST' }),
      );
    });
  });

  describe('submitSubscribe', () => {
    it('should POST email to subscribe endpoint', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ message: 'Subscribed' }),
      });

      const result = await submitSubscribe({ email: 'user@example.com' });
      expect(result.message).toBe('Subscribed');
    });
  });

  describe('getPublicRedirects', () => {
    it('should fetch redirect map', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({ data: [{ from: '/old', to: '/new', status_code: 301 }] }),
      });

      const result = await getPublicRedirects();
      expect(result.data).toHaveLength(1);
      expect(result.data[0].from).toBe('/old');
    });
  });

  describe('Error handling', () => {
    it('should handle non-JSON error response gracefully', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        statusText: 'Internal Server Error',
        json: () => Promise.reject(new Error('not json')),
      });

      await expect(getPublicPage('en', 'home')).rejects.toEqual({
        error: { code: 'UNKNOWN_ERROR', message: 'Internal Server Error' },
      });
    });
  });
});
