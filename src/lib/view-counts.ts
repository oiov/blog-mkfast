import { createServerFn } from '@tanstack/react-start';

export const getArticleViewCounts = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { getViewCounts } = await import('./article-views.server');
    return getViewCounts();
  }
);
