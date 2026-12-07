---
{
  "title": "用 Vercel 和 Supabase 免费部署 Umami v3 网站统计（含 6543/5432 报错修复）",
  "slug": "deploy-umami-with-vercel-and-supabase",
  "description": "按 Umami v3.5.x 最新规范用 Vercel + Supabase 零成本部署隐私友好网站统计，讲清 APP_SECRET、6543 与 5432 双连接串防构建失败以及同域反代技巧。",
  "publishedAt": "2024-07-20T02:33:27.950Z",
  "updatedAt": "2026-12-07T03:30:00.000Z",
  "categories": [
    "建站"
  ],
  "cover": "/media/dda28004d846e1661639.png",
  "sanityId": "dbe1224b-2cb3-4918-b999-52234fa4aa4b",
  "faq": [
    {
      "question": "Umami v3 的环境变量还是 HASH_SALT 吗？",
      "answer": "不是。Umami v3（当前 v3.5.1）已经统一使用 APP_SECRET 替代老版本的 HASH_SALT，建议用 openssl rand -hex 32 生成随机字符串填入。"
    },
    {
      "question": "为什么 Vercel 部署 Umami 时总是在构建阶段报错，怎么正确填 Supabase 的 6543 和 5432 端口？",
      "answer": "因为 Prisma 数据库迁移不能走 Supabase 的 Transaction Pooler（6543 端口）。Umami 从 v3.2.0 起原生支持双连接串：DATABASE_URL 填 6543 端口的连接池地址（带 ?pgbouncer=true&connection_limit=1），同时增加 DIRECT_DATABASE_URL 填 5432 端口的直连/Session 地址专门用于迁移，构建就会一次通过。"
    },
    {
      "question": "Umami 的默认管理员账号和密码是什么？",
      "answer": "首次部署自动建表后，默认用户名是 admin，默认密码是 umami。第一次登录后系统会要求修改默认密码，务必立即改掉。"
    },
    {
      "question": "统计脚本被浏览器广告拦截器屏蔽了怎么办？",
      "answer": "可以通过自定义域名托管 Umami，或者在主站的 vercel.json 中用 rewrites 把 /stats/:match* 反向代理到 Umami 域名，再把页面上的 script src 改为同域 /stats/script.js。"
    }
  ]
}
---

