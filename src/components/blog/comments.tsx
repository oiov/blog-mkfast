import { useEffect, useRef } from 'react';
import { commentsConfig } from '@/config/comments';
import type { AppLocale } from '@/lib/locale';

export function Comments({
  path,
  guestbook = false,
  locale = 'zh',
}: {
  path: string;
  guestbook?: boolean;
  locale?: AppLocale;
}) {
  const ref = useRef<HTMLElement>(null);
  const isEn = locale === 'en';
  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    const attributes = {
      'data-repo': commentsConfig.repo,
      'data-repo-id': commentsConfig.repoId,
      'data-category': commentsConfig.category,
      'data-category-id': commentsConfig.categoryId,
      'data-mapping': 'specific',
      'data-term': path,
      'data-strict': '1',
      'data-reactions-enabled': '1',
      'data-emit-metadata': '0',
      'data-input-position': 'top',
      'data-theme': document.documentElement.classList.contains('dark')
        ? 'dark'
        : 'light',
      'data-lang': isEn ? 'en' : 'zh-CN',
      'data-loading': 'lazy',
    };
    for (const [key, value] of Object.entries(attributes))
      script.setAttribute(key, value);
    container.appendChild(script);
    const observer = new MutationObserver(() => {
      const iframe = container.querySelector<HTMLIFrameElement>(
        'iframe.giscus-frame'
      );
      iframe?.contentWindow?.postMessage(
        {
          giscus: {
            setConfig: {
              theme: document.documentElement.classList.contains('dark')
                ? 'dark'
                : 'light',
            },
          },
        },
        'https://giscus.app'
      );
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => {
      observer.disconnect();
      container.replaceChildren();
    };
  }, [path, isEn]);
  return (
    <section
      id="comments"
      className="mt-14 border-t-2 border-foreground/20 pt-10"
    >
      <h2 className="mb-3 text-2xl font-black">
        {isEn
          ? guestbook
            ? 'Say hello'
            : 'Discussion'
          : guestbook
            ? '来聊聊吧'
            : '一起聊聊'}
      </h2>
      <p className="mb-7 text-sm leading-7 text-muted-foreground">
        {isEn
          ? 'Sign in with GitHub to leave a comment. Comments are stored in this site’s GitHub Discussions.'
          : '通过 GitHub 登录后参与讨论，评论保存在本站仓库的 Discussions 中。'}
      </p>
      <section
        ref={ref}
        className="min-h-48"
        aria-label={isEn ? 'GitHub comments' : 'GitHub 评论区'}
      />
      <noscript>
        {isEn
          ? 'Enable JavaScript or join the discussion on GitHub Discussions.'
          : '请启用 JavaScript，或前往 GitHub Discussions 参与讨论。'}
      </noscript>
      <a
        href={`https://github.com/${commentsConfig.repo}/discussions`}
        target="_blank"
        rel="noreferrer"
        className="mt-4 inline-block text-sm font-bold underline underline-offset-4"
      >
        {isEn ? 'Open on GitHub Discussions' : '在 GitHub 中打开讨论'}
      </a>
    </section>
  );
}
