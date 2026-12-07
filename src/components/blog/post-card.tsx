import { ViewCount } from '@/components/blog/article-views';
import { formatDate, type Post, postPath } from '@/lib/content';
export function PostCard({ post, views }: { post: Post; views?: number }) {
  const href = postPath(post);
  const isEn = post.locale === 'en';
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border-2 border-ink bg-surface shadow-brutal transition-transform hover:-translate-y-1">
      <div className="relative border-b-2 border-ink">
        <a
          href={href}
          className="block aspect-[16/9] overflow-hidden bg-muted"
          tabIndex={-1}
          aria-label={post.title}
        >
          {post.cover && (
            <img
              src={post.cover}
              alt=""
              loading="lazy"
              width={800}
              height={450}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          )}
        </a>
        {post.categories.length > 0 && (
          <ul className="pointer-events-none absolute right-4 bottom-4 left-4 flex flex-wrap gap-2">
            {post.categories.map((category) => (
              <li
                key={category}
                className="rounded-md border-2 border-ink bg-yellow px-2.5 py-1 text-xs font-bold text-ink shadow-brutal-xs"
              >
                {category}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-xl font-black leading-snug">
          <a href={href} className="hover:underline">
            {post.title}
          </a>
        </h3>
        <p className="mt-3 line-clamp-3 text-sm leading-7 text-muted-foreground">
          {post.description}
        </p>
        <p className="mt-auto flex flex-wrap justify-between gap-3 pt-6 text-xs text-muted-foreground">
          <time dateTime={post.publishedAt}>
            {formatDate(post.publishedAt, isEn ? 'en-US' : 'zh-CN')}
          </time>
          <ViewCount views={views} locale={post.locale} />
          <span>
            {isEn
              ? `${post.readingTime} min read`
              : `${post.readingTime} 分钟阅读`}
          </span>
        </p>
      </div>
    </article>
  );
}
