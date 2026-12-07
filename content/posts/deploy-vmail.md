---
{
  "title": "Vmail 临时邮箱部署教程（v3.2 Cloudflare Workers + D1 完整指南）",
  "slug": "deploy-vmail",
  "description": "使用纯 Cloudflare Workers、D1 数据库与 Email Routing 零服务器部署 Vmail v3.2 临时邮箱，含 GitHub Actions 自动部署、OAuth/发件配置、RESTful API 与升级排查。",
  "publishedAt": "2024-06-12T07:54:00.000Z",
  "updatedAt": "2026-12-07T03:10:00.000Z",
  "categories": [
    "cloudflare",
    "建站"
  ],
  "cover": "/media/8b6f39dcaf041ab355b3.png",
  "sanityId": "35a35b28-14ef-4992-9946-b5a1250c93e8",
  "faq": [
    {
      "question": "Vmail 现在还需要 Turso 数据库、Vercel 或 Cloudflare Pages 吗？",
      "answer": "不需要。Vmail v3.2 已经完全重构为纯 Cloudflare Workers + Cloudflare D1 + SQLite Durable Objects 单体方案，前端静态资源（Vite + React）也由同一个 Worker 提供，不再依赖 Turso、Remix、Vercel 或 Cloudflare Pages。"
    },
    {
      "question": "只想要匿名创建和接收临时邮箱，必须配置 GitHub 和 Google OAuth 吗？",
      "answer": "不需要。匿名创建邮箱和接收邮件只需要 D1_DATABASE_NAME、D1_DATABASE_ID、EMAIL_DOMAIN 和 MAILBOX_TOKEN_SECRET 四个核心变量。只有需要用户登录、创建 API Key、网页发件或管理员后台时，才必须补齐 OAuth 和签名密钥。"
    },
    {
      "question": "为什么部署完给临时邮箱发信收不到，或者任意随机地址无法直接入库？",
      "answer": "先确认 Cloudflare Email Routing 的 Catch-all 规则已指向当前 Worker 且 DNS 记录生效。另外 v3.2 起入站邮件只会写入“已激活且未过期”的邮箱（最长 24 小时），直接向未创建的任意地址发信不再自动入库。"
    },
    {
      "question": "如何设置 Vmail 的首个管理员账号？",
      "answer": "Vmail 不会自动把第一个注册用户设为管理员。你需要把自己的 GitHub 或 Google 已验证邮箱填入 ADMIN_EMAILS（多个邮箱用英文逗号分隔），重新部署后使用该账号登录，即可访问 /dashboard/admin。"
    },
    {
      "question": "从旧版 Vmail 升级时需要注意什么？",
      "answer": "旧版前端 COOKIES_SECRET 已废弃，升级时必须保留原有的 D1 数据库和 MAILBOX_TOKEN_SECRET，不要随意轮换密钥。运行 pnpm deploy 会自动按顺序执行新的 D1 迁移脚本，建议升级前先做好 D1 导出或 Time Travel 恢复点。"
    }
  ]
}
---

