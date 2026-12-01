import { readFileSync, writeFileSync } from 'node:fs';
import posts from '../src/generated/posts.json';
import { importViewsSql } from '../src/lib/article-views';

// Produces a reviewable SQL file; applying it is an explicit Wrangler command.
const [input, output] = process.argv.slice(2);
if (!input || !output)
  throw new Error(
    'Usage: tsx scripts/import-article-views.ts input.json output.sql'
  );
const data: { posts: { slug: string; views: number }[] } = JSON.parse(
  readFileSync(input, 'utf8')
);
const slugs = new Set(posts.map((post) => post.slug));
const seen = new Set<string>();
const sql = data.posts.map(({ slug, views }) => {
  if (
    !slugs.has(slug) ||
    seen.has(slug) ||
    !Number.isSafeInteger(views) ||
    views < 0
  ) {
    throw new Error(`Invalid article counter: ${slug}`);
  }
  seen.add(slug);
  return `${importViewsSql
    .replaceAll('?1', `'${slug.replaceAll("'", "''")}'`)
    .replaceAll('?2', String(views))
    .trim()};`;
});
if (seen.size !== slugs.size)
  throw new Error('Export must include every published article');
writeFileSync(output, `${sql.join('\n')}\n`);
console.log(
  `Prepared ${seen.size} article counters (${data.posts.reduce((sum, row) => sum + row.views, 0)} views).`
);
