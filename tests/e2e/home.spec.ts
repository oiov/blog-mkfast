import { expect, test } from '@playwright/test';
import projects from '../../content/projects.json' with { type: 'json' };
import posts from '../../src/generated/posts.json' with { type: 'json' };
import enPosts from '../../src/generated/posts-en.json' with { type: 'json' };

test('Chinese home, English alternative, theme and Umami', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.locator('main h1')).toBeVisible();
  await expect(page.locator('script[data-website-id]')).toHaveAttribute(
    'src',
    /^https:\/\//
  );
  await page.locator('[data-slot="language-switcher-trigger"]').click();
  await page.locator('[data-locale="en"]').click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.locator('[data-slot="theme-switcher-trigger"]').click();
  await page.locator('[data-theme-option="dark"]').click();
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
  expect(errors).toEqual([]);
});

test('search opens the matching article and its canonical URL', async ({
  page,
}) => {
  test.skip(posts.length === 0, 'No published articles to search');
  const target = posts[0];
  const path = `/blog/${target.slug}`;
  await page.goto('/blog');
  await expect(page.getByRole('searchbox')).toHaveAttribute(
    'data-hydrated',
    'true'
  );
  await expect(page.locator('main article')).toHaveCount(posts.length);
  await page.getByRole('searchbox').fill(target.title);
  await expect(page.locator('main article h3 a')).toContainText([target.title]);
  await page.locator(`main article h3 a[href="${path}"]`).click();
  await expect(page).toHaveURL(new RegExp(`${path}$`));
  await expect(page.locator('main h1')).toHaveText(target.title);
  await expect(page.locator('.article-content')).not.toBeEmpty();
  const canonical = await page
    .locator('link[rel="canonical"]')
    .getAttribute('href');
  expect(new URL(canonical ?? '').pathname).toBe(path);
  await page.goto('/blog');
  await expect(page.getByRole('searchbox')).toHaveAttribute(
    'data-hydrated',
    'true'
  );
  await page.getByRole('searchbox').fill('no-matching-post-83af19');
  await expect(page.locator('main article')).toHaveCount(0);
});

test('projects and Giscus comments', async ({ page }) => {
  await page.goto('/projects');
  await expect(page.locator('main article')).toHaveCount(projects.length);
  for (const project of projects) {
    await expect(
      page.locator('main article').getByRole('link', {
        name: project.name,
        exact: true,
      })
    ).toHaveAttribute('href', project.url);
  }
  await page.goto('/guestbook');
  await expect(page.locator('#comments')).toContainText(
    '通过 GitHub 登录后参与讨论'
  );
  await expect(page.locator('#comments article')).toHaveCount(0);
  await expect(page.locator('#comments iframe.giscus-frame')).toHaveAttribute(
    'src',
    /giscus.app/
  );
});

test('mobile navigation and narrow layout', async ({ page }) => {
  test.skip(test.info().project.name !== 'mobile', 'mobile only');
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/');
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      )
    )
    .toBe(true);
  await page.locator('button[aria-controls="mobile-navigation"]').click();
  await page.locator('#mobile-navigation a[href="/projects"]').click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.locator('main h1')).toBeVisible();
});

test('RSS, sitemap, robots and missing article', async ({ request, page }) => {
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  const sitemapPaths = await page.evaluate(
    (xml) =>
      Array.from(
        new DOMParser()
          .parseFromString(xml, 'application/xml')
          .querySelectorAll('url > loc'),
        (node) => new URL(node.textContent ?? '').pathname
      ),
    await sitemap.text()
  );
  expect(sitemapPaths).toEqual(
    expect.arrayContaining([
      '/',
      '/en',
      '/blog',
      '/projects',
      '/guestbook',
      ...posts
        .filter((post) => !post.noindex)
        .map((post) => `/blog/${post.slug}`),
    ])
  );
  for (const hidden of posts.filter((post) => post.noindex)) {
    expect(sitemapPaths).not.toContain(`/blog/${hidden.slug}`);
  }
  const llms = await request.get('/llms.txt');
  expect(llms.ok()).toBe(true);
  expect(await llms.text()).toContain('# Oiov');
  const feed = await request.get('/feed.xml');
  expect(feed.ok()).toBe(true);
  const feedPaths = await page.evaluate(
    (xml) =>
      Array.from(
        new DOMParser()
          .parseFromString(xml, 'application/xml')
          .querySelectorAll('channel > item > link'),
        (node) => new URL(node.textContent ?? '').pathname
      ),
    await feed.text()
  );
  expect(feedPaths).toEqual(posts.map((post) => `/blog/${post.slug}`));
  expect((await request.get('/robots.txt')).ok()).toBe(true);
  const response = await page.goto('/blog/not-a-real-article');
  expect(response?.status()).toBe(404);
  await expect(page.locator('main h1')).toBeVisible();

  const legacyArticle = await request.get('/articles/deploy-vmail', {
    maxRedirects: 0,
  });
  expect(legacyArticle.status()).toBe(301);
  expect(new URL(legacyArticle.headers().location ?? '').pathname).toBe(
    '/blog/deploy-vmail'
  );

  const legacyRss = await request.get('/rss.xml', { maxRedirects: 0 });
  expect(legacyRss.status()).toBe(301);
  expect(new URL(legacyRss.headers().location ?? '').pathname).toBe(
    '/feed.xml'
  );

  const categoryPage = await page.goto('/blog/category/cloudflare');
  expect(categoryPage?.status()).toBe(200);
  await expect(page.locator('main h1')).toContainText('cloudflare');

  const enFeed = await request.get('/en/feed.xml');
  expect(enFeed.ok()).toBe(true);
  expect(await enFeed.text()).toContain('/en/blog/deploy-openwebui');

  expect(sitemapPaths).toEqual(
    expect.arrayContaining([
      '/en/blog',
      ...enPosts.map((post) => `/en/blog/${post.slug}`),
    ])
  );
});

test('English blog archive, article hreflang, and bilingual language switcher', async ({
  page,
}) => {
  await page.goto('/en/blog');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('main article')).toHaveCount(enPosts.length);

  await page.goto('/en/blog/deploy-openwebui');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('main h1')).toContainText('Open WebUI');
  await expect(
    page.locator('link[rel="alternate"][hreflang="zh-CN"]')
  ).toHaveAttribute('href', /\/blog\/deploy-openwebui$/);
  await expect(
    page.locator('link[rel="alternate"][hreflang="en"]')
  ).toHaveAttribute('href', /\/en\/blog\/deploy-openwebui$/);

  await page.locator('[data-slot="language-switcher-trigger"]').click();
  await page.locator('[data-locale="zh"]').click();
  await expect(page).toHaveURL(/\/blog\/deploy-openwebui$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(
    page.locator('link[rel="alternate"][hreflang="en"]')
  ).toHaveAttribute('href', /\/en\/blog\/deploy-openwebui$/);
});
