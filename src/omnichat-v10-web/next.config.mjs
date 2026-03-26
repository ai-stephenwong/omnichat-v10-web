import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/lib/i18n.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.omnichat.ai',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
    formats: ['image/avif', 'image/webp'],
  },
  async redirects() {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/public/redirects`
      );
      if (!res.ok) return [];
      const body = await res.json();
      return (body.data || []).map((r) => ({
        source: r.from,
        destination: r.to,
        permanent: r.status_code === 301,
      }));
    } catch {
      return [];
    }
  },
};

export default withNextIntl(nextConfig);
