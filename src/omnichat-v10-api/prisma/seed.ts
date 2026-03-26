import { PrismaClient } from '@prisma/client';
import argon2 from 'argon2';

const prisma = new PrismaClient();

const ARGON2_OPTIONS: argon2.Options = {
  type: argon2.argon2id,
  memoryCost: 65536,
  timeCost: 3,
  parallelism: 4,
};

async function main() {
  console.info('[Seed] Starting seed...');

  // ── Users ──
  const superAdminPassword = await argon2.hash('SuperAdmin123!@#', ARGON2_OPTIONS);
  const adminPassword = await argon2.hash('AdminUser123!@#', ARGON2_OPTIONS);
  const normalPassword = await argon2.hash('NormalUser123!@#', ARGON2_OPTIONS);

  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@omnichat.ai' },
    update: {},
    create: {
      email: 'superadmin@omnichat.ai',
      passwordHash: superAdminPassword,
      fullName: 'Super Admin',
      role: 'super_admin',
      emailVerified: true,
      isActive: true,
    },
  });
  console.info(`[Seed] Super admin: ${superAdmin.id}`);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@omnichat.ai' },
    update: {},
    create: {
      email: 'admin@omnichat.ai',
      passwordHash: adminPassword,
      fullName: 'Admin User',
      role: 'admin',
      emailVerified: true,
      isActive: true,
    },
  });
  console.info(`[Seed] Admin: ${admin.id}`);

  const normalUser = await prisma.user.upsert({
    where: { email: 'editor@omnichat.ai' },
    update: {},
    create: {
      email: 'editor@omnichat.ai',
      passwordHash: normalPassword,
      fullName: 'Content Editor',
      role: 'normal_user',
      emailVerified: true,
      isActive: true,
    },
  });
  console.info(`[Seed] Normal user: ${normalUser.id}`);

  // ── Language Permissions for normal user ──
  await prisma.userLanguagePermission.deleteMany({ where: { userId: normalUser.id } });
  await prisma.userLanguagePermission.createMany({
    data: [
      { userId: normalUser.id, locale: 'en' },
      { userId: normalUser.id, locale: 'zh_hk' },
    ],
  });

  // ── Page Group Permissions for normal user ──
  await prisma.userPageGroupPermission.deleteMany({ where: { userId: normalUser.id } });
  await prisma.userPageGroupPermission.createMany({
    data: [
      { userId: normalUser.id, pageGroup: 'marketing' },
      { userId: normalUser.id, pageGroup: 'blog' },
    ],
  });

  // ── Pages ──
  const homePage = await prisma.page.upsert({
    where: { slug: 'home' },
    update: {},
    create: {
      slug: 'home',
      title: 'Home',
      pageGroup: 'marketing',
      template: 'landing',
      metaTitleDefault: 'OmniChat - Omnichannel Messaging',
      metaDescriptionDefault: 'Drive revenue with omnichannel messaging across WhatsApp, LINE, Facebook Messenger and more.',
      createdBy: superAdmin.id,
    },
  });

  const aboutPage = await prisma.page.upsert({
    where: { slug: 'about' },
    update: {},
    create: {
      slug: 'about',
      title: 'About Us',
      pageGroup: 'marketing',
      template: 'standard',
      metaTitleDefault: 'About OmniChat',
      metaDescriptionDefault: 'Learn about our mission to transform customer engagement.',
      createdBy: superAdmin.id,
    },
  });

  const caseStudyPage = await prisma.page.upsert({
    where: { slug: 'case-study-retail-brand' },
    update: {},
    create: {
      slug: 'case-study-retail-brand',
      title: 'Retail Brand Case Study',
      pageGroup: 'customers',
      template: 'case-study',
      metaTitleDefault: 'How Retail Brand Grew Revenue 300%',
      metaDescriptionDefault: 'See how a leading retail brand used OmniChat to grow WhatsApp commerce revenue by 300%.',
      createdBy: admin.id,
    },
  });

  const pricingPage = await prisma.page.upsert({
    where: { slug: 'pricing' },
    update: {},
    create: {
      slug: 'pricing',
      title: 'Pricing',
      pageGroup: 'marketing',
      template: 'pricing',
      metaTitleDefault: 'OmniChat Pricing',
      metaDescriptionDefault: 'Flexible plans for businesses of all sizes.',
      createdBy: superAdmin.id,
    },
  });

  const blogPage = await prisma.page.upsert({
    where: { slug: 'whatsapp-commerce-guide' },
    update: {},
    create: {
      slug: 'whatsapp-commerce-guide',
      title: 'WhatsApp Commerce Guide',
      pageGroup: 'blog',
      template: 'article',
      metaTitleDefault: 'The Complete Guide to WhatsApp Commerce',
      metaDescriptionDefault: 'Everything you need to know about selling through WhatsApp.',
      createdBy: admin.id,
    },
  });

  console.info(`[Seed] Pages created: ${[homePage.id, aboutPage.id, caseStudyPage.id, pricingPage.id, blogPage.id].join(', ')}`);

  // ── Page Translations (English) ──
  const homeTranslation = await prisma.pageTranslation.upsert({
    where: { pageId_locale: { pageId: homePage.id, locale: 'en' } },
    update: {},
    create: {
      pageId: homePage.id,
      locale: 'en',
      status: 'published',
      metaTitle: 'OmniChat - Omnichannel Messaging Platform',
      metaDescription: 'Drive revenue with omnichannel messaging across WhatsApp, LINE, Facebook Messenger and more.',
      publishedAt: new Date(),
      version: 1,
    },
  });

  const aboutTranslation = await prisma.pageTranslation.upsert({
    where: { pageId_locale: { pageId: aboutPage.id, locale: 'en' } },
    update: {},
    create: {
      pageId: aboutPage.id,
      locale: 'en',
      status: 'draft',
      metaTitle: 'About OmniChat - Our Story',
      metaDescription: 'Learn about our mission to transform customer engagement.',
      version: 0,
    },
  });

  // Chinese (HK) translation of home
  const homeZhHk = await prisma.pageTranslation.upsert({
    where: { pageId_locale: { pageId: homePage.id, locale: 'zh_hk' } },
    update: {},
    create: {
      pageId: homePage.id,
      locale: 'zh_hk',
      status: 'published',
      metaTitle: 'OmniChat - 全渠道訊息平台',
      metaDescription: '透過 WhatsApp、LINE、Facebook Messenger 等全渠道訊息推動收入增長。',
      publishedAt: new Date(),
      version: 1,
    },
  });

  // Japanese translation of home (draft)
  await prisma.pageTranslation.upsert({
    where: { pageId_locale: { pageId: homePage.id, locale: 'ja' } },
    update: {},
    create: {
      pageId: homePage.id,
      locale: 'ja',
      status: 'draft',
      metaTitle: 'OmniChat - オムニチャネルメッセージング',
      version: 0,
    },
  });

  console.info('[Seed] Translations created');

  // ── Sections ──
  const heroSection = await prisma.section.create({
    data: {
      pageTranslationId: homeTranslation.id,
      widgetType: 'hero_banner',
      sortOrder: 0,
      content: {
        headline: 'Drive Revenue with Omnichannel Messaging',
        subheadline: 'Connect with customers on WhatsApp, LINE, Facebook Messenger and more',
        cta_text: 'Book a Demo',
        cta_url: '/book-demo',
        background_image: null,
      },
    },
  });

  await prisma.section.create({
    data: {
      pageTranslationId: homeTranslation.id,
      widgetType: 'feature_grid',
      sortOrder: 1,
      content: {
        title: 'Why OmniChat?',
        features: [
          { icon: 'message-circle', title: 'Multi-Channel', description: 'One platform for all messaging channels' },
          { icon: 'trending-up', title: 'Revenue Growth', description: 'Average 40% increase in conversions' },
          { icon: 'shield', title: 'Enterprise Ready', description: 'SOC2 compliant with 99.9% uptime SLA' },
        ],
      },
    },
  });

  await prisma.section.create({
    data: {
      pageTranslationId: homeTranslation.id,
      widgetType: 'testimonial_carousel',
      sortOrder: 2,
      content: {
        testimonials: [
          { quote: 'OmniChat helped us triple our WhatsApp revenue in 6 months.', author: 'Marketing Director, Retail Brand', logo: null },
        ],
      },
    },
  });

  // ZH-HK sections
  await prisma.section.create({
    data: {
      pageTranslationId: homeZhHk.id,
      widgetType: 'hero_banner',
      sortOrder: 0,
      content: {
        headline: '透過全渠道訊息推動收入增長',
        subheadline: '在 WhatsApp、LINE、Facebook Messenger 等渠道上與客戶溝通',
        cta_text: '預約示範',
        cta_url: '/zh-hk/book-demo',
      },
    },
  });

  // About page section
  await prisma.section.create({
    data: {
      pageTranslationId: aboutTranslation.id,
      widgetType: 'rich_text',
      sortOrder: 0,
      content: {
        body: '<p>OmniChat was founded in 2017 with a mission to transform how businesses communicate with their customers.</p>',
      },
    },
  });

  console.info('[Seed] Sections created');

  // ── Content Versions ──
  await prisma.contentVersion.create({
    data: {
      pageTranslationId: homeTranslation.id,
      versionNumber: 1,
      contentSnapshot: {
        metaTitle: 'OmniChat - Omnichannel Messaging Platform',
        sections: [
          { widgetType: 'hero_banner', sortOrder: 0, content: { headline: 'Drive Revenue with Omnichannel Messaging' } },
        ],
      },
      publishedBy: superAdmin.id,
    },
  });

  console.info('[Seed] Content versions created');

  // ── Approval Requests ──
  await prisma.approvalRequest.create({
    data: {
      pageTranslationId: aboutTranslation.id,
      submittedBy: normalUser.id,
      status: 'pending',
    },
  });

  console.info('[Seed] Approval requests created');

  // ── Media ──
  const media = await prisma.media.create({
    data: {
      filename: 'hero-banner.webp',
      originalUrl: '/uploads/hero-banner.webp',
      mimeType: 'image/webp',
      sizeBytes: 245760,
      altText: 'OmniChat hero banner showing messaging channels',
      width: 1920,
      height: 1080,
      createdBy: admin.id,
    },
  });

  await prisma.mediaVariant.createMany({
    data: [
      { mediaId: media.id, variantType: 'thumbnail', url: '/uploads/hero-banner-thumb.webp', width: 320, height: 180 },
      { mediaId: media.id, variantType: 'medium', url: '/uploads/hero-banner-md.webp', width: 960, height: 540 },
      { mediaId: media.id, variantType: 'original', url: '/uploads/hero-banner.webp', width: 1920, height: 1080 },
    ],
  });

  console.info(`[Seed] Media: ${media.id}`);

  // ── Audit Logs ──
  await prisma.auditLog.createMany({
    data: [
      {
        userId: superAdmin.id,
        action: 'create',
        entityType: 'page',
        entityId: homePage.id,
        after: { slug: 'home', title: 'Home' },
        ipAddress: '127.0.0.1',
      },
      {
        userId: superAdmin.id,
        action: 'publish',
        entityType: 'translation',
        entityId: homeTranslation.id,
        ipAddress: '127.0.0.1',
      },
      {
        userId: admin.id,
        action: 'upload',
        entityType: 'media',
        entityId: media.id,
        after: { filename: 'hero-banner.webp' },
        ipAddress: '127.0.0.1',
      },
      {
        userId: superAdmin.id,
        action: 'login',
        entityType: 'auth',
        ipAddress: '127.0.0.1',
        userAgent: 'Mozilla/5.0 (Macintosh)',
      },
    ],
  });

  console.info('[Seed] Audit logs created');

  // ── Redirects ──
  await prisma.redirect.upsert({
    where: { fromPath: '/old-home' },
    update: {},
    create: {
      fromPath: '/old-home',
      toPath: '/en/home',
      statusCode: 301,
    },
  });

  await prisma.redirect.upsert({
    where: { fromPath: '/solutions' },
    update: {},
    create: {
      fromPath: '/solutions',
      toPath: '/en/pricing',
      statusCode: 302,
    },
  });

  console.info('[Seed] Redirects created');

  // ── Notifications ──
  await prisma.notification.createMany({
    data: [
      {
        userId: admin.id,
        type: 'submit',
        title: 'Content submitted for review',
        body: 'About Us page (English) has been submitted for approval.',
        entityType: 'translation',
        entityId: aboutTranslation.id,
      },
      {
        userId: normalUser.id,
        type: 'user_created',
        title: 'Welcome to OmniChat CMS',
        body: 'Your account has been created. You can now start editing content.',
      },
      {
        userId: superAdmin.id,
        type: 'publish',
        title: 'Content published',
        body: 'Home page (English) has been published successfully.',
        entityType: 'translation',
        entityId: homeTranslation.id,
        read: true,
      },
    ],
  });

  console.info('[Seed] Notifications created');
  console.info('[Seed] Done! All 13 entity types seeded.');
}

main()
  .catch((e) => {
    console.error('[Seed] Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
