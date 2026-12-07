import { useEffect, useMemo, useState } from 'react';
import { PostCard } from '@/components/blog/post-card';
import { Container } from '@/components/layout/container';
import type { ArticleViewCounts } from '@/lib/article-views';
import { getAllCategories } from '@/lib/categories';
import { allEnPosts, allPosts, postViewKey } from '@/lib/content';
import type { AppLocale } from '@/lib/locale';

const categoryList = getAllCategories();
const zhCategories = categoryList.map((item) => item.name);

export function PostList({
  views,
  locale = 'zh',
}: {
  views: ArticleViewCounts;
  locale?: AppLocale;
}) {
  const isEn = locale === 'en';
  const sourcePosts = isEn ? allEnPosts : allPosts;
  const allLabel = isEn ? 'All' : '全部';
  const categories = useMemo(() => {
    if (!isEn) return zhCategories;
    const counts = new Map<string, number>();
    for (const post of allEnPosts) {
      for (const item of post.categories) {
        counts.set(item, (counts.get(item) ?? 0) + 1);
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([name]) => name);
  }, [isEn]);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(allLabel);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const posts = useMemo(
    () =>
      sourcePosts.filter(
        (post) =>
          (category === allLabel || post.categories.includes(category)) &&
          `${post.title} ${post.description}`
            .toLowerCase()
            .includes(search.trim().toLowerCase())
      ),
    [sourcePosts, allLabel, search, category]
  );
  return (
    <main id="main-content">
      <Container className="py-14 sm:py-20">
        <p className="mb-4 text-sm font-black tracking-widest text-muted-foreground">
          {isEn
            ? `ENGLISH GUIDES / ${sourcePosts.length} ARTICLES`
            : `NOTES / ${sourcePosts.length} 篇记录`}
        </p>
        <h1 className="text-4xl font-black sm:text-6xl">
          {isEn ? 'Field Notes' : '我的笔记'}
          <span className="text-orange">.</span>
        </h1>
        <p className="mt-5 text-lg text-muted-foreground">
          {isEn
            ? 'Hands-on guides on Cloudflare Workers, self-hosting, open-source tools, and developer workflows.'
            : '开发、折腾与分享，把实践写下来。'}
        </p>
        <label className="mt-9 block max-w-lg">
          <span className="mb-2 block text-sm font-bold">
            {isEn ? 'Search articles' : '搜索文章'}
          </span>
          <input
            data-hydrated={hydrated}
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={
              isEn ? 'Filter by title or topic…' : '输入标题或关键词…'
            }
            className="min-h-12 w-full rounded-lg border-2 border-ink bg-surface px-4 outline-offset-4 focus:outline-focus"
          />
        </label>
        <fieldset
          className="my-7 flex flex-wrap gap-2"
          aria-label={isEn ? 'Article topics' : '文章分类'}
        >
          {[allLabel, ...categories].map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
              className={`min-h-11 rounded-lg border-2 border-ink px-4 text-sm font-bold ${category === item ? 'bg-yellow text-ink shadow-brutal-xs' : 'bg-surface'}`}
            >
              {item}
            </button>
          ))}
        </fieldset>
        <output className="mb-6 block text-sm text-muted-foreground">
          {isEn
            ? `Showing ${posts.length} ${posts.length === 1 ? 'article' : 'articles'}`
            : `共 ${posts.length} 篇文章`}
        </output>
        {isEn ? (
          <p className="mb-8 text-xs text-muted-foreground">
            Looking for the full Chinese archive ({allPosts.length} posts)?{' '}
            <a
              href="/blog"
              className="font-bold underline underline-offset-4 hover:text-foreground"
            >
              Browse 中文笔记 →
            </a>
          </p>
        ) : (
          <nav
            aria-label="分类专题索引"
            className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground"
          >
            <span className="font-bold text-foreground">专题归档：</span>
            {categoryList.map((item) => (
              <a
                key={item.slug}
                href={`/blog/category/${item.slug}`}
                className="underline underline-offset-4 hover:text-foreground"
              >
                {item.name} ({item.count})
              </a>
            ))}
            {allEnPosts.length > 0 && (
              <a
                href="/en/blog"
                className="font-bold text-foreground underline underline-offset-4 hover:text-orange"
              >
                English Guides ({allEnPosts.length})
              </a>
            )}
          </nav>
        )}
        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard
              key={postViewKey(post)}
              post={post}
              views={views[postViewKey(post)]}
            />
          ))}
        </div>
        {!posts.length && (
          <p className="py-16 text-center text-muted-foreground">
            {isEn
              ? 'No matching articles found. Try another keyword.'
              : '没有找到相关文章，换个关键词试试。'}
          </p>
        )}
      </Container>
    </main>
  );
}
