---
{
  "title": "如果你有一个域名，可以拿来做什么",
  "slug": "wrdo-overview",
  "description": "wrdo是一个集成了短链生成器、临时邮箱、三级域名托管以及开放API的网站应用",
  "publishedAt": "2025-04-03T04:01:13.263Z",
  "updatedAt": "2025-05-09T06:42:06Z",
  "categories": [
    "建站",
    "cloudflare"
  ],
  "cover": "/media/506ca07284447aefd231.webp",
  "sanityId": "a1245083-db41-49d6-abda-29edfd3107aa"
}
---

我的回答是：

* 临时邮箱
* 短链生成器
* 多租户子域名托管
* 爬虫API

小孩子才做选择，大人我都要！

https://wr.do 集成了上述所有功能，只需一个域名，轻松部署在 vercel 或服务器上，闲置域名终于不再吃灰了～

wr.do 上个月经历了百万级短链访客记录，单一链接超10w条访客统计日志莫得问题（但是薅秃了三个vercel账号，这个需要注意）。

临时邮箱功能是最近新上的，原理与 vmail.dev 相同，都是基于cf worker转发，不同的是wrdo可以创建n个邮箱地址，且永久有效；同时支持发送邮件，这个目前是有限制的，因为对接的是第三方api。

目前，网站所有功能全部免费，没有收费渠道，如果你觉得数量少了（默认可创建1000个短链，1000个邮箱），可以私信给我邮箱给你加额度。

最后家人们，开源且star🫡

https://github.com/oiov/wr.do

想自己部署一套可以看 [手把手部署 WR.DO 教程](/blog/wr-do-step-by-step-deploy)，如果只需要轻量临时邮箱或纯短链也可以对比 [Vmail 部署教程](/blog/deploy-vmail) 与 [Sink 短链部署教程](/blog/sink-deploy)。
