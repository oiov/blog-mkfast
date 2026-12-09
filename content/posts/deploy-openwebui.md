---
{
  "title": "Open WebUI 部署教程：Docker Compose、Nginx WebSocket 反代与升级排错",
  "slug": "deploy-openwebui",
  "description": "按 Open WebUI v0.13.x 最新镜像与 Docker Compose v2 从零部署自托管 AI 对话站，涵盖 :main/:slim/:ollama 选型、Nginx WebSocket 反代配置、SQLite 持久化与升级排错。",
  "publishedAt": "2024-05-29T13:10:00.000Z",
  "updatedAt": "2026-12-09T02:30:00.000Z",
  "categories": [
    "建站",
    "人工智能"
  ],
  "cover": "/media/de302988b19d4f48aa5f.png",
  "sanityId": "f086563b-6d85-4ef9-a2c7-14208b6f4f23",
  "faq": [
    {
      "question": "Open WebUI 镜像的 :main、:slim 和 :ollama 有什么区别？",
      "answer": ":main 是标准镜像，内置本地嵌入、文档解析等依赖；:slim 是轻量版，更适合直接对接外部 OpenAI 兼容 API（如云端大模型网关），镜像体积和内存占用明显更小；:ollama 则把 Ollama 运行时和 Open WebUI 打包在同一个容器里。"
    },
    {
      "question": "配置 Nginx 或宝塔反向代理后，对话一直转圈或流式输出断开怎么办？",
      "answer": "绝大多数情况是反代没有透传 WebSocket 和流式响应头。需要在 Nginx 的 location 中显式配置 proxy_http_version 1.1、Upgrade 与 Connection 升级头，并关闭 proxy_buffering，同时把 proxy_read_timeout 调大到 300s 以上。"
    },
    {
      "question": "重启容器后登录态失效或历史聊天记录丢失是什么原因？",
      "answer": "登录态失效通常是没有固定 WEBUI_SECRET_KEY，容器重建后随机生成了新密钥；数据丢失则是没有把容器内的 /app/backend/data 目录挂载到宿主机卷或本地目录。"
    },
    {
      "question": "忘记 Open WebUI 管理员密码怎么重置？",
      "answer": "先备份挂载目录里的 webui.db，再用官方故障排查文档中的密码哈希方式或直接用新注册账号的 bcrypt 哈希替换 auth 表中管理员记录的 password 字段，重启容器即可生效。"
    }
  ]
}
---

