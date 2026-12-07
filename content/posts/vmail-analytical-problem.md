---
{
  "title": "Vmail 这统计数据似乎不对劲",
  "slug": "vmail-analytical-problem",
  "description": "记录 Vmail.dev 自建 Umami 统计中 90% 流量来自安卓 WebView、周末暴涨且跳出率高达 76% 的疑似套壳异常流量排查。",
  "publishedAt": "2025-03-08T15:11:30.501Z",
  "updatedAt": "2026-12-07T02:20:00.000Z",
  "categories": [
    "建站"
  ],
  "cover": "/media/d48a458cb9f882f6d20d.jpg",
  "sanityId": "c3972238-b52e-4d56-a462-ec756e08fb5e"
}
---

这是站长自建的 umami 访客统计：
![](/media/52e492ded6dc4385b758.jpg)

![](/media/547e2524ce327fdbb702.jpg)

可以看到这么多访问量，居然有 90% 来源都是 **webview**，并且是安卓设备，不难怀疑 vmail.dev 源站可能被人拿去套壳到 App 里面了，并且每周六 uv 几乎要翻两到三倍。

站长认为这些用户并不属于网站的目标用户，因为跳出率居然高达 76%。

该如何来解决或者溯源到底是哪里来的流量呢？🤔

> 相关记录：[Vmail 临时邮箱部署教程](/blog/deploy-vmail) · [用 Vercel 和 Supabase 免费部署 Umami v3 网站统计](/blog/deploy-umami-with-vercel-and-supabase)
