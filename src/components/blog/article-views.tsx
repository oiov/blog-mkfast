import { useEffect, useRef, useState } from 'react';
import type { AppLocale } from '@/lib/locale';

export function ViewCount({
  views,
  locale = 'zh',
}: {
  views?: number;
  locale?: AppLocale;
}) {
  if (views === undefined) return null;
  return (
    <span data-view-count={views}>
      {locale === 'en'
        ? `${views.toLocaleString('en-US')} views`
        : `${views.toLocaleString('zh-CN')} 次阅读`}
    </span>
  );
}

export function ArticleViews({
  slug,
  initialViews,
  locale = 'zh',
}: {
  slug: string;
  initialViews?: number;
  locale?: AppLocale;
}) {
  const [views, setViews] = useState(initialViews);
  const sent = useRef(false);
  useEffect(() => {
    // Effects never run for SSR or route prefetch. The ref also prevents a
    // second event during React StrictMode's development effect replay.
    if (sent.current) return;
    sent.current = true;
    async function record() {
      try {
        const response = await fetch(`/api/views/${encodeURIComponent(slug)}`, {
          method: 'POST',
        });
        if (!response.ok) return;
        const data: { views?: number } = await response.json();
        if (typeof data.views === 'number') setViews(data.views);
      } catch {
        // Reading remains available when the counter service is unavailable.
      }
    }
    void record();
  }, [slug]);
  return <ViewCount views={views} locale={locale} />;
}
