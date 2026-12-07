import { createFileRoute } from '@tanstack/react-router';
import { getIndexableCategories } from '@/lib/categories';
import { allEnPosts, allPosts } from '@/lib/content';
import { siteOrigin } from '@/lib/seo';
import projects from '../../content/projects.json';

export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: ({ request }) => {
        const origin = siteOrigin(new URL(request.url).origin);
        const categories = getIndexableCategories();
        const indexablePosts = allPosts.filter((post) => !post.noindex);
        const indexableEnPosts = allEnPosts.filter((post) => !post.noindex);

        const lines = [
          '# Oiov',
          '',
          '> Oiov (www.oiov.dev) is a bilingual (Chinese & English) developer blog by Oiov, creator of open-source projects WR.DO and Vmail. It covers Cloudflare Workers, self-hosting, independent web development, AI tools, and practical developer workflows.',
          '',
          '## Core Pages',
          `- [Home (zh-CN)](${origin}/): Latest notes and site overview`,
          `- [Home (en)](${origin}/en): English site overview`,
          `- [Chinese Notes](${origin}/blog): Full archive of Chinese guides and notes`,
          `- [English Guides](${origin}/en/blog): Practical English self-hosting, Cloudflare, and developer guides`,
          `- [Projects](${origin}/projects): Open-source projects built by Oiov`,
          `- [RSS Feed (zh-CN)](${origin}/feed.xml): Chinese RSS feed`,
          `- [RSS Feed (en)](${origin}/en/feed.xml): English RSS feed`,
          `- [Sitemap](${origin}/sitemap.xml): XML sitemap`,
          '',
          '## Topic Hubs',
          ...categories.map(
            (category) =>
              `- [${category.name}](${origin}/blog/category/${category.slug}): ${category.description}`
          ),
          '',
          '## Open-Source Projects',
          ...projects.map(
            (project) =>
              `- [${project.name}](${project.url}): ${project.description}`
          ),
          '',
          ...(indexableEnPosts.length
            ? [
                '## English Guides',
                ...indexableEnPosts.map(
                  (post) =>
                    `- [${post.title}](${origin}/en/blog/${post.slug}): ${post.description}`
                ),
                '',
              ]
            : []),
          '## Chinese Articles',
          ...indexablePosts.map(
            (post) =>
              `- [${post.title}](${origin}/blog/${post.slug}): ${post.description}`
          ),
          '',
        ];

        return new Response(lines.join('\n'), {
          headers: { 'content-type': 'text/plain; charset=utf-8' },
        });
      },
    },
  },
});
