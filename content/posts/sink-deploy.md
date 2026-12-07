---
{
  "title": "Sink 短链网站部署教程（2026 新版 Cloudflare Workers + D1 指南）",
  "slug": "sink-deploy",
  "description": "按 Sink v0.3.5 最新架构部署基于 Cloudflare Workers + D1 + KV 的零服务器短链系统，讲清 Workers 构建变量与运行时变量区别、Analytics 统计与 WR.DO 选型对比。",
  "publishedAt": "2024-06-13T12:05:00.000Z",
  "updatedAt": "2026-12-07T03:25:00.000Z",
  "categories": [
    "cloudflare",
    "建站"
  ],
  "cover": "/media/a56343343d8ff1695592.png",
  "sanityId": "bb04d370-4c93-463d-9e68-49209ab1bdc5",
  "faq": [
    {
      "question": "Sink 现在应该部署在 Cloudflare Workers 还是 Cloudflare Pages？",
      "answer": "官方现在推荐直接部署在 Cloudflare Workers（Workers Builds + Git 集成），Cloudflare Pages 部署方式已经标记为废弃（deprecated）。同时新版 Sink 使用 Cloudflare D1 作为权威链接数据库，KV 作为读取缓存。"
    },
    {
      "question": "为什么部署 Sink 时提示变量缺失，或者部署命令 pnpm deploy:worker 失败？",
      "answer": "最常见的坑是把 DEPLOY_* 变量填到了 Worker 的运行时 Variables and Secrets 里。DEPLOY_D1_DATABASE_ID、DEPLOY_KV_NAMESPACE_ID 等构建期变量必须填在 Settings → Build → Variables and secrets，构建脚本才能读到它们并生成 wrangler.deploy.jsonc。"
    },
    {
      "question": "刚部署完打开后台创建短链，返回 HTTP 423（storage not ready）怎么办？",
      "answer": "首次登录 /dashboard 后，需要先打开一次 Dashboard → Links 页面触发一次性存储初始化；初始化完成后再创建短链就不会再报 423。"
    },
    {
      "question": "不想用 Cloudflare，想在自己的 VPS 或 Docker 上跑 Sink 可以吗？",
      "answer": "可以。Sink 维护了一个同源的兄弟项目 Slite（github.com/miantiao-me/Slite），专为本地 Node.js 24+ 与 Docker 运行设计，功能与 API 契约和 Sink 尽量保持一致。"
    },
    {
      "question": "Sink 和 WR.DO 怎么选？",
      "answer": "如果你只需要纯粹、零服务器、带统计的短链服务，选 Sink（纯 Cloudflare Workers + D1 + KV）；如果你想把同一个域名同时用于短链、域名邮箱、子域名分发和云存储，并且需要多用户管理后台，选 WR.DO。"
    }
  ]
}
---

