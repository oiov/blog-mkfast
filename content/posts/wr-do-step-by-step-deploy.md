---
{
  "title": "手把手部署 WR.DO 教程：Vercel 与 Docker 自托管完整指南（v1.1.8）",
  "slug": "wr-do-step-by-step-deploy",
  "description": "用 Vercel 或 Docker Compose 自托管 WR.DO v1.1.8：从 PostgreSQL 初始化、管理员引导、OAuth 登录到 Cloudflare Email Worker 与 R2 域名配置一次跑通。",
  "publishedAt": "2025-04-25T02:03:35.703Z",
  "updatedAt": "2026-12-07T03:15:00.000Z",
  "categories": [
    "建站",
    "cloudflare"
  ],
  "cover": "/media/24bc5398ddf1009ecddf.webp",
  "sanityId": "bbba4870-f42d-4176-bc8b-1a4ba209a464",
  "faq": [
    {
      "question": "WR.DO 推荐用 Vercel 还是 Docker Compose 部署？",
      "answer": "个人轻量自用、不想维护服务器优先选 Vercel + Neon/Supabase Postgres；如果你希望短链访问量更大且不受 Vercel 免费额度限制，或者要用自有服务器配合内置 GeoLite2 City 地理位置库，优先选 Docker Compose 部署官方镜像 ghcr.io/oiov/wr.do/wrdo:main。"
    },
    {
      "question": "首次部署怎么创建管理员账号？旧的默认密码还能用吗？",
      "answer": "v1.1.8 起不再依赖写死的弱口令管理员。首次部署必须在环境变量里配置 BOOTSTRAP_ADMIN_EMAIL 和至少 16 位、包含 8 种以上字符的 BOOTSTRAP_ADMIN_PASSWORD，初始化完成后记得把密码变量从 .env 中移除并重建容器。"
    },
    {
      "question": "为什么用 Docker 公共镜像修改 NEXT_PUBLIC_* 变量后前端页面没生效？",
      "answer": "Next.js 会在构建阶段把 NEXT_PUBLIC_* 打包进浏览器端代码，预构建的公共镜像无法在容器启动时改写这些客户端值。如果需要自定义站点 URL、名称或前端统计 ID，需要从源码配置变量后自行构建镜像。"
    },
    {
      "question": "配置好域名后访问提示“重定向过多（Too Many Redirects）”怎么办？",
      "answer": "这是 Cloudflare SSL/TLS 加密模式设为 Flexible 导致的常见冲突。进入 Cloudflare 域名控制台的 SSL/TLS → Overview，将加密模式改为 Full 或 Full (strict) 即可恢复。"
    },
    {
      "question": "WR.DO 和 Sink、Vmail 应该怎么选？",
      "answer": "WR.DO 是一站式域名平台（短链 + 域名邮箱 + 子域名分发 + S3/R2 云存储 + 开放 API），需要 PostgreSQL；只要纯 Cloudflare 零服务器短链选 Sink，只要纯 Cloudflare 临时邮箱选 Vmail。"
    }
  ]
}
---

