---
{
  "title": "Uptime Kuma 网站监控：状态页搭好，故障和恢复都发通知",
  "slug": "uptime-kuma-status-page",
  "description": "用 Uptime Kuma 给小网站加上监控、状态页和故障通知。附 Docker Compose 配置、故障恢复实测，以及通知绑定、反向代理和状态页刷新时容易踩的坑。",
  "publishedAt": "2026-12-09T02:30:00.000Z",
  "updatedAt": "2026-12-11T01:48:00.000Z",
  "categories": ["建站", "工具分享"],
  "cover": "/article/uptime-kuma-status-page/images/cover.webp",
  "faq": [
    {
      "question": "Uptime Kuma 免费吗，需要买订阅吗？",
      "answer": "Uptime Kuma 以 MIT 许可证开源，自己部署无需购买软件订阅。持续开机的设备、VPS、域名和第三方通知服务分别计算成本；已有设备也会消耗电力和网络。"
    },
    {
      "question": "为什么后台已经恢复，公开状态页还是旧结果？",
      "answer": "监控检查和公开页面刷新是两套间隔。本次使用的 Uptime Kuma 2.5.13 状态页默认每 300 秒自动刷新，公开接口还会缓存结果；后台每 20 秒检查一次，并不代表公开页面也每 20 秒更新。先看页面底部的更新时间和倒计时。"
    },
    {
      "question": "通知测试成功，网站故障时却没收到通知怎么办？",
      "answer": "打开对应监控项的编辑页，确认已启用刚创建的通知并保存。测试按钮只验证通知渠道，不能验证该渠道已绑定到监控项；还要检查故障是否超过重试次数、接收端日志和手机通知权限。"
    },
    {
      "question": "Docker 里的监控为什么连不上宿主机的 localhost 服务？",
      "answer": "容器里的 127.0.0.1 指向容器自身。监控同一 Compose 网络中的服务时使用服务名和内部端口；访问宿主机服务时使用容器可达的宿主机地址，并确认服务监听地址与防火墙允许连接。"
    },
    {
      "question": "Uptime Kuma 可以挂在网站的 /uptime 子目录下吗？",
      "answer": "官方反向代理文档不支持子目录部署。使用独立域名或子域名，把根路径反代到 Uptime Kuma，并透传 WebSocket 的 Upgrade 与 Connection 头。"
    }
  ]
}
---

Uptime Kuma 能给小网站加上 HTTP 监控、公开状态页和故障恢复通知，软件免费，部署后要真正断一次服务来验收。

网站多起来以后，我最不想做的事就是挨个点开看“还活着吗”。博客、短链、自己搭的 [Open WebUI](/blog/deploy-openwebui)，哪怕都只有几个人用，挂了也希望早点知道。

这次我用 Uptime Kuma 2.5.13 做了一个小实验：让测试接口从正常的 `200` 变成 `503`，再恢复成 `200`。后台记下了两次变化，本地 Webhook 也收到了故障和恢复消息。状态页则有一个容易误会的刷新间隔，下面一起说。

## 先看做出来的状态页

![Uptime Kuma 本地公开状态页，包含服务状态、在线比例和自动刷新倒计时](/article/uptime-kuma-status-page/images/status-page.webp)

这个页面给访客看：服务是否正常、最近的检查记录、在线比例，都集中在一处。管理员在后台添加监控项，再挑选哪些项目公开到状态页。

截图来自我的本地测试实例。短时间里故意制造过故障，所以在线比例只有八成多；它反映这段测试记录，不能拿来当成某个线上网站的长期可用率。

