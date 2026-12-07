# Oiov Blog SEO 优化与复盘日志

本文件记录 `www.oiov.dev` 从 P0 到 P2 的 SEO/GEO 优化动作、数据工具标识、已上线版本与后续验证节点，作为后续迭代和复盘的唯一总览参考。

## 1. 数据与追踪标识

- **主域名**：`https://www.oiov.dev`（apex `oiov.dev` 与 `http://` 统一 301 到 `https://www.oiov.dev`）
- **Google Search Console**：`sc-domain:oiov.dev`
- **Google Analytics 4**：`G-P13HDN506B`（Property `properties/428103239`）
- **Umami**：`analytics.nbility.ai`（`data-website-id="e9a6cfdf-0ab1-4cc9-b0f1-d7e37bc1525f"`）
- **OpenSEO 项目 ID**：`6aa9e1dd-51aa-4bcf-a1f5-533f16f0a8c7`
- **IndexNow Key**：`43c02d734585454d9803eff888b5b280`（文件位于 `public/43c02d734585454d9803eff888b5b280.txt`）
- **中文 Rank Tracker ID**：`3ed5c1f4-05c3-4cd9-8792-bc076b208b57`（`zh-CN` / mobile / manual，15 词）

## 2. 已完成阶段总览（2026-12-07）

### P0｜技术底座与历史权重止血
- **提交**：`3ac0e71`（`seo: complete P0 canonical redirects, GA4, category hubs, and broken asset cleanup`）
- **核心改动**：
  - 统一规范域名与历史路由 301 跳转（`src/lib/redirects.ts`、`src/start.ts`），并为 `*.workers.dev` 响应注入 `X-Robots-Tag: noindex, nofollow`。
  - 接入 GA4 `G-P13HDN506B` 与 IndexNow 校验文件。
  - 建立 8 个分类专题枢纽页（`/blog/category/$slug`），在文章页接入面包屑导航、`BreadcrumbList` / `BlogPosting` JSON-LD 与相关文章推荐。
  - 清理旧文失效外链与坏图引用。

### P1｜内容质量升级、结构化与写作规范迭代
- **提交**：`2ca8a05`（内容与代码）、`421d2b0`（编辑记录）
- **Worker 版本**：`a96952e7-213e-4d8e-8ab1-f109dcfbf0ba`
- **核心改动**：
  - 正文自动生成 `##`/`###` 锚点与文章目录（TOC ≥ 3 节时展示）、可见更新日期 `updatedAt`、frontmatter `faq` 渲染与 `FAQPage` JSON-LD、`noindex` 控制（`llk`、`llk172`、`sideline-work` 退出 sitemap 与相关推荐）。
  - 新增 `/llms.txt` 站点机器可读导航；将 19 张大体积 PNG 转为 WebP。
  - 深度翻新 6 篇高价值旧文：`deploy-openwebui`（v0.13.5）、`deploy-vmail`（v3.2.3）、`wr-do-step-by-step-deploy`（v1.1.8）、`vercel-proxy`、`sink-deploy`（v0.3.5）、`deploy-umami-with-vercel-and-supabase`（v3.5.1）。
  - 升级博客写文 skill（`.agents/skills/oiov-blog-content/`），固化 OpenSEO 选题、首段直答、FAQ、双向内链与 IndexNow 闭环。

### P2｜OG 焕新 + 英文双语站上线（首批 9 篇核心指南）
- **提交**：`5094610`（内容与代码）、`2d2b3e8`（编辑记录）
- **Worker 版本**：`86d21b5a-e100-4566-bd9f-55e21ec09af5`
- **核心改动**：
  - 更新中英文新版 OG 图：`public/og.png`、`public/og-en.png`（1200×630 优化 RGB PNG），删除旧模板 `public/og.svg`。
  - 上线完整英文博客路由：`/en`（`src/routes/en.index.tsx`）、`/en/blog`、`/en/blog/$slug`、`/en/feed.xml`，支持 `content/posts/en/*.md` 编译与同 slug 自动双语配对（输出双向 `hreflang`：`en` / `zh-CN` / `x-default` 及路由感知语言切换器）。
  - 同步更新 `/sitemap.xml`（53 URL，含 9 篇英文指南）与 `/llms.txt`。
  - 首批 9 篇英文指南上线并通过 OpenSEO 提交 22 个核心双语 URL 到 IndexNow：
    1. `/en/blog/deploy-openwebui`
    2. `/en/blog/deploy-vmail`
    3. `/en/blog/wr-do-step-by-step-deploy`
    4. `/en/blog/cloudflare-workers-free-tool`
    5. `/en/blog/sink-deploy`
    6. `/en/blog/deploy-umami-with-vercel-and-supabase`
    7. `/en/blog/ffmpeg-video-compress`
    8. `/en/blog/git-worktree-parallel`
    9. `/en/blog/rclone-crypt-restore`

## 3. 后续待办与验证节点

- **近期高杠杆动作**：
  - [ ] 在 GitHub 仓库 `oiov/wr.do`、`oiov/vmail` 的 README 顶部 / Deployment 章节补充指向 `www.oiov.dev/en/blog/...` 与 `/blog/...` 的官方指南外链。
  - [ ] 在 OpenSEO 新建 US 英文手动 Rank Tracker，追踪核心英文词（`open webui docker compose`、`ffmpeg compress video`、`cloudflare workers free tier`、`rclone crypt`、`git worktree tutorial`、`sink url shortener` 等）。
  - [ ] 持续扩展英文高搜索量对比/教程内容（例如 `cloudflare pages vs vercel`、`cloudflare static site hosting`、自有产品英文对比页）。
- **T+14 复查（2026-12-21）**：
  - [ ] 用 OpenSEO `inspect_urls` 抽查 9 篇 `/en/blog/*` 及 6 篇翻新中文页的 Google 收录与 canonical 状态。
  - [ ] 检查 GSC 中旧 404/重定向错误是否下降。
- **T+28 复查（2027-01-04）**：
  - [ ] 用 OpenSEO `get_search_console_performance` 与 `get_search_opportunities` 对比 28 天展示、点击、CTR 与平均排名变化。
  - [ ] 对排名第 5–20 位或高展示低点击的页面做二次标题、首段和 FAQ 调优。
