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
      getRequestOrigin()
    ),
  component: () => <PostList views={Route.useLoaderData()} />,
});
