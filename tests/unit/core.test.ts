import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { allPosts } from '@/lib/content';
import { localeMeta, localizedPath } from '@/lib/locale';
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
});
