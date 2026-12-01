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
        children: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: websiteConfig.name,
          url: pageUrl,
          description,
          inLanguage: localeMeta[locale].hreflang,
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
  post?: { cover: string; publishedAt: string; updatedAt: string }
) {
  const url = absoluteSiteUrl(path, requestOrigin);
  const image = absoluteSiteUrl(post?.cover || '/og.png', requestOrigin);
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
    scripts: post
      ? [
          {
            type: 'application/ld+json',
            children: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'BlogPosting',
              headline: title,
              description,
              url,
              image,
              datePublished: post.publishedAt,
              dateModified: post.updatedAt,
              author: { '@type': 'Person', name: 'Oiov' },
              inLanguage: 'zh-CN',
            }).replaceAll('<', '\\u003c'),
          },
        ]
      : [],
  };
}
