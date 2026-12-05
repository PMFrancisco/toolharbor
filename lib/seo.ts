import type { Metadata } from 'next';

export const siteConfig = {
  name: 'ToolHarbor',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://toolharbor.dev',
  description:
    'Fast browser tools for developers. Inspect JSON, decode tokens, parse URLs, convert formats — everything runs locally in your browser.',
  author: 'ToolHarbor',
  locale: 'en_US',
  /** Distinguishes this site from other projects that share the "ToolHarbor" name */
  alternateName: 'ToolHarbor.dev',
  logo: '/logo.png',
  ogImage: '/og-image.png',
  sameAs: ['https://github.com/PMFrancisco/toolharbor', 'https://github.com/PMFrancisco'],
};

const organizationId = `${siteConfig.url}/#organization`;
const websiteId = `${siteConfig.url}/#website`;

export const defaultOgImage = {
  url: siteConfig.ogImage,
  width: 1200,
  height: 630,
  alt: `${siteConfig.alternateName} – Fast browser tools for developers`,
};

interface PageMetadataOptions {
  title: string;
  description: string;
  path?: string;
  keywords?: string[];
  noIndex?: boolean;
}

/**
 * Generate metadata for a page with Open Graph and Twitter Card support
 */
export function generatePageMetadata({
  title,
  description,
  path = '',
  keywords = [],
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const url = `${siteConfig.url}${path}`;

  return {
    title,
    description,
    keywords: keywords.length > 0 ? keywords : undefined,
    authors: [{ name: siteConfig.author }],
    creator: siteConfig.author,
    metadataBase: new URL(siteConfig.url),
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: 'website',
      locale: siteConfig.locale,
      url,
      title,
      description,
      siteName: siteConfig.alternateName,
      images: [defaultOgImage],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [defaultOgImage.url],
    },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

interface ToolMetadataOptions {
  name: string;
  description: string;
  slug: string;
  keywords?: string[];
}

/**
 * Generate metadata specifically for tool pages
 */
export function generateToolMetadata({
  name,
  description,
  slug,
  keywords = [],
}: ToolMetadataOptions): Metadata {
  const defaultKeywords = ['developer tools', 'online tools', 'free tools', name.toLowerCase()];

  return generatePageMetadata({
    title: name,
    description,
    path: `/tools/${slug}`,
    keywords: [...defaultKeywords, ...keywords],
  });
}

/**
 * Generate JSON-LD Organization (brand entity: name, logo and profiles)
 */
export function generateOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': organizationId,
    name: siteConfig.name,
    alternateName: siteConfig.alternateName,
    url: siteConfig.url,
    logo: {
      '@type': 'ImageObject',
      url: `${siteConfig.url}${siteConfig.logo}`,
      width: 512,
      height: 512,
    },
    sameAs: siteConfig.sameAs,
  };
}

/**
 * Generate JSON-LD for the website (use on homepage)
 */
export function generateWebsiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': websiteId,
    name: siteConfig.name,
    alternateName: siteConfig.alternateName,
    url: `${siteConfig.url}/`,
    description: siteConfig.description,
    inLanguage: 'en',
    publisher: { '@id': organizationId },
  };
}

/**
 * Generate JSON-LD WebApplication schema (use on homepage alongside WebSite)
 */
export function generateWebApplicationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    publisher: { '@id': organizationId },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };
}

/**
 * Generate JSON-LD for a software tool
 */
export function generateToolJsonLd({
  name,
  description,
  slug,
}: {
  name: string;
  description: string;
  slug: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name,
    description,
    url: `${siteConfig.url}/tools/${slug}`,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Any',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    provider: {
      '@type': 'Organization',
      '@id': organizationId,
      name: siteConfig.name,
      url: siteConfig.url,
    },
  };
}

/**
 * Generate JSON-LD BreadcrumbList
 */
export function generateBreadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${siteConfig.url}${item.path}`,
    })),
  };
}