[Sink](https://github.com/miantiao-me/Sink)（原仓库 `ccbikai/Sink`，现已迁至 `miantiao-me/Sink`，当前版本 `v0.3.5`）是一个完全运行在 Cloudflare 上的开源短链与访问统计系统。只需要一个域名，不用买 VPS，就能跑起带自定义后缀、有效期、密码保护、设备/地区分流和访问分析的个人短链站。

如果你看过 2024 年的老图文教程，注意 **Sink 现在已经全面迁移到 Nuxt 4 + Cloudflare Workers + D1（权威存储）+ KV（读取缓存）架构，官方正式推荐 Cloudflare Workers 部署，旧的 Cloudflare Pages 方式已经弃用**。下面按 [Sink 官方 Workers 部署文档](https://docs.sink.cool/deployment/workers) 把新版完整步骤梳理一遍，并保留界面与统计效果的示意截图。

![Sink 项目界面示意](/article/sink/default-0.png)

## 为什么值得自己搭一个短链系统

1. **链接干净且带个人品牌**：公众号、文档、问卷或活动链接动辄上百字符，用自己的短域名（比如 `your.do/guide`）分享出来一眼就知道来源，后续目标地址变了也能在后台随时改指向。
2. **自带访问统计与分流**：不用再给短链套一堆外链统计，后台直接能看点击量、来源网站、国家地区、设备类型，还支持按设备或国家做智能跳转、设置过期时间和访问密码。
3. **运行成本只有域名费**：Cloudflare Workers、D1、KV 和 Analytics Engine 都有慷慨的免费额度，个人或小团队日常使用基本不需要额外服务器开销（具体边界可参考 [Cloudflare Workers 免费额度指南](/blog/cloudflare-workers-free-tool)）。

![Sink 访问统计演示](/article/sink/default-2.jpg)

## 新版 Sink 核心架构变化

老版 Sink 只靠 KV 存链接，新版（`v0.3.x`）升级成了更可靠的分层结构：

- **Cloudflare D1（绑定名 `DB`，必填）**：权威链接数据库，解决纯 KV 列表查询与一致性限制。
- **Cloudflare KV（绑定名 `KV`，必填）**：直写读取缓存，保证短链跳转的边缘低延迟。
- **Analytics Engine（绑定名 `ANALYTICS`，推荐）**：记录点击日志与实时统计；不开启也能正常跳转短链。
- **Cloudflare R2（绑定名 `R2`，可选）**：用于 JSON 逻辑备份和社交预览图。
- **Workers AI（绑定名 `AI`，可选）**：自动根据目标网页生成短链 slug 和 OpenGraph 信息。

如果你不想依赖 Cloudflare，只想在自己的 VPS 上用 Docker 跑，可以直接用作者同源维护的兄弟版本 [Slite](https://github.com/miantiao-me/Slite)（Node.js 24+ / Docker）。

## 部署前准备

1. **一个托管在 Cloudflare 上的短域名**：注册商不限（Cloudflare Registrar、NameSilo、Porkbun 等都可以），买好后把 NameServer 改到 Cloudflare 托管即可。注意对比首年价和续费价，避免首年便宜但续费暴涨的后缀。
2. **GitHub 账号与 Cloudflare 账号**：前往 [miantiao-me/Sink](https://github.com/miantiao-me/Sink) 点击 **Fork** 到自己的 GitHub 仓库。

## 步骤一：在 Cloudflare 创建所需资源

登录 [Cloudflare 控制台](https://dash.cloudflare.com/)，提前创建两个必填资源并记下它们的 ID：

1. **创建 D1 数据库**：进入 `Storage & Databases → D1 SQL Database`，新建一个名为 `sink` 的数据库，复制它的 **Database ID**。
2. **创建 KV 命名空间**：进入 `Storage & Databases → Workers KV`，新建一个命名空间（例如 `sink`），复制它的 **Namespace ID**。
3. **按需开启 Analytics Engine**：如果想要访问统计，先在 Cloudflare 控制台开启 Workers Analytics Engine（数据集名默认 `sink`），并创建一个具备 `Account → Account Analytics → Read` 权限的 [Cloudflare API Token](https://developers.cloudflare.com/fundamentals/api/get-started/create-token)。

## 步骤二：用 Cloudflare Workers 连接 Git 仓库

在 Cloudflare 控制台进入 `Compute (Workers) → Workers & Pages`，点击 **Create → Import a repository**，授权并选中你 Fork 的 Sink 仓库，按下面填写构建参数：

- **Production branch**：`master`
- **Build command**：`pnpm build`
- **Deploy command**：`pnpm deploy:worker`

### 关键一步：区分「构建变量」与「运行时变量」

这是新版 Sink 部署最容易填错的地方——**两类变量在不同的设置页**，填错位置会直接构建失败：

**1. 构建变量（填在 `Settings → Build → Variables and secrets`）**

`pnpm deploy:worker` 会在构建期读取这些变量，自动生成不入库的 `wrangler.deploy.jsonc` 并执行 D1 表结构迁移（不要把生产 ID 直接写进仓库的 `wrangler.jsonc`）：

| 变量名 | 必填 | 值说明 |
| --- | --- | --- |
| `DEPLOY_D1_DATABASE_ID` | 是 | 第 1 步复制的 D1 Database ID |
| `DEPLOY_KV_NAMESPACE_ID` | 是 | 第 1 步复制的 KV Namespace ID |
| `DEPLOY_D1_DATABASE_NAME` | 否 | 默认 `sink`，如果你起了别的名字就填实际名称 |
| `DEPLOY_ANALYTICS_DATASET` | 否 | 默认 `sink` |
| `DEPLOY_R2_BUCKET_NAME` | 否 | 启用 R2 备份/社交图时填写桶名，不用则留空 |

**2. 运行时变量（填在 `Settings → Variables and Secrets`）**

| 变量名 | 类型 | 作用 |
| --- | --- | --- |
| `NUXT_SITE_TOKEN` | Secret（加密） | 后台登录密码与 API / MCP 鉴权 Token（至少 8 位，不含空格，部署后保持稳定） |
| `NUXT_CF_ACCOUNT_ID` | Text | Cloudflare 账户 ID（用于读取 Analytics 统计） |
| `NUXT_CF_API_TOKEN` | Secret（加密） | 具备 `Account Analytics Read` 权限的 API Token |

## 步骤三：部署、绑定域名与首次初始化

1. 变量保存后，从 `master` 分支触发一次构建并等待部署完成。
2. 在 Worker 的 `Settings → Domains & Routes` 里点击 **Add → Custom Domain**，填入你托管在 Cloudflare 的短链域名（例如 `s.example.com` 或根域名），Cloudflare 会自动签发证书并配置路由。
3. 浏览器打开 `https://你的域名/dashboard`，输入刚才设置的 `NUXT_SITE_TOKEN` 登录。
4. **重要**：首次登录后台后，先点进一次 **Dashboard → Links** 页面完成一次性存储初始化，然后再创建第一条短链；否则在初始化完成前创建短链可能会遇到 `HTTP 423 (storage not ready)`。

## 进阶玩法：内置 MCP 与 AI 工具接入

新版 Sink 还内置了 MCP（Model Context Protocol）端点 `POST /api/mcp`，直接用你的 `NUXT_SITE_TOKEN` 作为 Bearer Token，就能让 Claude Code、Codex 等 AI 客户端帮你建短链、查点击数据：

```bash
claude mcp add --transport http sink https://你的域名/api/mcp \
  --header "Authorization: Bearer 你的NUXT_SITE_TOKEN"
```

## Sink 还是 WR.DO，怎么选？

- **只需要纯短链 + 统计 + 零服务器维护**：Sink 是目前 Cloudflare 生态里体验非常顺手的选择。
- **想一个域名同时搞定短链 + 临时邮箱 + 子域名托管 + 云存储**：可以看看我开源的 [WR.DO](/blog/wrdo-overview)，部署教程见 [手把手部署 WR.DO 教程](/blog/wr-do-step-by-step-deploy)。
- **只想要纯 Cloudflare 临时邮箱**：可以看 [Vmail 临时邮箱部署教程](/blog/deploy-vmail)。

## 参考资料

- [Sink GitHub 仓库](https://github.com/miantiao-me/Sink)
- [Sink Cloudflare Workers 官方部署文档](https://docs.sink.cool/deployment/workers)
