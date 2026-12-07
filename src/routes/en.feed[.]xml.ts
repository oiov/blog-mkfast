import { createFileRoute } from '@tanstack/react-router';
import { allEnPosts } from '@/lib/content';
import { siteOrigin } from '@/lib/seo';
import { escapeXml } from '@/lib/xml';

export const Route = createFileRoute('/en/feed.xml')({
  server: {
    handlers: {
      GET: ({ request }) => {
        const origin = siteOrigin(new URL(request.url).origin);
        const items = allEnPosts
          .filter((post) => !post.noindex)
          .map(
            (post) =>
              `<item><title>${escapeXml(post.title)}</title><link>${escapeXml(`${origin}/en/blog/${post.slug}`)}</link><guid isPermaLink="true">${escapeXml(`${origin}/en/blog/${post.slug}`)}</guid><pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate><description>${escapeXml(post.description)}</description></item>`
          )
          .join('');
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Oiov | Developer &amp; Maker</title><link>${escapeXml(`${origin}/en`)}</link><description>Hands-on guides on Cloudflare Workers, self-hosting, open-source tools, and developer workflows.</description><language>en</language>${items}</channel></rss>`,
          { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } }
        );
      },
    },
  },
});