Vmail 是我维护的开源临时邮箱项目（线上演示：[vmail.dev](https://vmail.dev)，源码：[oiov/vmail](https://github.com/oiov/vmail)）。在最新的 `v3.2` 系列（当前 `v3.2.3`）里，整个架构已经彻底告别了早期的 Turso + Remix + Vercel 拼装方案，改为**纯 Cloudflare Workers + Cloudflare D1 + SQLite Durable Objects**，前后端和邮件接收全部在一个 Worker 里跑完，不需要买服务器，也不再需要维护外部数据库。

如果你之前按老教程部署过，这篇已经按当前仓库的真实代码和配置全部重写了一遍。

## 新版架构与核心能力

- **纯 Cloudflare 架构**：Email Worker 收信，Cloudflare D1 存邮件和用户数据，SQLite Durable Objects 做限流与额度控制，Vite + React 前端作为 Worker 静态资源同域输出。
- **匿名收件 + 登录进阶**：打开网页即可匿名生成临时邮箱并收信；登录（GitHub / Google OAuth）后可管理专属邮箱（支持过期后自助重新启用 24 小时）、创建 RESTful API Key 和网页发件。
- **多域名与多发件渠道**：支持同时挂载多个邮箱域名后缀；发件支持 Resend、MailChannels 或 Cloudflare 原生发件。
- **管理控制台与额度防刷**：内置 `/dashboard/admin` 概览、用户管理、发件记录和调用日志，默认带分钟/日额度保护，减少被恶意脚本刷爆 D1 的风险。

## 准备工作

1. 一个 Cloudflare 账号，以及至少一个已托管到 Cloudflare DNS 的域名（站点域名与邮箱域名可以相同，也可以分开）。
2. 确认你的 Cloudflare 账户计划支持 Workers、D1 与 SQLite Durable Objects。
3. 如果走本地手动部署，需要本地安装 Node.js `>= 22` 和 `pnpm`。如果直接用 GitHub Actions 自动部署，本地甚至不用装环境。

## 方式一：本地手动部署（推荐开发者）

### 1. 克隆仓库并准备 `.env`

```bash
git clone https://github.com/oiov/vmail
cd vmail
pnpm install --frozen-lockfile
cp .env.example .env
```

### 2. 创建 Cloudflare D1 数据库

在 Cloudflare 控制台的 `Storage & Databases → D1 SQL Database` 里创建一个新数据库（例如命名为 `vmail`），记下它的**数据库名称**和 **Database ID**。

接着在本地生成至少 32 位随机密钥用于邮箱凭证签名（如果同时开启登录和 API，另外两个密钥也各自独立生成，不要复用同一个值）：

```bash
openssl rand -base64 48
```

把核心配置填进 `.env`（部署鉴权可以填 `CLOUDFLARE_API_TOKEN` 和 `CLOUDFLARE_ACCOUNT_ID`，也可以先运行 `pnpm exec wrangler login`）：

```bash
D1_DATABASE_NAME=vmail
D1_DATABASE_ID=替换为你的D1数据库ID
EMAIL_DOMAIN=mail.example.com
MAILBOX_TOKEN_SECRET=替换为至少32字符的随机密钥
```

### 3. 校验配置并一键部署

```bash
pnpm setup:check
pnpm deploy
```

`pnpm setup:check` 会在部署前校验必填变量、密钥强度和依赖组合（比如 Turnstile 不能只配一半）。校验通过后，`pnpm deploy` 会自动完成：

- 生成被 Git 忽略的 `wrangler.deploy.toml`（不污染源码里的占位 `wrangler.toml`）；
- 运行测试、类型检查和前端构建；
- 自动执行 D1 全部未运行的迁移脚本；
- 上传密钥并部署 Worker、静态资源和 Durable Objects。

## 方式二：GitHub Actions 自动部署

不想在本地配 Node 和 Wrangler，可以直接 Fork [oiov/vmail](https://github.com/oiov/vmail)，在仓库的 `Settings → Secrets and variables → Actions` 配置好 Secrets 后，推送到 `main` 或在 Actions 页面手动触发 `Deploy to Cloudflare` 即可。

核心必填的 Repository Secrets 包括：

- `CF_API_TOKEN` / `CF_ACCOUNT_ID`（Token 需要 Workers 部署与 D1 迁移权限）
- `D1_DATABASE_NAME` / `D1_DATABASE_ID`
- `EMAIL_DOMAIN`、`MAILBOX_TOKEN_SECRET`

注意两个容易写错的映射细节（完整对照表见仓库内的 [GitHub Actions 部署文档](https://github.com/oiov/vmail/blob/main/docs/github-action-tutorial.md)）：

- GitHub 不允许自定义 Secret 以 `GITHUB_` 开头，所以 GitHub OAuth 凭据在 Secrets 里要写成 `GH_OAUTH_CLIENT_ID` 和 `GH_OAUTH_CLIENT_SECRET`，工作流会自动映射给 Worker。
- 发件日额度 `SEND_USER_DAILY_LIMIT`（默认 10）和 `SEND_GLOBAL_DAILY_LIMIT`（默认 100）放在 **Variables** 标签下，不在 Secrets 里。

## 配置自定义域名与 Email Routing

部署完 Worker 后，还差最后两步才算真正能收信：

1. **绑定站点域名**：在 Cloudflare Workers 项目里添加自定义域名（比如 `https://mail.example.com`），如果启用了登录，域名必须与 `BETTER_AUTH_URL` 完全一致。
2. **开启 Email Routing Catch-all**：进入你邮箱域名的 `Email → Email Routing`，按向导自动添加 MX/TXT 记录，然后在 `Routing rules` 里把 **Catch-all address** 的动作改为 **Send to a Worker**，选择刚刚部署好的 Vmail Worker。

## 进阶配置：OAuth 登录、发件与开放 API

如果你只是自用匿名收验证码，上面四项必填变量已经够用。需要账号体系、API Key 或发件时，再补齐下面的变量：

| 类别 | 关键变量 | 说明 |
| --- | --- | --- |
| 登录与管理员 | `BETTER_AUTH_URL`、`BETTER_AUTH_SECRET`、`API_KEY_SECRET`、`ADMIN_EMAILS` | 两个签名密钥各至少 32 字符；`ADMIN_EMAILS` 填你自己的已验证邮箱 |
| OAuth 凭据 | `GITHUB_CLIENT_ID`/`SECRET`、`GOOGLE_CLIENT_ID`/`SECRET` | 两个 Provider 需同时配齐；回调为 `https://你的域名/api/auth/callback/github` 与 `/google` |
| 开放 API | `ENABLE_OPENAPI=true` | 默认 `false`，配齐 OAuth 后再开启；公开文档在 `/api-docs` |
| 网页发件 | `SEND_CHANNEL`、`SENDER_EMAIL`、`RESEND_API_KEY`（或 `MAILCHANNELS_API_KEY`） | 支持 `resend` / `mailchannels` / `cloudflare`；仅登录且未封禁用户可发件 |
| 人机验证 | `TURNSTILE_KEY`、`TURNSTILE_SECRET` | 可选，必须成对配置或同时留空 |

开启 `ENABLE_OPENAPI=true` 并登录后，可以在 `/dashboard/keys` 创建 API Key（每账号最多 3 个有效 Key，90 天有效期），直接通过 RESTful 接口集成到自动化测试脚本里：

```bash
# 创建临时邮箱
curl -X POST https://你的域名/api/v1/mailboxes \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json"

# 查询收件箱（游标分页）
curl https://你的域名/api/v1/mailboxes/<mailbox-id>/messages \
  -H "X-API-Key: your-api-key"
```

## 本地开发调试

本地运行使用独立的 `.dev.vars`，不要和部署用的 `.env` 混用。Wrangler 会自动在本地模拟 D1 和 Durable Objects，不需要先连线上数据库：

```bash
cp .dev.vars.example .dev.vars
# 在 .dev.vars 填入本地测试用签名密钥
pnpm exec wrangler d1 migrations apply DB --local
pnpm dev
```

启动后访问 `http://localhost:8787`。如果修改前端页面需要热更新，另开一个终端执行 `pnpm frontend:dev`。

## Vmail 还是 WR.DO，怎么选？

- **只想专心做一个轻量、免运维的临时邮箱**：选 Vmail，完全跑在 Cloudflare Workers + D1 上，没有外部 Postgres 数据库负担。关于 Cloudflare 免费额度和计费边界，可以看 [Cloudflare Workers 免费额度，拿来放个自己的小工具](/blog/cloudflare-workers-free-tool)。
- **想把一个闲置域名同时拿来做短链、永久多邮箱、子域名分发和云存储**：直接上 [WR.DO](/blog/wrdo-overview)，具体部署步骤见 [手把手部署 wr.do 教程](/blog/wr-do-step-by-step-deploy)。
- 如果你上线后发现统计数据异常，也可以看看我之前排查 Vmail 套壳流量的记录：[Vmail 这统计数据似乎不对劲](/blog/vmail-analytical-problem)。

## 交流与反馈

- 项目仓库与 Issue：[oiov/vmail](https://github.com/oiov/vmail)
- 线上演示与公开接口文档：[vmail.dev](https://vmail.dev) / [API Docs](https://vmail.dev/api-docs)
- Discord 交流群：[加入 Discord](https://discord.gg/d68kWCBDEs)（微信 `yesmore_cc`，备注职业拉群）
