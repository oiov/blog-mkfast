export const incrementViewSql = `
  INSERT INTO article_views (slug, views) VALUES (?1, 1)
  ON CONFLICT(slug) DO UPDATE SET views = article_views.views + 1
  RETURNING views
`;

export const importViewsSql = `
  INSERT INTO article_views (slug, views, imported_views) VALUES (?1, ?2, ?2)
  ON CONFLICT(slug) DO UPDATE SET
    views = article_views.views + MAX(0, excluded.imported_views - article_views.imported_views),
    imported_views = MAX(article_views.imported_views, excluded.imported_views)
`;

export type ArticleViewCounts = Record<string, number>;

export async function readArticleViews(
  db: D1Database
): Promise<ArticleViewCounts> {
  const { results } = await db
    .prepare('SELECT slug, views FROM article_views')
    .all<{ slug: string; views: number }>();
  return Object.fromEntries(results.map(({ slug, views }) => [slug, views]));
}

export async function incrementArticleView(db: D1Database, slug: string) {
  const row = await db
    .prepare(incrementViewSql)
    .bind(slug)
    .first<{ views: number }>();
  if (!row) throw new Error('Article counter did not return a value');
  return row.views;
}