[Uptime Kuma 官方仓库](https://github.com/louislam/uptime-kuma)采用 MIT 许可证，自部署无需买软件订阅。费用主要来自持续开机的机器、网络，以及你选择的通知服务。已有 VPS 可以接着用，但如果监控程序和被监控的网站在同一台机器上，整台服务器宕机时，它也没法发消息。想检测整机故障，就把监控放到另一台独立设备上。

像之前那个 [Workers 时间戳小工具](/blog/cloudflare-workers-free-tool)，检查公开网址是否能正常访问就很合适；涉及数据库或外部 API 的服务，则最好提供能反映关键依赖的健康检查接口。首页返回 `200`，并不能说明每个功能都正常。

## 在 VPS 上用 Docker Compose 部署

准备一台能持续运行的 Linux 主机，装好 Docker 与 Compose v2。在专用目录里创建 `compose.yaml`：

```yaml
services:
  uptime-kuma:
    image: louislam/uptime-kuma:2
    restart: unless-stopped
    volumes:
      - ./data:/app/data
    ports:
      - "127.0.0.1:3001:3001"
```

这是[官方 Compose 配置](https://github.com/louislam/uptime-kuma/blob/2.5.13/compose.yaml)的本机监听版本。`:2` 跟随 2.x 镜像更新；本次实际测试的应用版本是 [2.5.13](https://github.com/louislam/uptime-kuma/releases/tag/2.5.13)。

```bash
docker compose up -d
docker compose logs --tail=50 uptime-kuma
```

`./data` 保存数据库和应用数据，容器重建时继续挂载同一个目录。官方要求使用本地目录或本地 Docker volume，**不支持 NFS 数据目录**。

首次初始化时，通过 SSH 转发访问 VPS 上的管理界面：

```bash
ssh -L 3001:127.0.0.1:3001 user@your-server.example
```

保持 SSH 连接，在电脑浏览器打开 `http://127.0.0.1:3001`。首次向导选择 SQLite，创建自己的管理员账号。后面配好 HTTPS 反向代理，再用域名访问。

我这次的截图和通知实验是在 macOS、Node.js 24.15.0、SQLite 环境完成的。仓库提供 `npm run setup` 和 `node server/server.js` 的源码启动方式；官方列出的非 Docker 支持平台是 Linux 和 Windows。长期放到 VPS 上，我会优先用上面的 Compose 管理进程和数据。

## 添加 HTTP 监控，先确认它检查的是什么

点击「添加监控项」，选择 HTTP(s)，填上你的网站或健康检查地址。新手先用简单的 GET 请求，设置可以从下面起步：

| 设置 | 日常网站的起步值 | 本次故障实验 |
| --- | --- | --- |
| URL | 网站的公开地址或健康检查接口 | `http://127.0.0.1:3302/health` |
| 检查间隔 | 60 秒 | 20 秒 |
| 重试次数 | 2 次，过滤短暂抖动 | 0 次，方便观察状态变化 |
| 成功码 | 200–299 | 200–299 |
| 通知 | 勾选已经配置的渠道 | 本地 Webhook |

检查间隔影响发现速度，重试次数影响什么时候确认故障。60 秒检查加上重试，并不等于网站挂了 60 秒内一定收到消息；还要算请求超时、重试间隔和通知投递的时间。

这里还有个 Docker 常见问题：容器里的 `127.0.0.1` 指向容器自身。本次实验是宿主机直接启动的 Node 进程，所以能检查本机 3302 端口。你用容器部署时，要填容器能够访问的地址；同一 Compose 网络里的服务可以用服务名和内部端口。

## 通知要保存，也要绑定到监控项

我先用了 Webhook，接收端是本机一个临时 HTTP 服务，记录收到的 POST JSON。这样可以直接核对 Uptime Kuma 实际发出了什么。

在「设置通知」里选择 Webhook，填接收地址。本次配置如下：

```text
通知类型：Webhook
URL：http://127.0.0.1:3303/notify
HTTP 方法：POST
请求体：application/json
```

点测试，确认接收端有请求，再保存通知。**回到监控项的编辑页，勾选这个通知并保存监控项。** 测试按钮能验证渠道是否连得上，监控项是否会用它，要看这一步。

我在 2.5.13 的表单里还遇到一个小坑：没明确选择请求体类型时，测试请求已经成功，但保存仍要求补全选项。把请求体明确选成 JSON 后就能正常保存。遇到“测试过了却保存不了”，先检查必填的下拉框。

### 想把消息接到手机，可以选 ntfy

Uptime Kuma 内置 ntfy 通知类型。按 [ntfy 手机订阅文档](https://docs.ntfy.sh/subscribe/phone/)，在 Android 或 iOS App 里订阅一个主题，再让 Uptime Kuma 往同一服务器、同一主题发消息：

1. 手机 App 添加订阅，填写服务器和自己的主题名。
2. Uptime Kuma 通知类型选 ntfy；服务器 URL 填根地址，例如 `https://ntfy.sh`，主题名单独填，已有鉴权的服务再填对应凭据。
3. 测试消息到手机后，把渠道绑定到监控项，再做一次故障与恢复演练。

[ntfy.sh](https://ntfy.sh/#pricing)有无需注册的免费入口，也有付费套餐。匿名主题依靠难猜的名字降低被发现的机会；包含内部网址或敏感信息时，选择带访问控制的主题或自建服务。安卓省电、通知权限也会影响送达，配置好后记得锁屏试一次。

下面的实测结果来自本地 Webhook 接收端；手机渠道按上面的官方流程接入后，需要在自己的设备上验收。

想把下载、转码和备份脚本也接进来，可以继续看 [ntfy 脚本通知与私有主题权限配置](/blog/ntfy-script-notifications)，里面有保留原任务退出码的 Bash 包装脚本，以及自建服务的 iPhone 后台推送设置。

## 让接口返回一次 503，再恢复成 200

只看绿色状态没什么说服力。我给测试服务做了一个 `/health` 接口，正常时返回 `200 OK`，模拟故障时返回 `503` 和 `DEMO-OUTAGE`，恢复后再返回 `200 OK`。

监控间隔设为 20 秒、重试为 0，实际记录如下，时间均为北京时间：

1. **10:00:41**：接口返回 `200`，后台建立正常的初始状态。
2. **10:02:41**：接口返回 `503`，后台记为故障，Webhook 接收端收到 Down 消息。
3. **10:05:41**：接口恢复 `200`，后台显示 `200 - OK`，Webhook 接收端收到 Up 消息。

![Uptime Kuma 后台的故障区间和事件表，记录 503 故障及 200 恢复](/article/uptime-kuma-status-page/images/dashboard.webp)

Webhook 的 JSON 中，故障消息有 `heartbeat.status: 0`，恢复消息有 `heartbeat.status: 1`；两条消息的时间与后台事件一致。这就把“HTTP 检查发生变化”和“消息确实到了接收端”对上了。

给自己的站点验收时，也按这个顺序走：先选一个可控的测试服务，确认正常；让它停止服务或健康检查返回错误，等故障消息到达；恢复服务，再等恢复消息。做完这一次，才知道通知配置有没有漏掉。

## 状态页默认五分钟刷新，和后台分开看

进入「状态页面」，创建页面，填标题和 slug，例如 `my-sites`；添加分组，把要公开的监控项放进去，保存后访问：

```text
https://status.your-domain.example/status/my-sites
```

访客访问这个页面不需要登录后台。公开前检查监控项的名称、链接与描述，把只给自己看的内部地址留在管理界面。

我创建的页面默认刷新间隔是 **300 秒**，页面底部有上次更新时间和倒计时。[官方状态页说明](https://github.com/louislam/uptime-kuma/wiki/Status-Page)也提醒公开结果存在缓存。2.5.13 的实现中，页面配置接口缓存 5 分钟，心跳接口缓存 1 分钟；浏览器的自动刷新又是单独的间隔。

所以后台已经转绿时，访客页面仍可能显示上一轮结果。排查时先看底部的更新时间，用后台事件和实际收到的通知判断故障与恢复，别把公开页面当成每秒跳动的监控台。

## 绑域名时透传 WebSocket，升级前备份 data

用独立子域名访问最省事，例如 `status.example.com`。[官方反代文档](https://github.com/louislam/uptime-kuma/wiki/Reverse-Proxy)不支持 `/uptime` 这样的子目录部署，并要求反向代理支持 WebSocket。

如果已经有一个配置好证书的 Nginx HTTPS `server`，可以在里面把根路径代理到本机 3001 端口：

```nginx
location / {
    proxy_pass http://127.0.0.1:3001;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
}
```

这里的 Nginx 运行在宿主机。若反代本身也在容器里，改用共享网络中的服务名和端口。配置好后用域名登录，确认后台能持续显示检查结果，再访问公开状态页。

更新时继续保留原来的 `./data` 挂载。我的做法是停一下服务，把整个数据目录和 Compose 配置一起打包，再启动、更新：

```bash
docker compose stop
tar -czf "../uptime-kuma-backup-$(date +%Y%m%d-%H%M%S).tar.gz" data compose.yaml
docker compose start

docker compose pull
docker compose up -d
docker compose logs --tail=50 uptime-kuma
```

备份包里会有监控配置和通知凭据，要按私密文件保存；想加密后放到其他位置，可以接着看 [rclone crypt 加密与恢复](/blog/rclone-crypt-restore)。升级流程以[官方更新说明](https://github.com/louislam/uptime-kuma/wiki/%F0%9F%86%99-How-to-Update)为准，更新后再检查一次监控和通知。

我会先放进三五个真正在用的网站，保留一个只有自己看的后台，再公开一页对访客有意义的服务状态。下一次服务出问题，至少能先收到消息，不必等别人来问“是不是又挂了”。
