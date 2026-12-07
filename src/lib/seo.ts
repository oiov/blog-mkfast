import { websiteConfig } from '@/config/website';
import { type AppLocale, localeMeta, message } from '@/lib/locale';

function withoutTrailingSlash(value: string) {
  return value.replace(/\/$/, '');
}

export function siteOrigin(requestOrigin?: string) {
  return withoutTrailingSlash(
    websiteConfig.url ?? requestOrigin ?? 'http://localhost:3000'
  );
}

export function absoluteSiteUrl(path: string, requestOrigin?: string) {
  return new URL(path, `${siteOrigin(requestOrigin)}/`).toString();
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

const PERSON_SCHEMA = {
  '@type': 'Person',
  name: 'Oiov',
  url: 'https://www.oiov.dev/',
  sameAs: [
    'https://github.com/oiov',
    'https://x.com/yesmoree',
    'https://wr.do',
    'https://vmail.dev',
  ],
};

function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}

export function homeHead(locale: AppLocale, requestOrigin?: string) {
  const path = locale === 'en' ? '/en' : '/';
  const title = message('site_title', locale);
  const description = message('site_description', locale);
  const pageUrl = absoluteSiteUrl(path, requestOrigin);
  const imageUrl = absoluteSiteUrl('/og.png', requestOrigin);
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: websiteConfig.name },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: pageUrl },
      {
        property: 'og:locale',
        content: localeMeta[locale].hreflang.replace('-', '_'),
      },
      { property: 'og:image', content: imageUrl },
      { property: 'og:image:type', content: 'image/png' },
      { property: 'og:image:width', content: '1977' },
      { property: 'og:image:height', content: '1007' },
      {
        property: 'og:image:alt',
        content: message('social_image_alt', locale),
      },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: imageUrl },
      {
        name: 'twitter:image:alt',
        content: message('social_image_alt', locale),
      },
    ],
    links: [
      { rel: 'canonical', href: pageUrl },
      {
        rel: 'alternate',
        hrefLang: 'en',
        href: absoluteSiteUrl('/en', requestOrigin),
      },
      {
        rel: 'alternate',
        hrefLang: 'zh-CN',
        href: absoluteSiteUrl('/', requestOrigin),
      },
      {
        rel: 'alternate',
        hrefLang: 'x-default',
        href: absoluteSiteUrl('/', requestOrigin),
      },
    ],
    scripts: [
      {
        type: 'application/ld+json',
        children: serializeJsonLd({
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: websiteConfig.name,
          url: pageUrl,
          description,
          inLanguage: localeMeta[locale].hreflang,
          author: PERSON_SCHEMA,
        }),
      },
    ],
  };
}

export function pageHead(
  title: string,
  description: string,
  path: string,
  requestOrigin?: string,
  post?: {
    cover: string;
    publishedAt: string;
    updatedAt: string;
    categories?: string[];
  },
  breadcrumbs?: BreadcrumbItem[]
) {
  const url = absoluteSiteUrl(path, requestOrigin);
  const image = absoluteSiteUrl(post?.cover || '/og.png', requestOrigin);
  const scripts: Array<{ type: string; children: string }> = [];

  if (post) {
    scripts.push({
      type: 'application/ld+json',
      children: serializeJsonLd({
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: title,
        description,
        url,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': url,
        },
        image,
        datePublished: post.publishedAt,
        dateModified: post.updatedAt,
        author: PERSON_SCHEMA,
        publisher: {
          '@type': 'Person',
          name: websiteConfig.name,
          url: absoluteSiteUrl('/', requestOrigin),
        },
        ...(post.categories?.length
          ? { articleSection: post.categories[0], keywords: post.categories }
          : {}),
        inLanguage: 'zh-CN',
      }),
    });
  }

  if (breadcrumbs?.length) {
    scripts.push({
      type: 'application/ld+json',
      children: serializeJsonLd({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.name,
          item: absoluteSiteUrl(item.path, requestOrigin),
        })),
      }),
    });
  }

  return {
    meta: [
      { title: `${title} | Oiov` },
      { name: 'description', content: description },
      { property: 'og:type', content: post ? 'article' : 'website' },
      { property: 'og:site_name', content: 'Oiov' },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
      { property: 'og:image', content: image },
      { property: 'og:locale', content: 'zh_CN' },
      { name: 'twitter:card', content: 'summary_large_image' },
      ...(post
        ? [
            { property: 'article:published_time', content: post.publishedAt },
            { property: 'article:modified_time', content: post.updatedAt },
          ]
        : []),
    ],
    links: [{ rel: 'canonical', href: url }],
    scripts,
  };
}
