import { createFileRoute } from '@tanstack/react-router';
import { getIndexableCategories } from '@/lib/categories';
import { allEnPosts, allPosts } from '@/lib/content';
import { siteOrigin } from '@/lib/seo';
import { escapeXml } from '@/lib/xml';
export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: ({ request }) => {
        const origin = siteOrigin(new URL(request.url).origin);
        const pages = [
          '/',
          '/en',
          '/blog',
          '/en/blog',
          '/projects',
          '/guestbook',
        ].map((path) => `<url><loc>${escapeXml(origin + path)}</loc></url>`);
        pages.push(
          ...getIndexableCategories().map(
            (category) =>
              `<url><loc>${escapeXml(`${origin}/blog/category/${category.slug}`)}</loc></url>`
          )
        );
        pages.push(
          ...allPosts
            .filter((post) => !post.noindex)
            .map(
              (post) =>
                `<url><loc>${escapeXml(`${origin}/blog/${post.slug}`)}</loc><lastmod>${post.updatedAt}</lastmod></url>`
            )
        );
        pages.push(
          ...allEnPosts
            .filter((post) => !post.noindex)
            .map(
              (post) =>
                `<url><loc>${escapeXml(`${origin}/en/blog/${post.slug}`)}</loc><lastmod>${post.updatedAt}</lastmod></url>`
            )
        );
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.join('')}</urlset>`,
          { headers: { 'content-type': 'application/xml; charset=utf-8' } }
        );
      },
    },
  },
});