以前这篇直接搬了英文 Quick Start，读起来很别扭，而且 WR.DO 迭代到 `v1.1.8` 后，管理员初始化、Docker 官方镜像、登录方式和环境变量都改了不少。这篇改成完整中文版，按 [oiov/wr.do](https://github.com/oiov/wr.do) 当前实现把 **Vercel** 和 **Docker Compose** 两条部署路线一次讲透。

如果你还不清楚 WR.DO 能干什么，可以先看 [如果你有一个域名，可以拿来做什么](/blog/wrdo-overview) 和 [WR.DO 新增云存储模块](/blog/wrdo-cloud-storage)。不想自己折腾运维，也可以直接用运营版 [wr.do](https://wr.do)。

## 部署前准备

不管走哪条路线，先准备好三样东西：

1. **PostgreSQL 数据库**：可以用 Neon / Supabase 这类 Serverless Postgres，也可以在 VPS 里用 Docker 自建 Postgres。
2. **托管在 Cloudflare 上的域名**：用于短链域名、子域名管理以及 Email Routing 收信。
3. **随机加密密钥 `AUTH_SECRET`**：至少 32 字节，直接用命令生成（已有实例不要随意更换，否则所有登录态会失效）：
   ```bash
   openssl rand -base64 32
   ```

## 核心环境变量速查

WR.DO 基于 Next.js + Prisma + NextAuth.js v5。下面先列出最小可运行集合和按需开启的模块变量（完整模板见仓库 [`.env.example`](https://github.com/oiov/wr.do/blob/main/.env.example)）：

| 变量名 | 是否必填 | 说明 |
| --- | --- | --- |
| `DATABASE_URL` | 必填 | Postgres 连接串，格式 `postgres://user:pass@host:5432/dbname` |
| `AUTH_SECRET` | 必填 | NextAuth.js 会话签名密钥，至少 32 字节随机串 |
| `AUTH_URL` | 必填 | 站点完整访问地址，如 `https://wr.example.com`（末尾不加 `/`） |
| `NEXT_PUBLIC_APP_URL` | 必填 | 与 `AUTH_URL` 保持一致的公开站点地址 |
| `BOOTSTRAP_ADMIN_EMAIL` | 首次必填 | 首次初始化管理员的个人邮箱 |
| `BOOTSTRAP_ADMIN_PASSWORD` | 首次必填 | 首次管理员密码：至少 16 位且含 8 种以上不同字符；初始化完成后移除 |
| `GITHUB_ID` / `GITHUB_SECRET` | 可选 | GitHub OAuth 登录凭据 |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | 可选 | Google OAuth 登录凭据 |
| `LinuxDo_CLIENT_ID` / `LinuxDo_CLIENT_SECRET` | 可选 | LinuxDO Connect 登录凭据 |
| `RESEND_API_KEY` / `BREVO_API_KEY` | 可选 | 邮件发送渠道密钥（发件人配置 `EMAIL_FROM`、`EMAIL_FROM_NAME`） |
| `NEXT_PUBLIC_EMAIL_R2_DOMAIN` | 邮箱附件 | Cloudflare R2 存储桶绑定的公开自定义域名，例如 `https://email-attachment.example.com` |
| `SCREENSHOTONE_BASE_URL` | 可选 | 网页截图 API 地址，可自建 `jasonraimondi/url-to-png` |
| `GITHUB_TOKEN` | 可选 | 读取 GitHub 仓库 Star 数 |

> 说明：`v1.1.5` 之后已移除 Resend 邮件验证登录方式，日常直接用邮箱密码或 GitHub / Google / LinuxDO OAuth 登录即可；域名和 Cloudflare 多账号配置现在支持直接在管理员后台动态管理，不再局限于写死单个 Zone 的环境变量。

## 方式一：Vercel 一键部署（最快上手）

适合个人自用或先跑通全流程：

1. Fork [oiov/wr.do](https://github.com/oiov/wr.do) 到自己的 GitHub 账号，或在 Vercel 导入该仓库。
2. 在 Vercel 项目的 `Settings → Environment Variables` 中，填入 `DATABASE_URL`、`AUTH_SECRET`、`AUTH_URL`、`NEXT_PUBLIC_APP_URL`，以及首次初始化所需的 `BOOTSTRAP_ADMIN_EMAIL` 和 `BOOTSTRAP_ADMIN_PASSWORD`。
3. 点击 **Deploy**。构建阶段会自动执行 Prisma 生成与管理员初始化。
4. 部署成功后，在 Vercel 的 `Domains` 里绑定自己的自定义域名，确保与 `AUTH_URL` 一致，然后用初始化的管理员账号登录后台。
5. 登录确认管理员账号可用后，把 `BOOTSTRAP_ADMIN_PASSWORD` 从环境变量里删掉。

## 方式二：Docker Compose 部署（推荐高流量自托管）

官方已经在 GitHub Container Registry 发布了现成镜像 `ghcr.io/oiov/wr.do/wrdo:main`（也可以用 `latest`），镜像构建时已内置 GeoLite2 City 数据库，用来补齐短链访客地理位置信息，不需要自己申请 MaxMind 账号。

### 1. 准备目录和配置文件

```bash
mkdir -p ~/wrdo && cd ~/wrdo
curl -fsSLO https://raw.githubusercontent.com/oiov/wr.do/main/docker-compose.yml
curl -fsSL https://raw.githubusercontent.com/oiov/wr.do/main/.env.example -o .env
```

编辑 `.env`，填好 `DATABASE_URL`、`AUTH_SECRET`、`AUTH_URL`、`NEXT_PUBLIC_APP_URL` 以及首次管理员的 `BOOTSTRAP_ADMIN_EMAIL` / `BOOTSTRAP_ADMIN_PASSWORD`。

### 2. 拉取镜像并启动

```bash
docker compose pull
docker compose up -d
docker compose logs -f app
```

服务默认监听 `3000` 端口。修改 `.env` 里的服务端变量后，执行 `docker compose up -d --force-recreate` 让新配置生效；确认首次管理员登录正常后，移除 `.env` 中的 `BOOTSTRAP_ADMIN_PASSWORD` 并重建容器。

### 3. 关于 `NEXT_PUBLIC_*` 客户端变量的注意项

因为 Next.js 会在构建时把 `NEXT_PUBLIC_*` 内联进前端产物，直接拉取公共镜像无法在运行时覆盖 `NEXT_PUBLIC_APP_NAME` 或 `NEXT_PUBLIC_APP_URL` 等前端值。如果你需要深度定制前端站点名称和公开地址，可以克隆源码、写好 `.env` 后本地或服务器执行 `docker build` / `pnpm build`。

## 配置 Cloudflare Email Worker 与 R2 附件域名

如果启用了临时邮箱功能，还需要两步 Cloudflare 配置：

1. **部署并绑定 Email Worker**：按 [WR.DO Email Worker 文档](https://likedo.vercel.app/docs/developer/cloudflare-email-worker) 部署转发 Worker，并在 Cloudflare 对应域名的 `Email → Email Routing → Routing rules` 里将 Catch-all 规则指向该 Worker。
2. **给 R2 附件桶绑定公开域名**：在 Cloudflare `R2 → Bucket → Settings → Custom Domains` 里给附件存储桶绑定一个自定义域名（例如 `email-attachment.example.com`），再填到 `NEXT_PUBLIC_EMAIL_R2_DOMAIN`。

另外别忘了在 Cloudflare 的 `SSL/TLS → Overview` 里把加密模式设为 `Full` 或 `Full (strict)`，防止反向代理或 Worker 出现循环重定向。

## 本地开发与数据库初始化

想二次开发或者自行构建镜像，可以在本地跑起完整环境：

```bash
git clone https://github.com/oiov/wr.do
cd wr.do
pnpm install
cp .env.example .env
# 填写 DATABASE_URL、AUTH_SECRET、BOOTSTRAP_ADMIN_* 后初始化
pnpm postinstall
pnpm db:push
pnpm bootstrap-admin
pnpm dev
```

浏览器打开 `http://localhost:3000` 即可进入。

## 和 Vmail、Sink 的横向对比

不少朋友在自托管前会纠结这三个项目怎么选，简单放一张对照表：

| 项目 | 核心定位 | 运行依赖 | 适合人群 |
| --- | --- | --- | --- |
| **WR.DO** | 短链 + 邮箱 + 子域名 + S3/R2 存储 + API | Next.js + PostgreSQL + Cloudflare | 想用一个域名盘活全套服务、需要多用户与管理后台 |
| **[Vmail](/blog/deploy-vmail)** | 专注临时邮箱收发与开放 API | 纯 Cloudflare Workers + D1 | 只要临时邮箱、不想维护外部数据库或 VPS |
| **[Sink](/blog/sink-deploy)** | 专注短链与访问统计 | 纯 Cloudflare Workers + D1 + KV | 只要轻量短链、追求纯 Cloudflare 零服务器方案 |

## 相关资源

- GitHub 仓库：[oiov/wr.do](https://github.com/oiov/wr.do)
- 官方开发者文档：[WR.DO Developer Docs](https://likedo.vercel.app/docs/developer)
- 上线后加一层防护：参考 [如何用 Cloudflare WAF 防止 DDOS](/blog/cf-waf-ddos)
