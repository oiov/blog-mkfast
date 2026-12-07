import { createServerFn } from '@tanstack/react-start';
import posts from '@/generated/posts.json';
import enPosts from '@/generated/posts-en.json';
import type { AppLocale } from '@/lib/locale';

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface Post {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt: string;
  categories: string[];
  cover: string;
  noindex: boolean;
  readingTime: number;
  locale: 'zh' | 'en';
  translationSlug: string | null;
}

export type PostDetail = Post & {
  html: string;
  toc: TocItem[];
  faq: FaqItem[];
};

export const allPosts = posts as Post[];
export const allEnPosts = enPosts as Post[];

export function postViewKey(post: Pick<Post, 'slug' | 'locale'>): string {
  return post.locale === 'en' ? `en--${post.slug}` : post.slug;
}

export function postPath(post: Pick<Post, 'slug' | 'locale'>): string {
  return post.locale === 'en' ? `/en/blog/${post.slug}` : `/blog/${post.slug}`;
}

export function findLocalizedPathname(
  pathname: string,
  targetLocale: AppLocale
): string {
  const normalized =
    pathname.length > 1 && pathname.endsWith('/')
      ? pathname.slice(0, -1)
      : pathname;

  if (normalized === '/' || normalized === '/en') {
    return targetLocale === 'en' ? '/en' : '/';
  }
  if (normalized === '/blog' || normalized === '/en/blog') {
    return targetLocale === 'en' ? '/en/blog' : '/blog';
  }
  if (normalized.startsWith('/blog/category/')) {
    return targetLocale === 'en' ? '/en/blog' : normalized;
  }
  if (normalized.startsWith('/blog/')) {
    const slug = normalized.slice('/blog/'.length);
    if (targetLocale === 'zh') return normalized;
    const translation = allPosts.find(
      (post) => post.slug === slug
    )?.translationSlug;
    return translation ? `/en/blog/${translation}` : '/en/blog';
  }
  if (normalized.startsWith('/en/blog/')) {
    const slug = normalized.slice('/en/blog/'.length);
    if (targetLocale === 'en') return normalized;
    const translation = allEnPosts.find(
      (post) => post.slug === slug
    )?.translationSlug;
    return translation ? `/blog/${translation}` : '/blog';
  }
  return targetLocale === 'en' ? '/en' : '/';
}

export function getRelatedEnPosts(post: Post, limit = 3): Post[] {
  const categorySet = new Set(post.categories);
  const candidates = allEnPosts.filter(
    (candidate) => candidate.slug !== post.slug && !candidate.noindex
  );
  return candidates
    .map((candidate) => ({
      candidate,
      overlap: candidate.categories.filter((category) =>
        categorySet.has(category)
      ).length,
    }))
    .sort((a, b) => {
      if (b.overlap !== a.overlap) return b.overlap - a.overlap;
      return b.candidate.publishedAt.localeCompare(a.candidate.publishedAt);
    })
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

export const getPost = createServerFn({ method: 'GET' })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    const files = import.meta.glob<{ default: PostDetail }>(
      '../generated/posts/*.json'
    );
    const load = files[`../generated/posts/${slug}.json`];
    if (!load) return null;
    return (await load()).default;
  });

export const getEnPost = createServerFn({ method: 'GET' })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    const files = import.meta.glob<{ default: PostDetail }>(
      '../generated/posts-en/*.json'
    );
    const load = files[`../generated/posts-en/${slug}.json`];
    if (!load) return null;
    return (await load()).default;
  });

export function formatDate(date: string, locale = 'zh-CN') {
  return new Date(date).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'Asia/Shanghai',
  });
}
