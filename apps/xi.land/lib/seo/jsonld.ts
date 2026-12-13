import { calendarContent } from 'components/product/content/calendar';
import { callsContent } from 'components/product/content/calls';
import { classroomsContent } from 'components/product/content/classrooms';
import { materialsContent } from 'components/product/content/materials';
import { paymentsContent } from 'components/product/content/payments';
import { whiteboardContent } from 'components/product/content/whiteboard';
import { PRO_PERIODS } from 'lib/pricing/config';
import { getCampaignSnapshot, getProPeriodQuote } from 'lib/pricing/model';

import { blogPosts } from 'lib/blog/posts';
import { absoluteUrl, SITE_NAME, SITE_URL, SOCIAL_PROFILES, SUPPORT_EMAIL } from './site';
import { getSeoPage, type SeoPathT } from './pages';

const campaignSnapshot = getCampaignSnapshot();
const proQuotes = PRO_PERIODS.map((period) =>
  getProPeriodQuote(period.days, campaignSnapshot.active),
);
const proHighPrice = Math.max(...proQuotes.map((quote) => quote.price));

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const APP_ID = `${SITE_URL}/#app`;

export const organizationJsonLd = {
  '@type': 'Organization',
  '@id': ORGANIZATION_ID,
  name: SITE_NAME,
  legalName: 'Индивидуальный предприниматель Букшев Игорь Владимирович',
  url: SITE_URL,
  logo: absoluteUrl('/logoforwhite.svg'),
  email: SUPPORT_EMAIL,
  taxID: '781102952900',
  identifier: [
    { '@type': 'PropertyValue', name: 'ИНН', value: '781102952900' },
    { '@type': 'PropertyValue', name: 'ОГРНИП', value: '326784700178496' },
  ],
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Санкт-Петербург',
    addressCountry: 'RU',
    postalCode: '193318',
  },
  sameAs: [...SOCIAL_PROFILES],
};

export const websiteJsonLd = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: 'ru-RU',
  publisher: { '@id': ORGANIZATION_ID },
};

export const softwareApplicationJsonLd = {
  '@type': 'SoftwareApplication',
  '@id': APP_ID,
  name: SITE_NAME,
  applicationCategory: 'EducationalApplication',
  operatingSystem: 'Web Browser',
  url: SITE_URL,
  description:
    'Платформа для репетиторов с видеозвонками, онлайн-досками, расписанием и контролем оплат',
  offers: {
    '@type': 'AggregateOffer',
    lowPrice: '0',
    highPrice: String(proHighPrice),
    priceCurrency: 'RUB',
    offerCount: String(1 + proQuotes.length),
  },
  provider: { '@id': ORGANIZATION_ID },
  featureList: [
    classroomsContent.title,
    calendarContent.title,
    callsContent.title,
    whiteboardContent.title,
    materialsContent.title,
    paymentsContent.title,
  ],
};

export const desktopSoftwareJsonLd = {
  '@type': 'SoftwareApplication',
  name: 'sovlium для компьютера',
  applicationCategory: 'EducationalApplication',
  operatingSystem: 'Windows 10, macOS 12',
  url: absoluteUrl('/desktop'),
  downloadUrl: absoluteUrl('/desktop'),
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'RUB',
  },
  provider: { '@id': ORGANIZATION_ID },
  description: getSeoPage('/desktop').description,
};

export const pricesOffersJsonLd = {
  '@type': 'Product',
  name: 'sovlium',
  description:
    'Доступ к функциональности сервиса sovlium для репетиторов: тариф Базовый и тариф Про.',
  brand: { '@type': 'Brand', name: SITE_NAME },
  offers: [
    {
      '@type': 'Offer',
      name: 'Базовый',
      price: '0',
      priceCurrency: 'RUB',
      url: absoluteUrl('/prices'),
    },
    ...proQuotes.map((quote) => ({
      '@type': 'Offer',
      name: `Про, ${quote.days} дней`,
      price: String(quote.price),
      priceCurrency: 'RUB',
      url: absoluteUrl('/prices'),
    })),
  ],
};

export const graphJsonLd = (...nodes: Record<string, unknown>[]) => ({
  '@context': 'https://schema.org',
  '@graph': nodes,
});

export const breadcrumbJsonLd = (path: SeoPathT) => {
  const page = getSeoPage(path);
  const home = getSeoPage('/');

  const items =
    path === '/'
      ? [
          {
            '@type': 'ListItem',
            position: 1,
            name: home.title,
            item: SITE_URL,
          },
        ]
      : [
          {
            '@type': 'ListItem',
            position: 1,
            name: SITE_NAME,
            item: SITE_URL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: page.title,
            item: absoluteUrl(page.path),
          },
        ];

  return {
    '@type': 'BreadcrumbList',
    itemListElement: items,
  };
};

const blogPostKeywords = (tags: readonly string[] | undefined) => (tags ?? []).join(', ');

export const blogJsonLd = () => ({
  '@type': 'Blog',
  '@id': `${SITE_URL}/blog#blog`,
  name: 'Журнал sovlium',
  description: getSeoPage('/blog').description,
  url: absoluteUrl('/blog'),
  inLanguage: 'ru-RU',
  publisher: { '@id': ORGANIZATION_ID },
  isPartOf: { '@id': WEBSITE_ID },
  about: { '@id': APP_ID },
  blogPost: blogPosts.map((post) => ({
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    articleSection: post.category,
    keywords: blogPostKeywords(post.tags),
    url: absoluteUrl(`/blog/${post.slug}`),
  })),
});

export const blogPostingJsonLd = (slug: string) => {
  const post = blogPosts.find((item) => item.slug === slug);

  if (!post) {
    return null;
  }

  const url = absoluteUrl(`/blog/${post.slug}`);

  return {
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    articleSection: post.category,
    keywords: blogPostKeywords(post.tags),
    inLanguage: 'ru-RU',
    url,
    mainEntityOfPage: url,
    isPartOf: { '@id': `${SITE_URL}/blog#blog` },
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
  };
};

export const blogPostBreadcrumbJsonLd = (slug: string) => {
  const post = blogPosts.find((item) => item.slug === slug);

  if (!post) {
    return null;
  }

  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: SITE_NAME,
        item: SITE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Блог',
        item: absoluteUrl('/blog'),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: absoluteUrl(`/blog/${post.slug}`),
      },
    ],
  };
};

export const webPageJsonLd = (path: SeoPathT) => {
  const page = getSeoPage(path);

  return {
    '@type': 'WebPage',
    name: page.title,
    description: page.description,
    url: absoluteUrl(page.path),
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': APP_ID },
  };
};
