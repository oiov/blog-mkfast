import { createFileRoute } from '@tanstack/react-router';
import { HomePage } from '@/components/home/home-page';
import { getRequestOrigin } from '@/lib/request-origin';
import { homeHead } from '@/lib/seo';
import { getArticleViewCounts } from '@/lib/view-counts';
export const Route = createFileRoute('/en/')({
  loader: () => getArticleViewCounts(),
  head: () => homeHead('en', getRequestOrigin()),
  component: () => <HomePage locale="en" views={Route.useLoaderData()} />,
});
