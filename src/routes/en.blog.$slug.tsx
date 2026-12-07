import { createFileRoute, notFound } from '@tanstack/react-router';
import { ArticleViews } from '@/components/blog/article-views';
import { Comments } from '@/components/blog/comments';
import { PostCard } from '@/components/blog/post-card';
import {
  formatDate,
  getEnPost,
  getRelatedEnPosts,
  postViewKey,
} from '@/lib/content';
import { getRequestOrigin } from '@/lib/request-origin';
import { pageHead } from '@/lib/seo';
import { getArticleViewCounts } from '@/lib/view-counts';

export const Route = createFileRoute('/en/blog/$slug')({
  loader: async ({ params }) => {
    const [post, views] = await Promise.all([
      getEnPost({ data: params.slug }),
      getArticleViewCounts(),
    ]);
    if (!post) throw notFound();
    const viewKey = postViewKey(post);
    return {
      ...post,
      viewKey,
      views: views[viewKey],
      allViews: views,
      relatedPosts: getRelatedEnPosts(post, 3),
    };
  },
  head: ({ loaderData: post }) =>
    post
      ? pageHead(
          post.title,
          post.description,
          `/en/blog/${post.slug}`,
          getRequestOrigin(),
          post,
          [
            { name: 'Home', path: '/en' },
            { name: 'Notes', path: '/en/blog' },
            { name: post.title, path: `/en/blog/${post.slug}` },
          ],
          {
            locale: 'en',
            alternates: post.translationSlug
              ? [
                  { hrefLang: 'en', path: `/en/blog/${post.slug}` },
                  { hrefLang: 'zh-CN', path: `/blog/${post.translationSlug}` },
                  {
                    hrefLang: 'x-default',
                    path: `/blog/${post.translationSlug}`,
                  },
                ]
              : undefined,
          }
        )
      : {},
  component: EnPostPage,
});

function EnPostPage() {
  const post = Route.useLoaderData();
  const publishedLabel = formatDate(post.publishedAt, 'en-US');
  const updatedLabel = formatDate(post.updatedAt, 'en-US');
  const showUpdated = updatedLabel !== publishedLabel;

  return (
    <main
      id="main-content"
      className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16"
    >
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
      >
        <a href="/en" className="font-bold hover:underline">
          Home
        </a>
        <span aria-hidden="true">/</span>
        <a href="/en/blog" className="font-bold hover:underline">
          Notes
        </a>
      </nav>
      <header className="mt-9">
        <div className="mb-5 flex flex-wrap gap-2">
          {post.categories.map((category) => (
            <span
              key={category}
              className="rounded border-2 border-ink bg-yellow px-3 py-1 text-xs font-black text-ink"
            >
              {category}
            </span>
          ))}
        </div>
        <h1 className="text-3xl font-black leading-snug tracking-tight sm:text-5xl sm:leading-tight">
          {post.title}
        </h1>
        <p className="mt-5 text-lg leading-8 text-muted-foreground">
          {post.description}
        </p>
        <p className="mt-5 flex flex-wrap gap-4 text-sm text-muted-foreground">
          <span>Oiov</span>
          <time dateTime={post.publishedAt}>{publishedLabel}</time>
          {showUpdated && (
            <span>
              Updated <time dateTime={post.updatedAt}>{updatedLabel}</time>
            </span>
          )}
          <span>{post.readingTime} min read</span>
          <ArticleViews
            key={post.viewKey}
            slug={post.viewKey}
            initialViews={post.views}
            locale="en"
          />
          {post.translationSlug && (
            <a
              href={`/blog/${post.translationSlug}`}
              hrefLang="zh-CN"
              className="font-bold text-foreground underline underline-offset-4 hover:text-orange"
            >
              阅读中文版 →
            </a>
          )}
        </p>
        {post.cover && (
          <img
            src={post.cover}
            alt={post.title}
            width={1200}
            height={675}
            fetchPriority="high"
            decoding="async"
            className="mt-8 aspect-[16/9] w-full rounded-xl border-2 border-ink object-cover shadow-brutal"
          />
        )}
      </header>
      {post.toc.length >= 3 && (
        <details
          open
          className="mt-10 rounded-xl border-2 border-ink bg-surface p-5 shadow-brutal-xs"
        >
          <summary className="cursor-pointer select-none text-sm font-black tracking-wide">
            Table of Contents ({post.toc.length})
          </summary>
          <nav aria-label="Table of contents" className="mt-3">
            <ol className="space-y-1.5 text-sm leading-6">
              {post.toc.map((item) => (
                <li
                  key={item.id}
                  className={item.level === 3 ? 'pl-4' : 'font-bold'}
                >
                  <a
                    href={`#${item.id}`}
                    className="text-muted-foreground no-underline hover:text-orange hover:underline"
                  >
                    {item.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </details>
      )}
      <article
        className="article-content mt-12"
        aria-label="Article content"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: Content is sanitized at build time.
        dangerouslySetInnerHTML={{ __html: post.html }}
      />
      {post.faq.length > 0 && (
        <section
          aria-labelledby="faq-heading"
          className="mt-14 rounded-xl border-2 border-ink bg-surface p-6 shadow-brutal-xs sm:p-8"
        >
          <h2 id="faq-heading" className="text-2xl font-black">
            Frequently Asked Questions
          </h2>
          <dl className="mt-6 space-y-6">
            {post.faq.map((item) => (
              <div
                key={item.question}
                className="border-t-2 border-ink/15 pt-5 first:border-t-0 first:pt-0"
              >
                <dt className="text-base font-extrabold leading-7">
                  {item.question}
                </dt>
                <dd className="mt-2 text-sm leading-7 text-muted-foreground">
                  {item.answer}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {post.relatedPosts.length > 0 && (
        <section
          aria-labelledby="related-posts-heading"
          className="mt-16 border-t-2 border-ink/20 pt-10"
        >
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 id="related-posts-heading" className="text-2xl font-black">
              Related Guides
            </h2>
            <a
              href="/en/blog"
              className="text-sm font-bold underline underline-offset-4"
            >
              All English guides →
            </a>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {post.relatedPosts.map((related) => (
              <PostCard
                key={postViewKey(related)}
                post={related}
                views={post.allViews[postViewKey(related)]}
              />
            ))}
          </div>
        </section>
      )}
      <Comments path={`/en/blog/${post.slug}`} locale="en" />
    </main>
  );
}
