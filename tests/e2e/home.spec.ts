import { expect, test } from '@playwright/test';
import posts from '../../src/generated/posts.json' with { type: 'json' };

test('Chinese home, English alternative, theme and Umami', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.locator('main h1')).toContainText('前端开花者');
  await expect(
    page.locator(
      'script[data-website-id="e9a6cfdf-0ab1-4cc9-b0f1-d7e37bc1525f"]'
    )
  ).toHaveAttribute('src', 'https://analytics.nbility.ai/script.js');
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

test('search and original article URL render Markdown', async ({ page }) => {
  await page.goto('/blog');
  await expect(page.getByRole('searchbox')).toHaveAttribute(
    'data-hydrated',
    'true'
  );
  await expect(page.locator('main article')).toHaveCount(posts.length);
  await page.getByRole('searchbox').fill('深拷贝');
  await expect(page.locator('main article')).toHaveCount(1);
  await page
    .getByRole('link', { name: 'JS 深拷贝函数封装', exact: true })
    .last()
    .click();
  await expect(page).toHaveURL(/\/blog\/js-deep-clone$/);
  await expect(page.locator('main h1')).toHaveText('JS 深拷贝函数封装');
  await expect(page.locator('.article-content pre').first()).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    /\/blog\/js-deep-clone$/
  );
});

test('projects and Giscus comments', async ({ page }) => {
  await page.goto('/projects');
  await expect(page.locator('main article')).toHaveCount(11);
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
  await expect(page.locator('main h1')).toHaveText('我的项目.');
});

test('RSS, sitemap, robots and missing article', async ({ request, page }) => {
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  expect((await sitemap.text()).match(/<url>/g)).toHaveLength(posts.length + 5);
  const feed = await request.get('/feed.xml');
  expect(feed.ok()).toBe(true);
  expect((await feed.text()).match(/<item>/g)).toHaveLength(posts.length);
  expect((await request.get('/robots.txt')).ok()).toBe(true);
  const response = await page.goto('/blog/not-a-real-article');
  expect(response?.status()).toBe(404);
  await expect(page.locator('main h1')).toBeVisible();
});
