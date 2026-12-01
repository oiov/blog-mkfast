import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import matter from 'gray-matter';
import hljs from 'highlight.js';
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

const output = 'src/generated';
await mkdir(`${output}/posts`, { recursive: true });
const renderer = new marked.Renderer();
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
marked.use({ renderer, gfm: true });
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
  if (Date.parse(data.publishedAt) > Date.now() || data.draft) continue;
  const html = sanitizeHtml(await marked.parse(content), {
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
      a: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, rel: 'noopener noreferrer' },
      }),
    },
  });
  const metadata = {
    slug: data.slug as string,
    title: data.title as string,
    description: data.description as string,
    publishedAt: data.publishedAt as string,
    updatedAt: (data.updatedAt ?? data.publishedAt) as string,
    categories: (data.categories ?? []) as string[],
    cover: (data.cover ?? '') as string,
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
    JSON.stringify({ ...metadata, html })
  );
}
posts.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
await writeFile(`${output}/posts.json`, JSON.stringify(posts));
console.log(`Compiled ${posts.length} Markdown posts.`);