用 Vercel 的免费 Hobby 计划搭配 Supabase 的免费 PostgreSQL，可以在几分钟内零成本搭起一套开源、无 Cookie 的网站统计服务 [Umami](https://github.com/umami-software/umami)（当前 `v3.5.1`）。相比早期的 v2 教程，新版有两个关键变化：**环境变量从 `HASH_SALT` 改成了 `APP_SECRET`**，并且从 `v3.2.0` 起支持同时配置 `DATABASE_URL`（6543 连接池）和 `DIRECT_DATABASE_URL`（5432 迁移直连），彻底解决以前在 Vercel 上构建报错的老问题。

> 我自己的线上公开看板示例：[vmail.dev 统计](https://umami.oiov.dev/share/aFjAtnzx79htvHxI/vmail.dev)

## 为什么选 Umami（以及和 GA4 怎么配合）

- **轻量无 Cookie**：追踪脚本很小，不依赖 Cookie，不需要给个人博客加烦人的隐私同意弹窗，默认符合 GDPR 要求。
- **数据完全掌握在自己库里**：所有 PV/UV、来源、设备、自定义事件都落在你自己的 PostgreSQL 数据库，支持公开分享看板。
- **与 GA4 并不冲突**：如果你需要和 Google Search Console 打通做 SEO 落地页分析，保留 GA4 看搜索转化；日常快速瞄一眼实时访客、设备分布和异常流量（例如我之前排查 [Vmail 异常安卓 WebView 流量](/blog/vmail-analytical-problem)），Umami 的看板直观得多。

## 准备工作

- 一个 GitHub 账号（用于 Fork [umami-software/umami](https://github.com/umami-software/umami)）
- 一个 [Vercel](https://vercel.com) 账号（支持 GitHub 登录；Umami v3 需要 Node.js `20.19+`，推荐 `22 LTS`）
- 一个 [Supabase](https://supabase.com/) 账号（提供 PostgreSQL `12.14+`）

## 步骤一：在 Supabase 创建数据库并拿到双连接串

1. 登录 Supabase，点击 **New Project** 创建项目；Region 推荐选 **Tokyo（日本）** 或 **Singapore（新加坡）**，并记下数据库密码。
2. 项目就绪后，进入 `Settings → Database`（或顶部 **Connect** 按钮），在 **Connection Pooling** 区域拿到连接串，按 [Umami 官方 Supabase 指南](https://umami.is/docs/guides/running-on-supabase) 准备两条 URL：

```bash
# 1. 应用运行时使用（Transaction Pooler，端口 6543）
DATABASE_URL=postgresql://[db-user].[project-ref]:[db-password]@aws-0-[aws-region].pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1

# 2. 构建与数据库迁移使用（Session / 直连，端口 5432）
DIRECT_DATABASE_URL=postgresql://[db-user].[project-ref]:[db-password]@aws-0-[aws-region].pooler.supabase.com:5432/postgres
```

![Supabase 数据库连接串位置示意](/media/87a5598bd87bb7d624d5.png)

## 步骤二：在 Vercel 导入项目并配置环境变量

1. 先把 [umami-software/umami](https://github.com/umami-software/umami) Fork 到自己的 GitHub 仓库。
2. 登录 Vercel → 点击 **Add New Project** → 导入刚才 Fork 的仓库。
3. 在 **Environment Variables** 中添加以下三个变量（`APP_SECRET` 可在终端执行 `openssl rand -hex 32` 生成）：

| 变量名 | 说明 |
| --- | --- |
| `DATABASE_URL` | 端口 `6543` 的 Supabase 连接池 URI（供运行时高并发复用） |
| `DIRECT_DATABASE_URL` | 端口 `5432` 的直连 URI（供 Vercel 构建时执行 Prisma 建表迁移） |
| `APP_SECRET` | 32 字节随机密钥（替代老版本的 `HASH_SALT`） |

![Vercel 环境变量配置界面](/media/52e9372fa2b030489146.png)

点击 **Deploy**，Vercel 构建时会自动在 Supabase 里建好所需数据表。部署完成后访问生成的地址，用默认账号 **`admin`**、密码 **`umami`** 登录，**第一时间修改默认密码**。

> 提示：如果只填了 6543 的 `DATABASE_URL` 而漏掉 `DIRECT_DATABASE_URL`，Vercel 构建阶段会在 `prisma migrate` 处直接报错失败；补上 `DIRECT_DATABASE_URL`（5432 端口）重新部署即可解决。

## 步骤三：接入自己的网站与同域反代

在 Umami 后台点击 `Websites → Add website` 添加你的站点域名，把生成的一行 `<script>` 标签放进网站 `<head>` 里即可开始采集：

```html
<script
  defer
  src="https://你的umami域名/script.js"
  data-website-id="你的-website-id"
></script>
```

如果希望绕开常见广告拦截器，还可以给主站配一条同域反代规则（比如把 `/stats/*` 转发到你的 Umami 地址，然后把 `src` 改成 `/stats/script.js`），具体 `vercel.json` 的 `rewrites` 写法可以直接照抄 [使用 Vercel 反代并加速你的站点](/blog/vercel-proxy)。

## 注意事项与延伸阅读

- **Supabase 免费版休眠提醒**：Supabase 免费项目连续 7 天无数据库活动会被自动暂停；如果你接入了有日常访问的博客，数据写入会自然保持活跃，完全没流量的测试库则要留意定期唤醒。
- **官方部署文档**：[Running on Vercel](https://umami.is/docs/guides/running-on-vercel) / [Running on Supabase](https://umami.is/docs/guides/running-on-supabase)。
