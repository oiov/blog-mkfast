CREATE TABLE article_views (
  slug TEXT PRIMARY KEY,
  views INTEGER NOT NULL DEFAULT 0 CHECK (views >= 0),
  imported_views INTEGER NOT NULL DEFAULT 0 CHECK (imported_views >= 0)
);
