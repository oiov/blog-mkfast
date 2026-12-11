---
{
  "title": "ntfy 消息推送，让脚本主动报个信",
  "slug": "ntfy-script-notifications",
  "description": "用 ntfy 给下载、转码和备份脚本加通知，成功失败都能报信。附可复用 Bash 包装脚本、自建权限配置，以及 iPhone 后台推送和通知失败时的处理办法。",
  "publishedAt": "2026-12-11T01:48:00.000Z",
  "categories": ["工具分享", "建站"],
  "cover": "/article/ntfy-script-notifications/images/cover.webp",
  "faq": [
    {
      "question": "ntfy 免费吗，需要先注册或绑卡吗？",
      "answer": "ntfy.sh 提供免注册的免费公共入口，按主题订阅后即可发送测试消息，无需为这个入口绑卡。公共服务有请求和用量限制，主题保留与更多额度属于付费计划。自托管软件开源免费，设备、VPS、域名和网络分别计算成本。"
    },
    {
      "question": "curl 返回成功，为什么手机仍然没有通知？",
      "answer": "发布成功说明服务器接受了消息。继续检查 App 的服务器地址、主题名、账号权限和系统通知权限，并锁屏再测一次。自建服务在 iOS 上还需要 upstream-base-url 配置；Android 自建订阅要检查即时投递与后台运行设置。"
    },
    {
      "question": "自建 ntfy 的 Token 可以只允许发通知吗？",
      "answer": "Token 继承所属用户的权限。创建普通发送用户，只给它指定主题的 write-only 权限，再给该用户生成 Token，就可以限制其发送范围。管理员 Token 能访问全部主题，不适合分发给日常脚本。"
    },
    {
      "question": "Mac 可以直接用官方安装包启动 ntfy 服务端吗？",
      "answer": "官方 macOS 包提供 publish 和 subscribe 客户端，服务端不属于官方支持的 macOS 发布范围。本文实验按开发文档从 2.38.4 源码编译本地服务端；日常自建可使用官方支持的 Linux 安装或 Docker 部署。"
    },
    {
      "question": "发通知失败会把原来的任务结果改成成功吗？",
      "answer": "本文包装脚本先保存原任务退出码，通知失败时写入标准错误，最后仍返回原任务退出码。任务退出 7，通知接口断开后也退出 7；任务成功而通知失败时仍退出 0，通知故障可从标准错误日志排查。"
    }
  ]
}
---

ntfy 把一条 HTTP 请求变成通知。给脚本套一层包装，成功、失败都会报信，原任务的退出码也能保留下来。

前几天给网站搭了 [Uptime Kuma 监控和状态页](/blog/uptime-kuma-status-page)，接下来想补上另一种提醒：任务已经跑完了，主动告诉我一声。

比如一段 [FFmpeg 转码](/blog/ffmpeg-video-compress)，或者每天执行的备份。终端里敲完命令，转头做别的事情，过一会儿还得回来确认结果。ntfy 很适合接在这种脚本后面，发送端只需要会发 HTTP 请求。

## 先用公共服务收一条测试消息

