---
{
  "title": "使用 Vercel 反代并加速你的站点：rewrites 配置、自定义域名与排错",
  "slug": "vercel-proxy",
  "description": "用 Vercel 的 vercel.json rewrites 给自有服务器或 API 套免费反代与 HTTPS，讲清自定义域名解析加速原理、第三方 CNAME 风险以及 WebSocket/超时边界。",
  "publishedAt": "2024-06-20T07:33:00.000Z",
  "updatedAt": "2026-12-07T03:20:00.000Z",
  "categories": [
    "建站"
  ],
  "cover": "/media/7f0262834ec26c19cc8f.png",
  "sanityId": "93f74674-5961-4854-9017-6487fce090cc",
  "faq": [
    {
      "question": "Vercel 反代支持 WebSocket 长连接或 SSE 流式大模型对话吗？",
      "answer": "Vercel 的静态 rewrites 反向代理不支持原生长连接 WebSocket 透传，且免费 Hobby 套餐的边缘/函数请求存在超时与带宽限制。如果源站像 Open WebUI 这样强依赖 WebSocket，建议直接在 VPS 用 Nginx 反代或配合 Cloudflare 代理。"
    },
    {
      "question": "vercel.json 里用 rewrites 和旧的 routes 有什么区别？",
      "answer": "Vercel 官方现在推荐用 rewrites 字段代替老旧的 routes（两者不能混用）。rewrites 语义更清晰，也更容易与 headers、redirects 配置同时使用。"
    },
    {
      "question": "把 CNAME 改到第三方加速域名（如 vercel.cdn.yt-blog.top）安全吗？",
      "answer": "第三方 CNAME 只是把你的域名解析指向社区测速筛选出的 Vercel 边缘节点 IP，流量终点仍是 Vercel，但可用性和更新维护完全依赖第三方维护者。如果节点下线、过期或解析异常，你的站点会直接打不开；生产站点更稳的做法是直接使用 Vercel 官方分配的 CNAME/A 记录或改走 Cloudflare Workers。"
    },
    {
      "question": "反代后出现 403、404 或 504 Timeout 怎么排查？",
      "answer": "先直接请求目标源站地址，确认源站本身开启了 HTTPS 且能正常返回 200；如果目标源站校验 Host 头或开启了防盗链/WAF，会被 Vercel 边缘转发触发 403；若返回 504，则通常是源站响应超过 Vercel 网关超时限制。"
    }
  ]
}
---

如果你有一台境外 VPS 跑着小站点或接口，想省掉自己折腾证书、或者套一层 Vercel 的边缘网络转发流量，只需要一个只有几行 JSON 的仓库就能在 Vercel 上搭好反向代理；如果网站本身已经托管在 Vercel，也可以通过绑定自定义域名和合理的缓存头改善国内访问体验。

下面把**现代 `vercel.json` 反代写法**、**域名解析与加速原理**以及**免费额度和踩坑边界**一次写清楚。

## 准备工作与适用前提

- 你有一个可以正常访问的源站地址（建议已启用 HTTPS 域名，避免混合内容或证书报错）。
- 你有一个自定义域名（Vercel 默认分配的 `*.vercel.app` 域名在部分网络环境下无法直连，实际使用几乎必须绑定自己的域名）。
- 如果你的网站本来就部署在 Vercel，只是想优化访问速度，直接跳到下面的「自定义域名与加速方案」部分。

## 用 `vercel.json` 搭一个免费反代

