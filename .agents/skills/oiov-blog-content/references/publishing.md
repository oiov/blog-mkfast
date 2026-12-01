# 本站文件与验证

下面是 2026-12-01 迁移工作区的实际约定。每次写作先读当前解析器、路由和 package scripts；它们变动后按新实现处理。

## 文章文件

`content/posts/<slug>.md` 使用标准 Markdown 与 YAML/JSON frontmatter。沿用现有文件中的 JSON 写法即可：

```markdown
---
{
  "title": "具体标题",
  "slug": "article-slug",
  "description": "一两句讲清本篇发现或能完成的事。",
  "publishedAt": "2026-12-01T02:00:00.000Z",
  "updatedAt": "2026-12-01T02:00:00.000Z",
  "categories": ["建站"],
  "cover": "/article/article-slug/images/cover.webp"
}
---

正文从这里开始。
```

示例日期在创建时替换为实际日期。解析器要求 `title`、`slug`、`description`、`publishedAt` 为字符串；slug 唯一且符合 `[a-zA-Z0-9_-]+`。新文使用易读的英文小写连字符 slug，已发布地址保持原样。

当前 `draft: true` 或未来的 `publishedAt` 会让文章从发布列表中跳过。用户要草稿时用 `draft: true`，校验必填字段；要本地完成的发布稿时按实际时间填写并确认进入生成列表。

正文渲染器使用 marked 和 sanitize-html。按标准 Markdown 写代码块、图片、链接与表格。正文标题从 `##` 开始，页面已渲染标题、简介与封面。使用 `cover` 后，正文在确有需要时再引用该图。

更新旧文保留原 `publishedAt`、`slug`、`sanityId` 及其他迁移元信息，只更新本次有关内容与 `updatedAt`。分类优先沿用已有称呼。中文文章直接写一份 Markdown；其他语言按当次需求与已实现路由处理。

## 资源

新图默认放 `public/article/<slug>/images/`，正文引用 `/article/<slug>/images/<name>.webp`。已有 `/media/` 和外部素材按原内容维护。写准确的 alt，解释图需要时补一句图注；截图中的私人信息先脱敏。

API Key、生成任务响应和临时下载地址保存在仓库外的私有目录。脚本只把最终图片放入公共目录。

## 验证与并行会话

先查看 diff，确认文件归属。内容编译会写 `src/generated/`，其他会话正在使用同一工作区时，优先把这次文章、已有内容、解析器及所需依赖放入临时目录验证，或复用对方已有验证结果。对并发编辑的文件写回前再次读取。

通常先跑 `pnpm content:build` 检查解析、slug、日期与生成条目，再按当前 `AGENTS.md` 跑适用的 `pnpm check`、`pnpm build`。新增文章或图影响实际渲染时，预览对应路径，检查封面裁切、图片、代码块、链接和移动端阅读。现有检查失败时区分文章问题和其他任务的改动。

生成文件由命令产出：`src/generated/`、`src/locale/paraglide/`、`src/routeTree.gen.ts`、`worker-configuration.d.ts`。文章任务通常只需要前者。仅修改技能文档时，运行技能校验即可；修改生图脚本时加离线验证。

交付列出这次文件和实际通过的检查；失败项给具体原因与可继续的下一步。提交、推送与部署按会话授权执行，只纳入本次文件。
