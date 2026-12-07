import { allPosts, type Post } from '@/lib/content';

export interface CategoryInfo {
  name: string;
  slug: string;
  description: string;
  count: number;
}

const CATEGORY_META: Record<string, { slug: string; description: string }> = {
  建站: {
    slug: 'site',
    description:
      '独立建站、Cloudflare/Vercel 部署、反代加速与开源服务自托管实战笔记。',
  },
  工具分享: {
    slug: 'tools',
    description: '开发者效率工具、命令行技巧、学生包权益与实用软件配置指南。',
  },
  人工智能: {
    slug: 'ai',
    description: 'AI Agent 部署、Open WebUI、模型 API 接入与 AI 订阅实践记录。',
  },
  cloudflare: {
    slug: 'cloudflare',
    description:
      'Cloudflare Workers、WAF 防护、Email Routing 与免费额度实战教程。',
  },
  github: {
    slug: 'github',
    description: 'GitHub 实用工具、开源项目工作流与学生开发者礼包指南。',
  },
  javascript: {
    slug: 'javascript',
    description: 'JavaScript 与前端工程基础实现笔记。',
  },
  流量卡: {
    slug: 'sim-card',
    description: '流量卡选购与使用记录。',
  },
  副业: {
    slug: 'side-hustle',
    description: '副业方向与海外收款信息整理。',
  },
};

export function categorySlug(name: string): string {
  return (
    CATEGORY_META[name]?.slug ??
    name
      .toLowerCase()
      .replace(/[^a-z0-9\u4e00-\u9fff]+/g, '-')
      .replace(/^-|-$/g, '')
  );
}

export function getAllCategories(): CategoryInfo[] {
  const counts = new Map<string, number>();
  for (const post of allPosts) {
    for (const category of post.categories) {
      counts.set(category, (counts.get(category) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([name, count]) => ({
      name,
      slug: categorySlug(name),
      description:
        CATEGORY_META[name]?.description ??
        `Oiov 博客中关于「${name}」分类的实践笔记与教程合集。`,
      count,
    }))
    .sort((a, b) => b.count - a.count);
}

export function getIndexableCategories(): CategoryInfo[] {
  const indexableSet = new Set<string>();
  for (const post of allPosts) {
    if (post.noindex) continue;
    for (const category of post.categories) {
      indexableSet.add(category);
    }
  }
  return getAllCategories().filter((item) => indexableSet.has(item.name));
}

export function findCategoryBySlug(slug: string): CategoryInfo | null {
  return getAllCategories().find((item) => item.slug === slug) ?? null;
}

export function getPostsByCategory(categoryName: string): Post[] {
  return allPosts.filter((post) => post.categories.includes(categoryName));
}

export function getRelatedPosts(post: Post, limit = 3): Post[] {
  const categorySet = new Set(post.categories);
  return allPosts
    .filter((candidate) => candidate.slug !== post.slug && !candidate.noindex)
    .map((candidate) => {
      const overlap = candidate.categories.filter((category) =>
        categorySet.has(category)
      ).length;
      return { candidate, overlap };
    })
    .filter(({ overlap }) => overlap > 0)
    .sort((a, b) => {
      if (b.overlap !== a.overlap) return b.overlap - a.overlap;
      return b.candidate.publishedAt.localeCompare(a.candidate.publishedAt);
    })
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}
