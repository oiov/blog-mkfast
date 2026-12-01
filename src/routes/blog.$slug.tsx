import { createFileRoute, notFound } from '@tanstack/react-router';
import { ArticleViews } from '@/components/blog/article-views';
import { Comments } from '@/components/blog/comments';
import { formatDate, getPost } from '@/lib/content';
import { getRequestOrigin } from '@/lib/request-origin';
import { pageHead } from '@/lib/seo';
import { getArticleViewCounts } from '@/lib/view-counts';
export const Route = createFileRoute('/blog/$slug')({
  loader: async ({ params }) => {
    const [post, views] = await Promise.all([
      getPost({ data: params.slug }),
      getArticleViewCounts(),
    ]);
    if (!post) throw notFound();
    return { ...post, views: views[params.slug] };
  },
  head: ({ loaderData: post }) =>
    post
      ? pageHead(
          post.title,
          post.description,
          `/blog/${post.slug}`,
          getRequestOrigin(),
          post
        )
      : {},
  component: PostPage,
});
function PostPage() {
  const post = Route.useLoaderData();
  return (
    <main
      id="main-content"
      className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16"
    >
      <a
        href="/blog"
        className="text-sm font-bold underline underline-offset-4"
      >
        ← 返回笔记
      </a>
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
          <time dateTime={post.publishedAt}>
            {formatDate(post.publishedAt)}
          </time>
          <span>{post.readingTime} 分钟阅读</span>
          <ArticleViews
            key={post.slug}
            slug={post.slug}
            initialViews={post.views}
          />
        </p>
        {post.cover && (
          <img
            src={post.cover}
            alt={post.title}
            width={1200}
            height={675}
            className="mt-8 aspect-[16/9] w-full rounded-xl border-2 border-ink object-cover shadow-brutal"
          />
        )}
      </header>
      <article
        className="article-content mt-12"
        aria-label="文章正文"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: Content is sanitized at build time.
        dangerouslySetInnerHTML={{ __html: post.html }}
      />
      <Comments path={`/blog/${post.slug}`} />
    </main>
  );
}