在自己的 VPS 上跑一套 Open WebUI，最稳的做法是用 `docker compose` 挂载 `/app/backend/data` 持久化目录、固定 `WEBUI_SECRET_KEY`，再配合支持 WebSocket 的 Nginx 反向代理绑定域名。本文按 [Open WebUI 官方仓库](https://github.com/open-webui/open-webui)（当前 `v0.13.5`）重新核对了一遍部署、镜像选型、反代和升级步骤，顺便把老教程里容易踩坑的地方一起补齐。

## 准备工作

- 一台 Linux VPS（Ubuntu 22.04/24.04 或 Debian 12 均可），已安装 Docker 与 Docker Compose v2（`docker compose version` 可正常输出）。
- 如果只对接云端 OpenAI 兼容 API（例如自建中转或 [Nbility AI Gateway](https://nbility.ai)），1 核 2G 内存选 `:slim` 镜像就能顺畅跑起来；如果要跑本地嵌入模型或 Ollama，建议至少 4G 以上内存或带 GPU 的机器。
- 一个解析到服务器 IP 的域名（用于 HTTPS 反向代理）。

## 选对镜像标签：`:main`、`:slim` 还是 `:ollama`

很多人拉镜像时随手用了 `:main`，结果小内存 VPS 直接被拉满。先按使用场景选标签（依据 [Open WebUI 安装文档](https://docs.openwebui.com/getting-started/quick-start/)）：

| 镜像标签 | 适用场景 | 说明 |
| --- | --- | --- |
| `ghcr.io/open-webui/open-webui:slim` | 只接外部 OpenAI 兼容 API | 体积小、内存低，不打包本地重型依赖，最适合轻量 VPS |
| `ghcr.io/open-webui/open-webui:main` | 通用标准部署 | 内置本地嵌入、文档提取与语音相关依赖 |
| `ghcr.io/open-webui/open-webui:ollama` | 同容器跑本地模型 | 把 Ollama 与 Open WebUI 打包在一起 |
| `ghcr.io/open-webui/open-webui:cuda` | Nvidia GPU 机器 | 开启 CUDA 加速，需宿主机安装 Nvidia Container Toolkit |

如果只是本地临时体验，不想装 Docker，官方现在也支持用 `uv` 一条命令直接起（需要 Python 3.12）：

```bash
DATA_DIR=~/.open-webui uvx --python 3.12 open-webui@latest serve
```

启动后浏览器打开 `http://localhost:8080` 即可。服务器长期运行还是推荐下面的 Docker Compose 方式。

## 使用 Docker Compose 部署 Open WebUI

SSH 连上服务器后，新建一个专门放配置和数据的目录：

```bash
mkdir -p ~/openwebui && cd ~/openwebui
```

先生成一串固定的 `WEBUI_SECRET_KEY`（别再用弱口令，也不要每次重启随机变）：

```bash
openssl rand -hex 32
```

创建 `docker-compose.yml`，如果你主要对接外部 API，可以把 `WEBUI_DOCKER_TAG` 默认值改成 `slim`：

```yaml
services:
  open-webui:
    image: ghcr.io/open-webui/open-webui:${WEBUI_DOCKER_TAG:-slim}
    container_name: open-webui
    volumes:
      - ./data:/app/backend/data
    ports:
      - "127.0.0.1:8080:8080"
    environment:
      - WEBUI_SECRET_KEY=替换为刚才生成的32字节随机串
      - OPENAI_API_BASE_URL=https://api.openai.com/v1
      - OPENAI_API_KEY=sk-你的密钥
      - WEBUI_AUTH=true
      - ENABLE_SIGNUP=false
      - DEFAULT_USER_ROLE=pending
      - WEBUI_NAME=MyChat
    restart: unless-stopped
```

几个关键改动说明：

1. **端口只监听 `127.0.0.1:8080`**：避免把 8080 直接暴露在公网裸奔，统一走 Nginx HTTPS 反代进入。如果本机同时运行了宿主机 Ollama，可以加上 `extra_hosts: ["host.docker.internal:host-gateway"]` 和 `OLLAMA_BASE_URL=http://host.docker.internal:11434`。
2. **先注册管理员再关公开注册**：首次启动时可以把 `ENABLE_SIGNUP` 临时设为 `true`，注册完第一个管理员账号后改回 `false`，或者把 `DEFAULT_USER_ROLE` 保持为 `pending`，防止路人注册消耗你的 API 额度。
3. **完整变量清单**：更多开关（例如图像生成、离线模式 `HF_HUB_OFFLINE=1`、模型过滤）参考 [Open WebUI 环境变量文档](https://docs.openwebui.com/getting-started/env-configuration)。

在 `docker-compose.yml` 同级目录启动服务：

```bash
docker compose up -d
docker compose logs -f open-webui
```

首次启动会初始化数据库并加载依赖，等日志出现 `Uvicorn running on http://0.0.0.0:8080` 就算启动完成。

## 配置 Nginx / 宝塔反向代理（含 WebSocket）

部署完 Open WebUI 最常见的问题不是容器没起来，而是**套了 Nginx 反代之后，打开能登录，但一发消息就一直转圈或者流式输出卡死**。原因几乎都是 WebSocket 升级头没配齐，或者 Nginx 开启了响应缓冲。

不管你用宝塔面板还是手写 Nginx 配置，给站点加上 HTTPS 后，在反向代理的 `location /` 中确保包含下面几行核心指令：

```nginx
location / {
    proxy_pass http://127.0.0.1:8080;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;

    proxy_buffering off;
    proxy_read_timeout 300s;
    proxy_send_timeout 300s;
    client_max_body_size 50m;
}
```

如果你在宝塔面板操作：左侧点击「网站」→「添加站点」→ 申请 Let's Encrypt SSL → 在「反向代理」里把目标 URL 指向 `http://127.0.0.1:8080`，然后点「配置文件」补上 `proxy_buffering off;` 和超时配置。如果站点前面还套了 Cloudflare CDN，记得在 Cloudflare 控制台确认 WebSockets 开关处于开启状态，也可以配合 [Cloudflare WAF 防护规则](/blog/cf-waf-ddos) 拦掉恶意扫描。

## 数据备份与管理员密码重置

Open WebUI 默认把用户、对话记录和配置存放在 `./data/webui.db`（SQLite）里，上传的文件也在 `./data` 目录下。日常维护记住两件事就够了：

1. **升级前先备份 `./data`**：
   ```bash
   cp -a ~/openwebui/data ~/openwebui/data-backup-$(date +%F)
   ```
2. **忘记管理员密码怎么处理**：先停止容器或备份 `webui.db`，按 [Open WebUI 官方排错文档](https://docs.openwebui.com/troubleshooting/) 生成新的 bcrypt 密码哈希，写入 `auth` 表对应管理员记录；在宝塔面板中也可以直接在「数据库 → SQLite」里添加 `./data/webui.db` 图形化查看和修改。

## 平滑更新到最新版本

Open WebUI 迭代很快，用 Docker Compose 更新只需要拉新镜像并重建容器，不会动到 `./data` 里的数据：

```bash
cd ~/openwebui

# 建议先备份数据目录
cp -a ./data ./data-backup-$(date +%F)

# 拉取最新镜像并重建容器
docker compose pull
docker compose up -d

# 清理旧的悬空镜像释放磁盘
docker image prune -f
```

## 延伸阅读

- 部署完成后，可以用 [Uptime Kuma 给站点加上状态页和故障通知](/blog/uptime-kuma-status-page)，并做一次故障与恢复演练，确认通知确实送达。
- 如果你想把 AI 能力再往前推一步，在服务器上直接跑命令行 AI Agent，可以参考 [两小时把 AI Agent 部署到自己的服务器：Hermes Agent 上手教程](/blog/hermes-agent-server)。
- 如果你的 VPS 直连速度不理想、想给上游服务套一层反代加速，可以看 [使用 Vercel 反代并加速你的站点](/blog/vercel-proxy)。
