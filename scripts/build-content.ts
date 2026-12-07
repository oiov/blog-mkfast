import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import matter from 'gray-matter';
import hljs from 'highlight.js';
import { Marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

interface FaqItem {
  question: string;
  answer: string;
}

function decodeBasicEntities(value: string): string {
  return value
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'");
}

function stripHtmlTags(value: string): string {
  return decodeBasicEntities(value.replace(/<[^>]+>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();
}

function slugifyHeading(text: string, usedIds: Set<string>): string {
  const base =
    text
      .toLowerCase()
      .trim()
      .replace(/[^\p{L}\p{N}\s-]/gu, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'section';
  let id = base;
  let suffix = 2;
  while (usedIds.has(id)) {
    id = `${base}-${suffix}`;
    suffix += 1;
  }
  usedIds.add(id);
  return id;
}

function parseFaq(rawFaq: unknown, file: string): FaqItem[] {
  if (rawFaq === undefined) return [];
  if (!Array.isArray(rawFaq)) {
    throw new Error(`${file}: faq must be an array`);
  }
  return rawFaq.map((item, index) => {
    if (
      typeof item !== 'object' ||
      item === null ||
      typeof (item as Record<string, unknown>).question !== 'string' ||
      typeof (item as Record<string, unknown>).answer !== 'string'
    ) {
      throw new Error(`${file}: invalid faq entry at index ${index}`);
    }
    const question = (
      (item as Record<string, unknown>).question as string
    ).trim();
    const answer = ((item as Record<string, unknown>).answer as string).trim();
    if (!question || !answer) {
      throw new Error(`${file}: empty faq question/answer at index ${index}`);
    }
    return { question, answer };
  });
}

async function compileMarkdown(content: string): Promise<{
  html: string;
  toc: TocItem[];
}> {
  const toc: TocItem[] = [];
  const usedIds = new Set<string>();
  const instance = new Marked({ gfm: true });
  const renderer = new instance.Renderer();
  renderer.code = ({ text, lang }) => {
    const language = lang?.split(/\s/)[0] ?? '';
    const highlighted =
      language && hljs.getLanguage(language)
        ? hljs.highlight(text, { language }).value
        : sanitizeHtml(
            text
              .replaceAll('&', '&amp;')
              .replaceAll('<', '&lt;')
              .replaceAll('>', '&gt;'),
            { allowedTags: [], allowedAttributes: {} }
          );
    return `<pre><code class="hljs language-${language.replace(/[^\w-]/g, '')}">${highlighted}</code></pre>`;
  };
  renderer.heading = function ({ tokens, depth }) {
    const innerHtml = this.parser.parseInline(tokens);
    if (depth === 2 || depth === 3) {
      const plainText = stripHtmlTags(innerHtml);
      const id = slugifyHeading(plainText, usedIds);
      if (plainText) {
        toc.push({ id, text: plainText, level: depth });
      }
      return `<h${depth} id="${id}">${innerHtml}</h${depth}>\n`;
    }
    return `<h${depth}>${innerHtml}</h${depth}>\n`;
  };
  instance.use({ renderer });
  const rawHtml = await instance.parse(content);
  const html = sanitizeHtml(rawHtml, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'del', 'input'],
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      '*': ['id', 'class'],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
      input: ['type', 'checked', 'disabled'],
      a: ['href', 'title', 'rel', 'target'],
    },
    transformTags: {
      img: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, loading: 'lazy' },
      }),
      a: (tagName, attribs) => {
        const href = attribs.href ?? '';
        const isExternal =
          /^https?:\/\//i.test(href) &&
          !/^https?:\/\/(www\.)?oiov\.dev(\/|$)/i.test(href);
        if (!isExternal) {
          const { rel: _rel, target: _target, ...rest } = attribs;
          return { tagName, attribs: rest };
        }
        return {
          tagName,
          attribs: { ...attribs, rel: 'noopener noreferrer' },
        };
      },
    },
  });
  return { html, toc };
}

const output = 'src/generated';
await mkdir(`${output}/posts`, { recursive: true });
const posts = [];
const slugs = new Set<string>();
for (const file of (await readdir('content/posts')).filter((file) =>
  file.endsWith('.md')
)) {
  const { data, content } = matter(
    await readFile(`content/posts/${file}`, 'utf8')
  );
  for (const key of ['title', 'slug', 'description', 'publishedAt']) {
    if (typeof data[key] !== 'string')
      throw new Error(`${file}: missing ${key}`);
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(data.slug) || slugs.has(data.slug))
    throw new Error(`Invalid/duplicate slug: ${data.slug}`);
  slugs.add(data.slug);
  if (!Number.isFinite(Date.parse(data.publishedAt)))
    throw new Error(`${file}: invalid date`);
  if (data.noindex !== undefined && typeof data.noindex !== 'boolean')
    throw new Error(`${file}: noindex must be a boolean`);
  if (Date.parse(data.publishedAt) > Date.now() || data.draft) continue;
  const faq = parseFaq(data.faq, file);
  const { html, toc } = await compileMarkdown(content);
  const metadata = {
    slug: data.slug as string,
    title: data.title as string,
    description: data.description as string,
    publishedAt: data.publishedAt as string,
    updatedAt: (data.updatedAt ?? data.publishedAt) as string,
    categories: (data.categories ?? []) as string[],
    cover: (data.cover ?? '') as string,
    noindex: Boolean(data.noindex),
    readingTime: Math.max(
      1,
      Math.ceil(
        (content.match(/[\u3400-\u9fff]/g)?.length ?? 0) / 400 +
          content.split(/\s+/).length / 220
      )
    ),
  };
  posts.push(metadata);
  await writeFile(
    `${output}/posts/${data.slug}.json`,
    JSON.stringify({ ...metadata, html, toc, faq })
  );
}
posts.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
await writeFile(`${output}/posts.json`, JSON.stringify(posts));
console.log(`Compiled ${posts.length} Markdown posts.`);
