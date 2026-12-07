import { env } from 'cloudflare:workers';
import posts from '@/generated/posts.json';
import enPosts from '@/generated/posts-en.json';
import { incrementArticleView, readArticleViews } from '@/lib/article-views';

const allViewKeys = [
  ...(posts as Array<{ slug: string }>).map((post) => post.slug),
  ...(enPosts as Array<{ slug: string }>).map((post) => `en--${post.slug}`),
];
const publishedSlugs = new Set(allViewKeys);

export async function getViewCounts() {
  try {
    const counts = await readArticleViews(env.BLOG_VIEWS);
    return Object.fromEntries(
      allViewKeys.map((key) => [key, counts[key] ?? 0])
    );
  } catch (error) {
    console.error('article_views_read_failed', error);
    return {};
  }
}

export async function recordView(request: Request, slug: string) {
  const headers = { 'Cache-Control': 'no-store' };
  if (!publishedSlugs.has(slug)) {
    return Response.json(
      { error: 'Article not found' },
      { status: 404, headers }
    );
  }
  // Only the site's own browser pages can submit view events. No CORS access.
  if (request.headers.get('origin') !== new URL(request.url).origin) {
    return Response.json({ error: 'Invalid origin' }, { status: 403, headers });
  }
  try {
    const views = await incrementArticleView(env.BLOG_VIEWS, slug);
    return Response.json({ views }, { headers });
  } catch (error) {
    console.error('article_views_write_failed', error);
    return Response.json(
      { error: 'Counter unavailable' },
      { status: 503, headers }
    );
  }
}
