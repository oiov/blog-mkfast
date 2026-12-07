import { createFileRoute } from '@tanstack/react-router';
import { PostList } from '@/components/blog/post-list';
import { getRequestOrigin } from '@/lib/request-origin';
import { pageHead } from '@/lib/seo';
import { getArticleViewCounts } from '@/lib/view-counts';
export const Route = createFileRoute('/blog/')({
  loader: () => getArticleViewCounts(),
  head: () =>
    pageHead(
      '我的笔记',
      'Oiov 的开发笔记、实用教程与折腾记录。',
      '/blog',
      getRequestOrigin(),
      undefined,
      [
        { name: '首页', path: '/' },
        { name: '笔记', path: '/blog' },
      ],
      {
        locale: 'zh',
        alternates: [
          { hrefLang: 'zh-CN', path: '/blog' },
          { hrefLang: 'en', path: '/en/blog' },
          { hrefLang: 'x-default', path: '/blog' },
        ],
      }
    ),
  component: () => <PostList views={Route.useLoaderData()} />,
});