最简单的做法是新建一个空 GitHub 仓库（也可以参考我之前建的模板 [oiov/oichat-proxy](https://github.com/oiov/oichat-proxy)），在根目录只放一个 `vercel.json` 文件。

### 推荐写法：`rewrites`（当前官方标准）

Vercel 现在推荐使用 [`rewrites`](https://vercel.com/docs/projects/project-configuration#rewrites) 来做反向代理，写法很干净，也能和其他 `headers` 规则共存：

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "https://你的源站域名/$1"
    }
  ]
}
```

如果你只想反代某一个子路径（比如把自建的 [Umami 统计脚本](/blog/deploy-umami-with-vercel-and-supabase) 挂到主站 `/stats/` 下面，绕开部分广告拦截器），可以把路径收窄：

```json
{
  "rewrites": [
    {
      "source": "/stats/:match*",
      "destination": "https://你的umami域名/:match*"
    }
  ]
}
```

### 兼容说明：老版本的 `routes`

老模板 `oichat-proxy` 里用的是 `"version": 2` 搭配 `"routes"`（`{"src": "/(.*)", "dest": "https://目标/$1"}`）。老写法目前还能跑，但按照 Vercel 文档，新项目统一用 `rewrites` 就行，注意不要在同一个文件里同时写 `routes` 和 `rewrites`。

写好 `vercel.json` 并推送到 GitHub 后，登录 Vercel 控制台 → **Add New Project** → 导入该仓库 → 点击 **Deploy**，几十秒就能部署完毕。

## 自定义域名与加速方案

部署完进入项目的 `Settings → Domains`，添加你的自定义域名。Vercel 控制台会给出这个项目专属的 DNS 记录（通常是新的项目专属 `*.vercel-dns-*.com` CNAME 或 `A` 记录）。

### 为什么有时绑定了域名还是慢？

Vercel 的默认 Anycast 路由经常把国内请求分配到负载较高或晚高峰绕路的节点。以前社区常见的提速手段是把原来的 `cname.vercel-dns.com` 替换成第三方测速 CNAME（例如 Fgaoxing 维护的 `vercel.cdn.yt-blog.top`，原理类似自选优选节点，基于 [Vercel All IP](https://gist.github.com/ChenYFan/fc2bd4ec1795766f2613b52ba123c0f8) 列表做监控切换）。

### 使用第三方 CNAME 前必须知道的风险

这种做法适合个人测试站折腾，但**放正式站点之前一定要先测一下当前解析结果**（比如用 `dig` 看返回的 IP 是否仍属于 Vercel 边缘节点、是否能正常完成 TLS 握手）：

- 第三方 CNAME 域名一旦维护者停止更新、域名过期或被改指向，你的网站会直接无法访问甚至面临域名劫持风险。
- Vercel 控制台对非官方推荐解析可能会持续提示配置警告，自动证书续签也可能受影响。
- 正式对外服务优先使用 Vercel 面板分配的官方 DNS 记录，再配合合理的 `Cache-Control` / `Vercel-CDN-Cache-Control` 缓存响应头提速。

## Vercel 反代的硬限制与替代方案

用之前先把边界看清楚，免得跑起来之后踩坑：

| 场景 | Vercel 反代是否合适 | 更好的选择 |
| --- | --- | --- |
| 轻量静态站、API 子路径反代（如 Umami 脚本） | 合适 | 直接用 `vercel.json` `rewrites` |
| 大流量下载、图床或媒体分发 | 不合适（Hobby 套餐流量与请求受限，且违背反代滥用条款可能封号） | 用对象存储 R2 / CDN 分发 |
| 强依赖 WebSocket 的实时应用（如 Open WebUI） | 不合适（不支持原生 WebSocket 透传） | VPS Nginx 反代，见 [Open WebUI 部署教程](/blog/deploy-openwebui) |
| 需要自定义请求头、清洗路径或零冷启动代理 | 可替代 | 用 Cloudflare Workers 写几十行代理逻辑，见 [Cloudflare Workers 免费额度指南](/blog/cloudflare-workers-free-tool) |

另外，如果你的源站暴露在公网上，别只靠一层反代做安全，建议把源站域名也接进 Cloudflare 并做好源站防护，配置思路可以参考 [如何用 Cloudflare WAF 防止 DDOS](/blog/cf-waf-ddos)。

## 参考资料

- [Vercel Project Configuration — Rewrites](https://vercel.com/docs/projects/project-configuration#rewrites)
- [Fgaoxing：Vercel 加速节点原理说明](https://www.yt-blog.top/9952/)
