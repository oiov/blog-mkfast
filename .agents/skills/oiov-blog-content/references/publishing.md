# 本站文件与验证

下面是 2026-12-01 迁移工作区的实际约定。每次写作先读当前解析器、路由和 package scripts；它们变动后按新实现处理。

## 文章文件

中文文章放在 `content/posts/<slug>.md`（对应 `/blog/<slug>`），英文文章放在 `content/posts/en/<slug>.md`（对应 `/en/blog/<slug>`）。均使用标准 Markdown 与 YAML/JSON frontmatter，沿用现有文件中的 JSON 写法即可：

```markdown
---
{
  "title": "具体标题",
  "slug": "article-slug",
  "description": "一两句讲清本篇发现或能完成的事。",
  "publishedAt": "2026-12-01T02:00:00.000Z",
  "updatedAt": "2026-12-01T02:00:00.000Z",
  "categories": ["建站"],
  "cover": "/article/article-slug/images/cover.webp",
  "faq": [
    {
      "question": "读者常见追问 1",
      "answer": "直接给出准确、可执行的回答。"
    }
  ]
}
---

正文从这里开始。
```

示例日期在创建时替换为实际日期。解析器要求 `title`、`slug`、`description`、`publishedAt` 为字符串；同语言内 slug 唯一且符合 `[a-zA-Z0-9_-]+`。可选字段：`faq`（`{ question, answer }[]`，页面自动渲染问答区块并注入 `FAQPage` JSON-LD）、`noindex`（布尔值，设为 `true` 时输出 `noindex, follow` 并移出 sitemap 与相关推荐）、`translationSlug`（跨语言 slug 不同时手动指定；slug 相同时构建器会自动完成中英互链和 `hreflang` 输出）。新文使用易读的英文小写连字符 slug，已发布地址保持原样。

当前 `draft: true` 或未来的 `publishedAt` 会让文章从发布列表中跳过。用户要草稿时用 `draft: true`，校验必填字段；要本地完成的发布稿时按实际时间填写并确认进入生成列表。

正文渲染器使用 marked 和 sanitize-html，会自动为 `##` / `###` 标题生成锚点 ID 和目录（不少于 3 个小标题时显示），并仅为站外链接添加 `rel="noopener noreferrer"`（站内 `/blog/*` 链接保持干净内链）。按标准 Markdown 写代码块、图片、链接与表格。正文标题从 `##` 开始，页面已渲染标题、简介与封面。使用 `cover` 后，正文在确有需要时再引用该图。

更新旧文保留原 `publishedAt`、`slug`、`sanityId` 及其他迁移元信息，只更新本次有关内容与 `updatedAt`。分类优先沿用已有称呼。高搜索潜力的自托管/Cloudflare/开发工具文章建议同步提供 `content/posts/en/<slug>.md` 英文版（复用现有 WebP 封面图即可），以获取海外英文 Google 自然流量。

## 资源

新图默认放 `public/article/<slug>/images/`，正文引用 `/article/<slug>/images/<name>.webp`。已有 `/media/` 和外部素材按原内容维护。写准确的 alt，解释图需要时补一句图注；截图中的私人信息先脱敏。

API Key、生成任务响应和临时下载地址保存在仓库外的私有目录。脚本只把最终图片放入公共目录。

## 验证与并行会话

先查看 diff，确认文件归属。内容编译会写 `src/generated/`，其他会话正在使用同一工作区时，优先把这次文章、已有内容、解析器及所需依赖放入临时目录验证，或复用对方已有验证结果。对并发编辑的文件写回前再次读取。

通常先跑 `pnpm content:build` 检查解析、slug、日期与生成条目，再按当前 `AGENTS.md` 跑适用的 `pnpm check`、`pnpm build`。新增文章或图影响实际渲染时，预览对应路径，检查封面裁切、图片、代码块、链接和移动端阅读。现有检查失败时区分文章问题和其他任务的改动。

生成文件由命令产出：`src/generated/`、`src/locale/paraglide/`、`src/routeTree.gen.ts`、`worker-configuration.d.ts`。文章任务通常只需要前者。仅修改技能文档时，运行技能校验即可；修改生图脚本时加离线验证。

## 默认发布流程

用户于 2026-12-03 授权本站写作请求默认走完发布，包括“从 TODO 选一篇写”和文章更新。明确要求草稿、只写本地或不发布时遵循当次要求；只要选题或建议时不触发发布。

1. 检查当前分支、`git status --short` 和 diff，确认本次文章、资源及编辑记录的归属。验证内容和桌面/手机预览；只暂存本次相关文件。
2. 读取远端 main 的最新状态。按普通提交推送到 `origin/main`，不强推、不重置工作区。不在 main 时通过隔离工作树等方式保留用户当前工作；需要合并时保留远端和他人增量。
3. 加载 `wrangler` 技能，使用现有认证及仓库 `pnpm run deploy`，由项目脚本先构建、再运行 Wrangler。普通 GitHub Actions 保持 hosted，不启动本地 runner；不改域名、账号或凭据配置来完成文章发布。
4. 打开 `src/config/website.ts` 指定的正式地址，确认新正文、标题、canonical 和封面；资源应成功加载。记录内容提交、Worker 版本与 Asia/Shanghai 上线验证时间。只有这些验证完成后，才在 TODO 勾选并标记已上线。
5. 上线验证通过后，调用 OpenSEO `submit_indexnow_urls`（项目 `oiov.dev`）提交本次新发布/大改的文章 URL 及对应分类枢纽页 URL；若属核心增长词，同步记录到 Rank Tracker 或交付说明的 T+14/T+28 复查项。
6. 回写 TODO、发布表和 SOURCES。上线之后才能知道的提交与部署版本，单独做文档提交并推送 main；只有编辑文档变化时无需再次部署。

推送或部署失败时先查实际状态；结果不明的部署先查询现有部署记录，避免重复操作。远端冲突可在保留他人改动的前提下解决；认证、权限或无法判断归属的改动确实阻塞时报告具体原因，保留实际进度，不标为已上线。

交付包含正式文章链接、提交、部署版本和实际通过的检查；失败项给具体原因与可继续的下一步。
