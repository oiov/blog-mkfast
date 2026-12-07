import { createFileRoute, notFound } from '@tanstack/react-router';
import { PostCard } from '@/components/blog/post-card';
import { Container } from '@/components/layout/container';
import {
  findCategoryBySlug,
  getAllCategories,
  getPostsByCategory,
} from '@/lib/categories';
import { getRequestOrigin } from '@/lib/request-origin';
import { pageHead } from '@/lib/seo';
import { getArticleViewCounts } from '@/lib/view-counts';

export const Route = createFileRoute('/blog/category/$slug')({
  loader: async ({ params }) => {
    const category = findCategoryBySlug(params.slug);
    if (!category) throw notFound();
    const views = await getArticleViewCounts();
    return {
      category,
      posts: getPostsByCategory(category.name),
      views,
    };
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageHead(
          `${loaderData.category.name} 分类笔记`,
          loaderData.category.description,
          `/blog/category/${loaderData.category.slug}`,
          getRequestOrigin(),
          undefined,
          [
            { name: '首页', path: '/' },
            { name: '笔记', path: '/blog' },
            {
              name: loaderData.category.name,
              path: `/blog/category/${loaderData.category.slug}`,
            },
          ],
          { noindex: loaderData.posts.every((post) => post.noindex) }
        )
      : {},
  component: CategoryPage,
});

function CategoryPage() {
  const { category, posts, views } = Route.useLoaderData();
  const categories = getAllCategories();

  return (
    <main id="main-content">
      <Container className="py-14 sm:py-20">
        <nav
          aria-label="面包屑导航"
          className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
        >
          <a href="/" className="font-bold hover:underline">
            首页
          </a>
          <span aria-hidden="true">/</span>
          <a href="/blog" className="font-bold hover:underline">
            笔记
          </a>
          <span aria-hidden="true">/</span>
          <span className="font-bold text-foreground">{category.name}</span>
        </nav>

        <p className="mb-4 text-sm font-black tracking-widest text-muted-foreground">
          TOPIC HUB / {posts.length} 篇记录
        </p>
        <h1 className="text-4xl font-black sm:text-6xl">
          {category.name}
          <span className="text-orange">.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
          {category.description}
        </p>

        <div className="my-8 flex flex-wrap gap-2">
          <a
            href="/blog"
            className="inline-flex min-h-11 items-center rounded-lg border-2 border-ink bg-surface px-4 text-sm font-bold no-underline hover:bg-yellow hover:text-ink"
          >
            全部
          </a>
          {categories.map((item) => (
            <a
              key={item.slug}
              href={`/blog/category/${item.slug}`}
              aria-current={item.slug === category.slug ? 'page' : undefined}
              className={`inline-flex min-h-11 items-center rounded-lg border-2 border-ink px-4 text-sm font-bold no-underline ${
                item.slug === category.slug
                  ? 'bg-yellow text-ink shadow-brutal-xs'
                  : 'bg-surface hover:bg-yellow hover:text-ink'
              }`}
            >
              {item.name} ({item.count})
            </a>
          ))}
        </div>

        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} views={views[post.slug]} />
          ))}
        </div>
      </Container>
    </main>
  );
}
