import { createServerFn } from '@tanstack/react-start';
import posts from '@/generated/posts.json';

export type Post = (typeof posts)[number];
export const allPosts = posts;
export const getPost = createServerFn({ method: 'GET' })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    const files = import.meta.glob<{ default: Post & { html: string } }>(
      '../generated/posts/*.json'
    );
    const load = files[`../generated/posts/${slug}.json`];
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
