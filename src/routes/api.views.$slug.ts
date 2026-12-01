import { createFileRoute } from '@tanstack/react-router';
import { recordView } from '@/lib/article-views.server';

export const Route = createFileRoute('/api/views/$slug')({
  server: {
    handlers: {
      POST: ({ request, params }) => recordView(request, params.slug),
    },
  },
});
