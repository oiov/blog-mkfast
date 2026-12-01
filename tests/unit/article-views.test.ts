import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { importViewsSql, incrementViewSql } from '@/lib/article-views';

describe('article counter SQL', () => {
  let db: DatabaseSync;
  beforeEach(() => {
    db = new DatabaseSync(':memory:');
    db.exec(readFileSync('migrations/0001_article_views.sql', 'utf8'));
  });
  afterEach(() => db.close());

  test('creates new counters and adds to imported counters atomically', () => {
    const increment = db.prepare(incrementViewSql);
    expect(increment.get('new-article')?.views).toBe(1);
    db.prepare(importViewsSql).run('published-article', 100);
    for (let i = 0; i < 20; i++) increment.get('published-article');
    expect(
      db
        .prepare('SELECT views FROM article_views WHERE slug = ?')
        .get('published-article')?.views
    ).toBe(120);
  });

  test('reimport keeps live views, ignores older exports, and adds only new history', () => {
    const importViews = db.prepare(importViewsSql);
    importViews.run('post', 100);
    db.prepare(incrementViewSql).get('post');
    importViews.run('post', 100);
    importViews.run('post', 80);
    expect(db.prepare('SELECT views FROM article_views').get()?.views).toBe(
      101
    );
    importViews.run('post', 110);
    expect(
      db.prepare('SELECT views, imported_views FROM article_views').get()
    ).toEqual({ views: 111, imported_views: 110 });
  });

  test('reading counters does not add views and schema rejects negative counts', () => {
    db.prepare(importViewsSql).run('post', 42);
    const read = db.prepare('SELECT slug, views FROM article_views');
    expect(read.all()).toEqual(read.all());
    expect(read.get()?.views).toBe(42);
    expect(() =>
      db.prepare('UPDATE article_views SET views = -1').run()
    ).toThrow();
  });
});
