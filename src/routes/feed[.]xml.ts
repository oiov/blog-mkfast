import { createFileRoute } from '@tanstack/react-router';
import { allPosts } from '@/lib/content';
import { siteOrigin } from '@/lib/seo';
import { escapeXml } from '@/lib/xml';
export const Route = createFileRoute('/feed.xml')({
  server: {
    handlers: {
      GET: ({ request }) => {
        const origin = siteOrigin(new URL(request.url).origin);
        const items = allPosts
          .map(
            (post) =>
              `<item><title>${escapeXml(post.title)}</title><link>${escapeXml(`${origin}/blog/${post.slug}`)}</link><guid isPermaLink="true">${escapeXml(`${origin}/blog/${post.slug}`)}</guid><pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate><description>${escapeXml(post.description)}</description></item>`
          )
          .join('');
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Oiov | 前端开花者</title><link>${escapeXml(origin)}</link><description>开发实践、开源项目与折腾日常</description><language>zh-CN</language>${items}</channel></rss>`,
          { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } }
        );
      },
    },
  },
});
