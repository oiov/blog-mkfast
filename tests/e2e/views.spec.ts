import { expect, test } from '@playwright/test';
import posts from '../../src/generated/posts.json' with { type: 'json' };

test('D1 counts only article opens and preserves concurrent updates', async ({
  page,
  request,
  baseURL,
}, testInfo) => {
  // Each browser project uses its own article to keep exact assertions isolated.
  const slug =
    testInfo.project.name === 'mobile' ? 'deploy-vmail' : 'sink-deploy';
  const path = `/blog/${slug}`;
  async function count() {
    const response = await request.get(path);
    expect(response.ok()).toBe(true);
    const html = await response.text();
    const match = html.match(/data-view-count="(\d+)"/);
    expect(match).not.toBeNull();
    return Number(match?.[1]);
  }
  const before = await count();
  await page.goto('/blog');
  await expect(page.locator('main [data-view-count]')).toHaveCount(
    posts.length
  );
  expect(await count()).toBe(before);
  const recorded = page.waitForResponse(
    (response) =>
      response.url().endsWith(`/api/views/${slug}`) &&
      response.request().method() === 'POST'
  );
  await page.goto(path);
  expect((await recorded).ok()).toBe(true);
  await expect(page.locator('main header [data-view-count]')).toHaveAttribute(
    'data-view-count',
    String(before + 1)
  );
  expect(await count()).toBe(before + 1);

  const responses = await Promise.all(
    Array.from({ length: 8 }, () =>
      request.post(`/api/views/${slug}`, { headers: { Origin: baseURL ?? '' } })
    )
  );
  expect(responses.every((response) => response.ok())).toBe(true);
  expect(await count()).toBe(before + 9);
  const rejected = await request.post(`/api/views/${slug}`, {
    headers: { Origin: 'https://other.example' },
  });
  expect(rejected.status()).toBe(403);
  expect(
    (
      await request.post('/api/views/no-such-article', {
        headers: { Origin: baseURL ?? '' },
      })
    ).status()
  ).toBe(404);
  expect(await count()).toBe(before + 9);
});
