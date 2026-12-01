import { env } from 'cloudflare:workers';
import posts from '@/generated/posts.json';
import { incrementArticleView, readArticleViews } from '@/lib/article-views';

const publishedSlugs = new Set(posts.map((post) => post.slug));

export async function getViewCounts() {
  try {
    const counts = await readArticleViews(env.BLOG_VIEWS);
    return Object.fromEntries(
      posts.map(({ slug }) => [slug, counts[slug] ?? 0])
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
