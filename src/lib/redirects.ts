import { websiteConfig } from '@/config/website';

const EXACT_REDIRECTS: Record<string, string> = {
  '/about': '/projects',
  '/articles': '/blog',
  '/archives': '/blog',
  '/categories': '/blog',
  '/categories/ai': '/blog/category/ai',
  '/categories/cf': '/blog/category/cloudflare',
  '/categories/cloudflare': '/blog/category/cloudflare',
  '/categories/site': '/blog/category/site',
  '/categories/github': '/blog/category/github',
  '/categories/javascript': '/blog/category/javascript',
  '/categories/llk-tag': '/blog/category/sim-card',
  '/categories/tools': '/blog/category/tools',
  '/categories/job': '/blog',
  '/categories/副业': '/blog/category/side-hustle',
  '/categories/%E5%89%AF%E4%B8%9A': '/blog/category/side-hustle',
  '/feed': '/feed.xml',
  '/rss': '/feed.xml',
  '/rss.xml': '/feed.xml',
  '/blog/deploy-sink': '/blog/sink-deploy',
  '/blog/deep-clone': '/blog/js-deep-clone',
  '/blog/openwebui-share': '/blog/deploy-openwebui',
  '/blog/new-api': '/blog',
  '/blog/nbility-ai-gateway': '/blog/nbility-blog-cover-api',
  '/blog/cc-api': '/blog/ccmax-ai-subscription-guide',
  '/blog/free-ai-api-key': '/blog',
  '/blog/guide-for-cloning-my-site': '/blog/sanity-blog-with-markdown',
  '/blog/LemonSqueezy': '/blog/sideline-work',
  '/x': 'https://x.com/yesmoree',
  '/tg': 'https://t.me/@okJuice',
  '/youtube': 'https://www.youtube.com/@yesmore5825',
  '/github': 'https://github.com/oiov',
  '/bilibili': 'https://space.bilibili.com/299717355',
};

const PREFIX_TO_BLOG_SLUG = ['/articles/', '/archives/', '/categories/'];

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

export function resolveLegacyRedirect(pathname: string): string | null {
  const normalized = normalizePath(pathname);

  if (EXACT_REDIRECTS[normalized]) {
    return EXACT_REDIRECTS[normalized];
  }

  for (const prefix of PREFIX_TO_BLOG_SLUG) {
    if (normalized.startsWith(prefix)) {
      const slug = normalized.slice(prefix.length).replace(/\/+$/, '');
      if (!slug) return '/blog';
      const mapped = `/blog/${slug}`;
      return EXACT_REDIRECTS[mapped] ?? mapped;
    }
  }

  if (normalized === '/cn' || normalized.startsWith('/cn/')) {
    return '/blog';
  }

  return null;
}

export function resolveCanonicalRedirect(
  requestUrl: URL,
  forwardedProto?: string | null
): string | null {
  const canonicalUrl = websiteConfig.url ? new URL(websiteConfig.url) : null;
  const canonicalHost = canonicalUrl?.hostname;
  const apexHost = canonicalHost?.startsWith('www.')
    ? canonicalHost.slice(4)
    : null;

  const isApexHost = apexHost !== null && requestUrl.hostname === apexHost;
  const isCanonicalHost =
    canonicalHost !== null && requestUrl.hostname === canonicalHost;
  const effectiveProto = (forwardedProto ?? requestUrl.protocol)
    .split(',')[0]
    ?.trim()
    .replace(/:$/, '');
  const needsHttps =
    (isCanonicalHost || isApexHost) && effectiveProto === 'http';

  const legacyTarget = resolveLegacyRedirect(requestUrl.pathname);
  const hasTrailingSlash =
    requestUrl.pathname.length > 1 &&
    requestUrl.pathname.endsWith('/') &&
    !requestUrl.pathname.startsWith('/api/');
  const cleanPathname = hasTrailingSlash
    ? requestUrl.pathname.replace(/\/+$/, '')
    : requestUrl.pathname;

  if (legacyTarget) {
    if (/^https?:\/\//.test(legacyTarget)) {
      return legacyTarget;
    }
    const targetOrigin =
      isApexHost || needsHttps
        ? (canonicalUrl?.origin ?? requestUrl.origin)
        : requestUrl.origin;
    return `${targetOrigin}${legacyTarget}${requestUrl.search}`;
  }

  if (canonicalUrl && (isApexHost || needsHttps)) {
    return `${canonicalUrl.origin}${cleanPathname}${requestUrl.search}`;
  }

  if (hasTrailingSlash) {
    return `${requestUrl.origin}${cleanPathname}${requestUrl.search}`;
  }

  return null;
}
