import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { websiteConfig } from '@/config/website';
import { allPosts } from '@/lib/content';
import { localeMeta, localizedPath } from '@/lib/locale';
import { homeHead, pageHead } from '@/lib/seo';
import { escapeXml } from '@/lib/xml';
import projects from '../../content/projects.json';

describe('blog migration', () => {
  it('preserves all posts and projects', () => {
    expect(allPosts).toHaveLength(25);
    expect(new Set(allPosts.map((post) => post.slug)).size).toBe(25);
    expect(projects).toHaveLength(11);
  });
  it('uses Chinese at the original home URL with an English alternative', () => {
    expect(localizedPath('zh')).toBe('/');
    expect(localizedPath('en')).toBe('/en');
    expect(localeMeta.zh.hreflang).toBe('zh-CN');
    expect(websiteConfig.repository).toBe(
      'https://github.com/oiov/blog-mkfast'
    );
  });
  it('preserves canonical article paths and article structured data', () => {
    const post = allPosts[0];
    const head = pageHead(
      post.title,
      post.description,
      `/blog/${post.slug}`,
      'https://www.oiov.dev',
      post
    );
    expect(head.links[0].href).toBe(`https://www.oiov.dev/blog/${post.slug}`);
    expect(JSON.parse(head.scripts[0].children)['@type']).toBe('BlogPosting');
    expect(homeHead('zh', 'https://www.oiov.dev').links[0].href).toBe(
      'https://www.oiov.dev/'
    );
  });
  it('uses escaped XML for feeds and sitemap values', () => {
    expect(escapeXml('a&b<c>"\'')).toBe('a&amp;b&lt;c&gt;&quot;&apos;');
  });
  it('compiles GFM code and tables while excluding unsafe HTML', () => {
    for (const post of allPosts) {
      const compiled = JSON.parse(
        readFileSync(`src/generated/posts/${post.slug}.json`, 'utf8')
      );
      expect(compiled.html).not.toMatch(
        /<script\b|\sonerror\s*=|href="javascript:/i
      );
    }
    const codePost = JSON.parse(
      readFileSync('src/generated/posts/js-deep-clone.json', 'utf8')
    );
    expect(codePost.html).toContain('<pre><code');
  });
});
