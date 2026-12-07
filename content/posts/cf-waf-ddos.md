---
{
  "title": "如何用 Cloudflare WAF 防止 DDOS",
  "slug": "cf-waf-ddos",
  "description": "手把手配置 Cloudflare 代理、SSL 严格模式、WAF 自定义规则（放行源站与 SEO 爬虫、质询恶意流量）和速率限制规则，防御常见 L4/L7 DDoS 与 CC 攻击。",
  "publishedAt": "2024-06-11T11:54:00.000Z",
  "updatedAt": "2026-12-07T02:15:00.000Z",
  "categories": [
    "cloudflare",
    "建站"
  ],
  "cover": "/media/0d2d399f216dcb93210f.jpg",
  "sanityId": "cde92bc9-3d42-45f1-bb9d-ec98c1caf8df"
}
---

## CF WAF 防御

### 1. DNS 开启小黄云代理，防止源站 IP 泄露

在 Cloudflare DNS 记录中为指向源站的 A/AAAA/CNAME 记录开启 `Proxied`（小黄云代理），避免真实服务器 IP 直接暴露。

### 2. 将 SSL/TLS 加密模式设为“完全（严格）”

进入 `SSL/TLS -> Overview`，将加密模式调整为 `Full (strict)`，确保 Cloudflare 边缘节点到源站之间全程加密验证。

### 3. 设置防火墙 (WAF)

> 入口：安全性 – WAF

#### 3.1 自定义规则

建议设置3个规则，自己、SEO爬虫 和 恶意流量。

##### 3.1.1 放行自己原站IP

- 规则名称 : 自己
- 编辑表达式，填写正则表达式。替换IP，没有ipv6可去除

> (ip.src eq 172.123.5.81) or (ip.src eq 2a03:94e1:2465:e6f::f190)

- 执行操作选择 `Skip`（跳过后续自定义 WAF 规则、速率限制与托管质询）。

##### 3.1.2 放行SEO爬虫

- 规则名称 : SEO爬虫
- 编辑表达式

```shell
(cf.client.bot) or (http.user_agent contains "duckduckgo") or (http.user_agent contains "facebookexternalhit") or (http.user_agent contains "Feedfetcher-Google") or (http.user_agent contains "LinkedInBot") or (http.user_agent contains "Mediapartners-Google") or (http.user_agent contains "msnbot") or (http.user_agent contains "Slackbot") or (http.user_agent contains "TwitterBot") or (http.user_agent contains "ia_archive") or (http.user_agent contains "yahoo")
```

- 执行操作同样选择 `Skip`，确保 Googlebot 等正规搜索引擎爬虫不被质询拦截。

##### 3.1.3 质询恶意流量

- 规则名称 : 恶意流量
- 编辑表达式

```shell
(cf.threat_score ge 5 and not cf.client.bot) or (not http.request.version in {"HTTP/2" "HTTP/3"}) or (not ip.geoip.country in {"HK" "JP" "SG" "GB" "US" "CN"}) or (ip.src in {2000::/3}) or (cf.client.bot)
```

- 执行操作选择 `Managed Challenge`（托管质询）。

这里说明三个地方：

- HTTP版本：低版本HTTP协议防止部分脚本攻击，放行HTTP/2和HPPT/3
- 国家/地区：放行主要客户群体所在地国家
- 阻止大部分V6地址2000::/3（仅在确认站点目标用户无需公网 IPv6 访问时再开启，否则建议移除该条件以免误伤移动网络访客）

#### 3.2 速率限制规则

- 规则名称：恶意流量
- 匹配路径设为整站（例如 `URI Path` 包含 `/`），按站点正常 QPS 设置 10 秒窗口内的请求数阈值与拦截动作（`Block` 或 `Managed Challenge`）。

### 重点

- 跟着操做到这里，你基本已经知道 CF WAF 防御的思路。要多关注和分析网站异常流量，根据流量特性，添加或调整规则。
- 当免费CF用户不满足需求时，可升级为pro用户，获取更多精细化控制和付费盾。
- 从Linux.do站的防御经验来看，OVH高防服务器表现很好。
- 进阶操作： [fail2ban](https://github.com/fail2ban/fail2ban) 对接 cloudflare 防御
- CF防火墙文档：[Custom rules](https://developers.cloudflare.com/waf/custom-rules/) · Cloudflare Web Application Firewall (WAF) docs 1

### 名词解释

- CF质询拦截模式，俗称CF的5秒盾
- L4攻击 和 L7攻击

先从计算机网络体系说起，以 OSI 七层模型为例：第 4 层为传输层（TCP/UDP），第 7 层为应用层（HTTP/HTTPS）。

**L4攻击：**

从上图可以看出L4是运输层，该层有两种传输协议TCP 和 UDP，依赖于IP来完成寻址。
L4层攻击往往是服务器IP攻击，过大UDP或TCP流量包导致服务器直接卡死、宕机、或IP被机房“黑洞”。
藏匿原站IP，是有必要。

**L7攻击：**

从图片可以看到7层是应用层，面向用户的。网站域名访问就是应用层。
L7攻击以网站域名为目标的攻击模式，利用脚本或肉鸡，对目标站点进行大批量超常规的高并发请求。

- DDOS与DOS：[什么是分布式拒绝服务 (DDoS) 攻击？](https://www.cloudflare-cn.com/learning/ddos/what-is-a-ddos-attack/)
- CC攻击是DDOS攻击的一种，应该算是一个应用层的DDOS
