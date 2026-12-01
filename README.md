# Oiov Blog

Oiov 的个人博客，记录开发实践、开源项目、摄影和折腾日常。

保持好奇，持续创造。把遇到的问题、做过的尝试和有趣的发现写下来，也欢迎在文章下或留言墙交流。

## 站点内容

- **笔记**：开发经验、部署教程与工具分享，支持关键词搜索和分类筛选。
- **项目**：个人项目的介绍、演示与源码入口。
- **留言墙**：通过 GitHub 登录，使用 Giscus 参与讨论。
- **阅读体验**：明暗主题、移动端适配、代码高亮和 RSS 订阅。

## 技术

使用 TanStack Start、React、TypeScript 和 Tailwind CSS 构建，部署在 Cloudflare Workers。文章使用 Markdown 管理，文章阅读量存储在 Cloudflare D1，全站访问分析使用 Umami，评论保存在 GitHub Discussions。

## 本地开发

需要 Node.js 22 或更新版本，以及 pnpm。

```sh
pnpm install
pnpm dev
```

开发服务会自动应用本地 D1 表结构。其他常用命令：

```sh
pnpm check   # 代码检查、单元测试和类型检查
pnpm build   # 构建站点
pnpm e2e     # 浏览器测试
pnpm deploy  # 发布到 Cloudflare Workers
```

文章位于 `content/posts/*.md`，项目列表位于 `content/projects.json`，图片放在 `public/`。文章 frontmatter 包含 `title`、`slug`、`description`、`publishedAt`、`updatedAt`、`categories` 和 `cover`。构建时生成静态内容，并对正文进行 HTML 清理与代码高亮。

新增数据库表结构时，将 SQL 放入 `migrations/`；发布前运行 `pnpm exec wrangler d1 migrations apply BLOG_VIEWS --remote`。阅读量表示文章页面的打开次数，首页、列表和链接预加载不会增加计数。

## 许可

代码许可见 [LICENSE](LICENSE)。
