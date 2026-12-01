# Oiov Blog

Oiov 的个人博客与项目记录，基于 [MkFast Lite](https://github.com/MkFastHQ/mkfast-lite)（MIT），使用 TanStack Start、React、Markdown 和 Cloudflare Workers。

## 本地开发

```sh
pnpm install
pnpm dev
pnpm check
pnpm build
pnpm e2e
pnpm deploy
```

文章保存在 `content/posts/*.md`，使用 YAML/JSON frontmatter，包含 `title`、`slug`、`description`、`publishedAt`、`updatedAt`、`categories`、`cover`。新增文章只需创建 Markdown 文件并重新部署。`pnpm content:build` 在构建前生成经过 HTML 清理与代码高亮的静态内容；正文按文章在服务端加载，不会将所有文章正文打入客户端包。项目保存在 `content/projects.json`，图片位于 `public/article`、`public/media`。

首页 `/` 为中文，英文介绍页 `/en`；原 `/blog/:slug`、`/projects`、`/guestbook`、`/feed.xml` 保持可用。RSS 与 sitemap 包含全部发布文章。

## 评论与统计

评论使用 [Giscus](https://giscus.app/)，配置位于 `src/config/comments.ts`，GitHub App 需要安装到 `oiov/blog-mkfast`，仓库开启 Discussions。文章按固定路径 `/blog/:slug` 映射，留言墙按 `/guestbook` 映射，切换域名后不会分裂讨论。新评论保存在 GitHub Discussions。按站主要求，旧评论和留言不迁入新站，仅保留本机备份。新评论直接使用 Giscus。

Umami 全站脚本位于 `src/routes/__root.tsx`，使用 `https://analytics.nbility.ai/script.js`，Website ID 为 `e9a6cfdf-0ab1-4cc9-b0f1-d7e37bc1525f`（公开站点标识，不是密钥）。

## 迁移

`content/migration-report.json` 记录文章、项目、图片迁移情况与失效源图片。Sanity 原始导出、旧数据库导出与 DNS 备份保存在本机 `.migration-private/`，已排除 Git；仓库不包含旧评论、数据库凭据、Clerk 用户 ID、邮箱或订阅者数据。

如需重新从旧项目提取 Sanity 内容（会覆盖迁移文件）：

```sh
python3 scripts/migrate-sanity.py --source ../blog-next
pnpm content:build
```

旧评论数据库只做读取与备份；原 Sanity、Vercel 项目保留以便回退。GitHub Actions 使用 GitHub-hosted `ubuntu-latest` 执行检查与构建。发布使用 `pnpm deploy`，Wrangler 默认保留 `workers.dev`；自定义域名在 Cloudflare 配置，勿提交账户 ID、token 或 `.env`。

## 上游

上游仓库保留为 git remote `upstream`，个人仓库为 `origin`。模板版权与 MIT 授权见 `LICENSE`。