[ntfy.sh](https://ntfy.sh/) 提供免注册的免费入口。主题不用提前创建，订阅和发布时使用同一个名字即可。免费入口有请求和用量限制；保留主题名、提高额度等功能有对应的付费计划。

在 Bash 或 zsh 终端里生成一个自己的主题名：

```bash
NTFY_TOPIC="oiov-$(openssl rand -hex 12)"
printf '%s\n' "$NTFY_TOPIC"
```

通过[官方入口安装 Android 或 iOS App](https://docs.ntfy.sh/subscribe/phone/)，在 App 里添加订阅：服务器填 `https://ntfy.sh`，主题填终端刚打印的完整名字。允许系统通知后，回到同一个终端发送：

```bash
curl --fail --silent --show-error \
  -H 'Title: Test notification' \
  --data-binary '测试通知：脚本已经跑完' \
  "https://ntfy.sh/$NTFY_TOPIC"
```

手机先亮屏试一次，再锁屏试一次。这样可以把“服务器收到了”和“手机后台能提醒”分开验收。

公共匿名主题允许知道主题名的人读写，名字要难猜，消息里放简短结果就够了。需要传内部信息，或者想明确控制谁能发、谁能收，可以用下面的私有实例。公共服务无需注册的入口也不需要绑卡；自建软件免费，机器、域名和网络另外算成本。

## 让现有脚本自己报结果

我更喜欢给任务加一个包装脚本，原来的下载、转码或备份脚本可以继续用。

把下面内容保存成 `notify-run.sh`。它接收一个任务名和一条命令，执行完后发送标题、优先级和退出码：

```bash
#!/usr/bin/env bash
set -u

if (( $# < 2 )); then
  printf 'Usage: %s JOB_NAME COMMAND [ARG...]\n' "$0" >&2
  exit 64
fi

: "${NTFY_URL:?Set NTFY_URL to the full topic URL}"
job_name=$1
shift

"$@"
job_status=$?

if (( job_status == 0 )); then
  title='Job succeeded'
  priority=3
  tag=white_check_mark
else
  title='Job failed'
  priority=4
  tag=warning
fi

curl_args=(--fail --silent --show-error --connect-timeout 5 --max-time 10)
if [[ -n ${NTFY_TOKEN:-} ]]; then
  curl_args+=(-H "Authorization: Bearer $NTFY_TOKEN")
fi

curl "${curl_args[@]}" \
  -H "Title: $title" \
  -H "Priority: $priority" \
  -H "Tags: $tag" \
  --data-binary "$job_name: exit=$job_status" \
  "$NTFY_URL" >/dev/null ||
  printf 'Notification failed; job exit=%s\n' "$job_status" >&2

exit "$job_status"
```

这些请求头来自 [ntfy 发布接口](https://docs.ntfy.sh/publish/)：`Title` 设置标题，`Priority` 的 3 是普通、4 是高优先级，`Tags` 可以显示对应的表情。标题保持简单英文，任务名和正文可以写中文。

在前面生成主题的同一个终端里，先跑两个小任务：

```bash
export NTFY_URL="https://ntfy.sh/$NTFY_TOPIC"

bash notify-run.sh 'demo success' sh -c 'exit 0'
printf 'exit=%s\n' "$?"

bash notify-run.sh 'demo failure' sh -c 'exit 7'
printf 'exit=%s\n' "$?"
```

成功任务应该发出 `Job succeeded`，失败任务发出 `Job failed`，终端分别打印 `exit=0`、`exit=7`。接自己的脚本时，把后面的命令换掉：

```bash
bash notify-run.sh 'nightly backup' bash ./backup.sh
```

关键是执行完任务立刻保存 `$?`。如果先发通知、再取 `$?`，拿到的就成了 curl 的结果，备份失败也可能被当成成功。

这里也刻意给 curl 设置了连接和总耗时上限。通知失败会写到标准错误，最后仍返回原任务退出码。任务成功但通知失败时，退出码保持 0；需要检查通知故障，就看那条标准错误日志。

## 自建时，把发送和接收的权限分开

准备长期用，我会建两个普通账号：一个给脚本写入，一个给手机或浏览器读取，权限只落在需要的主题上。

下面是按[官方 Docker 安装](https://docs.ntfy.sh/install/#docker)和[访问控制配置](https://docs.ntfy.sh/config/#access-control)整理的 Linux Compose 写法，固定使用 `v2.38.4`。我的投递实验使用同版本源码在 Mac 本地运行；官方 macOS 安装包提供的是客户端，开发文档另有本地服务端编译办法。

在专用目录中准备 `config`、`data` 两个文件夹，创建 `compose.yaml`：

```yaml
services:
  ntfy:
    image: binwiederhier/ntfy:v2.38.4
    command: serve
    restart: unless-stopped
    ports:
      - "127.0.0.1:8787:80"
    volumes:
      - ./config:/etc/ntfy:ro
      - ./data:/var/lib/ntfy
```

把以下内容保存成 `config/server.yml`：

```yaml
base-url: "http://127.0.0.1:8787"
listen-http: ":80"
cache-file: "/var/lib/ntfy/cache.db"
auth-file: "/var/lib/ntfy/auth.db"
auth-default-access: "deny-all"
enable-login: true
```

`deny-all` 关闭默认读写权限。消息缓存和账号数据库都放在挂载的数据目录中，重建容器继续使用原目录。缓存默认保留 12 小时，适合短时离线后补取消息。

先启动一次，让服务创建数据库，再添加用户：

```bash
docker compose up -d
docker compose logs --tail=20 ntfy

docker compose exec ntfy ntfy user add sender
docker compose exec ntfy ntfy user add reader
docker compose exec ntfy ntfy access sender job-alerts wo
docker compose exec ntfy ntfy access reader job-alerts ro
docker compose exec ntfy ntfy token add --expires=30d --label=scripts sender
```

添加用户时交互输入各自的密码。`wo` 是只写，`ro` 是只读；最后一条命令生成发送用户的 Token，30 天后到期。Token 继承所属用户权限，所以先限制普通用户，再把它的 Token 交给脚本。

把 Token 通过私有环境变量传给 `NTFY_TOKEN`，完整主题地址传给 `NTFY_URL`：

```bash
export NTFY_URL='http://127.0.0.1:8787/job-alerts'
# 在运行任务的环境中设置 NTFY_TOKEN，再执行包装脚本
bash notify-run.sh 'private backup' bash ./backup.sh
```

本机浏览器打开 `http://127.0.0.1:8787`，登录 `reader`，订阅 `job-alerts`。如果部署在 VPS，上面的端口只监听服务器本机，可以先用 SSH 转发到电脑：

```bash
ssh -L 8787:127.0.0.1:8787 user@your-server.example
```

Token 的保存和跨设备使用，可以接着看 [.env 与 API Key 同步的几种办法](/blog/sync-dev-env-secrets)。定时任务也要配置自己的环境变量；终端里 export 过，不代表 cron 会自动继承。

## 本地实际收到了什么

我在 macOS Apple Silicon 上，从 ntfy `2.38.4` 源码编译服务端和 Web 界面，用系统 Bash `3.2.57` 执行了上面的包装脚本。测试服务只监听 `127.0.0.1:8787`，主题名是 `oiov-script-demo`。

![ntfy 本地网页中的两条脚本通知，成功任务显示 exit=0，失败任务显示 exit=7](/article/ntfy-script-notifications/images/notifications.webp)

截图是本地网页的消息列表，左边的提示说明没有开启浏览器系统弹窗。这里验收的是网页和实时订阅接口收到消息；手机端按前面的亮屏、锁屏步骤单独测试。

| 测试场景 | 实际结果 |
| --- | --- |
| 任务正常退出 | 收到 `Job succeeded`，包装脚本退出 0 |
| 任务退出 7 | 收到 `Job failed`，包装脚本退出 7 |
| 通知接口无法连接，任务退出 7 | 标准错误提示通知失败，包装脚本仍退出 7 |
| 任务成功，但没有提供私有主题 Token | 发布返回 HTTP 403，提示通知失败，任务退出码仍为 0 |

另外，我分别尝试了匿名发布、匿名读取、发送账号读取、发送账号写其他主题，以及接收账号发布，全部返回 HTTP `403`。带正确凭据的实时 JSON 订阅收到了成功和失败两条消息，缓存查询也能读到它们。

这几项比只看一次 curl 的成功响应更有用：任务结果没有丢，消息到了接收端，主题权限也确实生效。

## 手机连进来，还要补上 HTTPS 和后台投递

手机里的 `127.0.0.1` 指向手机自己。要从外面访问 VPS 上的实例，先把自己的域名接到服务器，并配置 HTTPS 反向代理，再把 `base-url` 改成实际的 `https://notify.example.com`。

如果已经用 Caddy 管理域名和证书，可以按[官方反代指南](https://caddyserver.com/docs/quick-starts/reverse-proxy)添加一个站点：

```caddyfile
notify.example.com {
    reverse_proxy 127.0.0.1:8787
}
```

这要求 DNS 指向该服务器，Caddy 能接收 80、443 端口的请求。反代和 ntfy 在同一台主机时，上面的 loopback 端口绑定可以保留；在 `server.yml` 中增加 `behind-proxy: true`，让 ntfy 按真实访客区分限流。修改配置后执行 `docker compose restart ntfy`。

手机 App 里的服务器换成这个 HTTPS 地址，登录接收账号，订阅相同的 `job-alerts`。Android 自建订阅要按[官方即时投递说明](https://docs.ntfy.sh/subscribe/phone/#instant-delivery)检查前台服务和系统后台限制。

### iPhone 自建推送要配置上游唤醒

使用官方 iOS App 连接自建服务器时，在 `config/server.yml` 中加上：

```yaml
upstream-base-url: "https://ntfy.sh"
```

按[官方 iOS 推送说明](https://docs.ntfy.sh/config/#ios-instant-notifications)，自建服务会向上游发送唤醒请求，携带消息 ID 和主题 URL 的哈希；手机再回到你的服务器取正文。你的服务器要能访问上游，手机也要能访问自己的实例。

所以发布接口返回成功后，仍要锁屏验证一次。排查时先看自建服务器日志有没有 `Unable to publish poll request`，再看 App 的服务器地址、账号权限和系统通知设置。网页消息列表有记录，说明消息已经进入服务；锁屏提醒还涉及后面的投递链路。

脚本遭遇断电、机器断网或被直接杀掉时，也来不及走到最后的通知代码。这类“整台机器没消息了”的情况，交给独立设备上的监控检查。日常的下载、转码和备份任务，则可以先挑一条接进来：命令跑完，结果自己来报到。
