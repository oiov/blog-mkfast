import { createFileRoute } from '@tanstack/react-router';
import { PostList } from '@/components/blog/post-list';
import { getRequestOrigin } from '@/lib/request-origin';
import { pageHead } from '@/lib/seo';
import { getArticleViewCounts } from '@/lib/view-counts';

export const Route = createFileRoute('/en/blog/')({
  loader: () => getArticleViewCounts(),
  head: () =>
    pageHead(
      'Field Notes',
      'Hands-on English guides on Cloudflare Workers, self-hosting, open-source tools, and developer workflows by Oiov.',
      '/en/blog',
      getRequestOrigin(),
      undefined,
      [
        { name: 'Home', path: '/en' },
        { name: 'Notes', path: '/en/blog' },
      ],
      {
        locale: 'en',
        alternates: [
          { hrefLang: 'en', path: '/en/blog' },
          { hrefLang: 'zh-CN', path: '/blog' },
          { hrefLang: 'x-default', path: '/blog' },
        ],
      }
    ),
  component: () => <PostList locale="en" views={Route.useLoaderData()} />,
});
