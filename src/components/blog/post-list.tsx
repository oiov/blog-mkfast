import { useEffect, useMemo, useState } from 'react';
import { PostCard } from '@/components/blog/post-card';
import { Container } from '@/components/layout/container';
import type { ArticleViewCounts } from '@/lib/article-views';
import { getAllCategories } from '@/lib/categories';
import { allPosts } from '@/lib/content';

const categoryList = getAllCategories();
const categories = categoryList.map((item) => item.name);
export function PostList({ views }: { views: ArticleViewCounts }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('全部');
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const posts = useMemo(
    () =>
      allPosts.filter(
        (post) =>
          (category === '全部' || post.categories.includes(category)) &&
          `${post.title} ${post.description}`
            .toLowerCase()
            .includes(search.trim().toLowerCase())
      ),
    [search, category]
  );
  return (
    <main id="main-content">
      <Container className="py-14 sm:py-20">
        <p className="mb-4 text-sm font-black tracking-widest text-muted-foreground">
          NOTES / {allPosts.length} 篇记录
        </p>
        <h1 className="text-4xl font-black sm:text-6xl">
          我的笔记<span className="text-orange">.</span>
        </h1>
        <p className="mt-5 text-lg text-muted-foreground">
          开发、折腾与分享，把实践写下来。
        </p>
        <label className="mt-9 block max-w-lg">
          <span className="mb-2 block text-sm font-bold">搜索文章</span>
          <input
            data-hydrated={hydrated}
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="输入标题或关键词…"
            className="min-h-12 w-full rounded-lg border-2 border-ink bg-surface px-4 outline-offset-4 focus:outline-focus"
          />
        </label>
        <fieldset className="my-7 flex flex-wrap gap-2" aria-label="文章分类">
          {['全部', ...categories].map((item) => (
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
          共 {posts.length} 篇文章
        </output>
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
        </nav>
        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} views={views[post.slug]} />
          ))}
        </div>
        {!posts.length && (
          <p className="py-16 text-center text-muted-foreground">
            没有找到相关文章，换个关键词试试。
          </p>
        )}
      </Container>
    </main>
  );
}
