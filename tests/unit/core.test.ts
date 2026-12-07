import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { getAllCategories, getRelatedPosts } from '@/lib/categories';
import {
  allEnPosts,
  allPosts,
  findLocalizedPathname,
  postPath,
  postViewKey,
} from '@/lib/content';
import { localeMeta, localizedPath } from '@/lib/locale';
import {
  resolveCanonicalRedirect,
  resolveLegacyRedirect,
} from '@/lib/redirects';
import { homeHead, pageHead } from '@/lib/seo';
import { escapeXml } from '@/lib/xml';

vi.mock('@/config/website', () => ({
  websiteConfig: { name: 'Example blog', url: 'https://blog.example' },
}));

describe('blog metadata and feeds', () => {
  it('uses Chinese at the original home URL with an English alternative', () => {
    expect(localizedPath('zh')).toBe('/');
    expect(localizedPath('en')).toBe('/en');
    expect(localeMeta.zh.hreflang).toBe('zh-CN');
  });
  it('builds canonical URLs and escapes article structured data', () => {
    const title = 'A title with </script> and "quotes"';
    const post = {
      cover: '/article/example.webp',
      publishedAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-02T00:00:00.000Z',
    };
    const head = pageHead(
      title,
      'An example article',
      '/blog/example-post',
      'https://preview.example',
      post
    );
    expect(head.links).toContainEqual({
      rel: 'canonical',
      href: 'https://blog.example/blog/example-post',
    });
    expect(JSON.parse(head.scripts[0].children)).toMatchObject({
      '@type': 'BlogPosting',
      headline: title,
      url: 'https://blog.example/blog/example-post',
      image: 'https://blog.example/article/example.webp',
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
    });
    expect(head.scripts[0].children).not.toContain('</script>');
    expect(homeHead('zh', 'https://preview.example').links[0].href).toBe(
      'https://blog.example/'
    );
    expect(homeHead('zh', 'https://preview.example').meta).toContainEqual({
      property: 'og:image',
      content: 'https://blog.example/og.png',
    });
    expect(homeHead('en', 'https://preview.example').meta).toContainEqual({
      property: 'og:image',
      content: 'https://blog.example/og-en.png',
    });
  });
  it('uses escaped XML for feeds and sitemap values', () => {
    expect(escapeXml('a&b<c>"\'')).toBe('a&amp;b&lt;c&gt;&quot;&apos;');
  });
  it('keeps compiled articles free of executable HTML', () => {
    for (const post of allPosts) {
      const compiled = JSON.parse(
        readFileSync(`src/generated/posts/${post.slug}.json`, 'utf8')
      );
      expect(compiled.html).not.toMatch(
        /<script\b|\sonerror\s*=|href="javascript:/i
      );
    }
  });

  it('normalizes apex/http hosts and legacy Next.js routes to canonical 301 targets', () => {
    expect(
      resolveCanonicalRedirect(new URL('http://blog.example/blog/deploy-vmail'))
    ).toBe('https://blog.example/blog/deploy-vmail');
    expect(resolveLegacyRedirect('/articles/deploy-vmail')).toBe(
      '/blog/deploy-vmail'
    );
    expect(resolveLegacyRedirect('/articles/openwebui-share')).toBe(
      '/blog/deploy-openwebui'
    );
    expect(resolveLegacyRedirect('/categories/cf')).toBe(
      '/blog/category/cloudflare'
    );
    expect(resolveLegacyRedirect('/categories/%E5%89%AF%E4%B8%9A')).toBe(
      '/blog/category/side-hustle'
    );
    expect(
      resolveCanonicalRedirect(new URL('https://blog.example/blog/'))
    ).toBe('https://blog.example/blog');
    expect(resolveLegacyRedirect('/rss.xml')).toBe('/feed.xml');
    expect(resolveLegacyRedirect('/about')).toBe('/projects');
    expect(
      resolveCanonicalRedirect(
        new URL('https://blog.example/blog/deploy-vmail')
      )
    ).toBeNull();
  });

  it('builds indexable categories and related posts without self-links', () => {
    const categories = getAllCategories();
    expect(categories.length).toBeGreaterThan(0);
    const sample = allPosts[0];
    if (sample) {
      const related = getRelatedPosts(sample, 3);
      expect(related.every((item) => item.slug !== sample.slug)).toBe(true);
      expect(related.every((item) => !item.noindex)).toBe(true);
    }
  });

  it('emits FAQPage JSON-LD, noindex robots meta, and compiled TOC anchors', () => {
    const head = pageHead(
      'Open WebUI 部署教程',
      '自托管部署说明',
      '/blog/deploy-openwebui',
      'https://preview.example',
      {
        cover: '/media/de302988b19d4f48aa5f.png',
        publishedAt: '2024-05-29T13:10:00.000Z',
        updatedAt: '2026-12-07T03:00:00.000Z',
        faq: [{ question: '如何更新？', answer: '运行 docker compose pull。' }],
        noindex: true,
      }
    );
    expect(head.meta).toContainEqual({
      name: 'robots',
      content: 'noindex, follow',
    });
    const schemas = head.scripts.map((item) => JSON.parse(item.children));
    expect(schemas).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          '@type': 'FAQPage',
          mainEntity: [
            expect.objectContaining({
              '@type': 'Question',
              name: '如何更新？',
            }),
          ],
        }),
      ])
    );

    const compiled = JSON.parse(
      readFileSync('src/generated/posts/deploy-openwebui.json', 'utf8')
    );
    expect(compiled.toc.length).toBeGreaterThanOrEqual(3);
    expect(compiled.faq.length).toBeGreaterThanOrEqual(3);
    expect(compiled.html).toContain(`id="${compiled.toc[0].id}"`);
    expect(compiled.html).not.toMatch(
      /<a[^>]+href="\/blog\/[^"]+"[^>]+rel="noopener noreferrer"/
    );
  });

  it('compiles bilingual English guides with automatic hreflang pairing and route switching', () => {
    expect(allEnPosts.length).toBeGreaterThanOrEqual(9);
    const openWebUiEn = allEnPosts.find(
      (post) => post.slug === 'deploy-openwebui'
    );
    expect(openWebUiEn).toBeDefined();
    if (!openWebUiEn) throw new Error('Expected deploy-openwebui English post');
    expect(openWebUiEn.translationSlug).toBe('deploy-openwebui');
    expect(postPath(openWebUiEn)).toBe('/en/blog/deploy-openwebui');
    expect(postViewKey(openWebUiEn)).toBe('en--deploy-openwebui');

    expect(findLocalizedPathname('/blog/deploy-openwebui', 'en')).toBe(
      '/en/blog/deploy-openwebui'
    );
    expect(findLocalizedPathname('/en/blog/deploy-openwebui', 'zh')).toBe(
      '/blog/deploy-openwebui'
    );
    expect(findLocalizedPathname('/blog', 'en')).toBe('/en/blog');
    expect(findLocalizedPathname('/en/blog', 'zh')).toBe('/blog');

    const enHead = pageHead(
      openWebUiEn.title,
      openWebUiEn.description,
      '/en/blog/deploy-openwebui',
      'https://preview.example',
      openWebUiEn,
      undefined,
      {
        locale: 'en',
        alternates: [
          { hrefLang: 'en', path: '/en/blog/deploy-openwebui' },
          { hrefLang: 'zh-CN', path: '/blog/deploy-openwebui' },
          { hrefLang: 'x-default', path: '/blog/deploy-openwebui' },
        ],
      }
    );
    expect(enHead.meta).toContainEqual({
      property: 'og:locale',
      content: 'en_US',
    });
    expect(enHead.links).toEqual(
      expect.arrayContaining([
        {
          rel: 'alternate',
          hrefLang: 'en',
          href: 'https://blog.example/en/blog/deploy-openwebui',
        },
        {
          rel: 'alternate',
          hrefLang: 'zh-CN',
          href: 'https://blog.example/blog/deploy-openwebui',
        },
      ])
    );
  });
});
