# Oiov 内容 TODO 与日更排期

建立日期：2026-12-02。时区：Asia/Shanghai。

这是编辑工作清单，不会被 `content:build` 当作文章发布。参考链接、阅读状态与检索记录统一放在 [SOURCES.md](SOURCES.md)，按 Q/U 编号对应。

当前选题标准和优先日期见 [SELECTION.md](SELECTION.md)：免费福利与技术折腾交替安排，原来的逐周日期已由新排期替代；下面保留各题的研究任务与状态。

## 发布节奏与状态

- 从 2026-12-03 开始，计划每天发布 1 篇主文；有合适的官方优惠或限免时，可加 1 篇短消息。同一天总量以 2 篇为上限。
- 建议每天 10:00（北京时间）执行选题、查证、写作与发布流程；这只是执行时间建议，当前没有创建自动定时任务。
- 首轮 28 天按 `SELECTION.md` 执行；本文件原来的日期只作历史计划，不作为执行顺序。40 个新选题和 4 个旧文更新任务仍按原编号追踪，日期不代表已写完或已发布。
- 本清单的新文统一处于“待核对”。打开过社区正文、访问过官方入口，都不等于已完成教程验证。
- 状态依次使用：待核对 → 待实测 → 待写 → 草稿 → 待检查 → 已上线。只有正式地址已验证，才勾选任务。
- 遇到硬件、身份、地区、服务不可用等依赖，记录原因并换候补题；不编造体验，不连续堆积同一类题材。
- 每周补充至少 3 个新线索，并复查一篇旧文。优惠活动在发布当天再次核对，已经结束的从当日队列移走。

## 选题边界

- 排除破解软件、盗版资源、激活码分享、绕过付费功能与订阅限制。论坛名字里有“破解”不代表所有帖子都排除；只采用原创工具、开源项目、正常使用教程等合适内容。
- 可以写薅羊毛：官方免费额度、真实学生优惠、限免、促销和正常领取的权益。记录适用人群、地区、有效期、是否绑卡、自动续费与退出方式。
- 不使用虚构学籍、伪造凭证、批量注册套优惠、盗刷礼品卡或来路不明的成品账号作为教程步骤。
- 社区提供问题和线索，具体命令、功能、价格、许可与领取条件回官方查证。保留自己的结构、例子和判断，不整篇照搬。
- 正文不添加“本文选题参考……”“依据文档整理，核对日期为……”等编辑说明。必要的官方链接放在事实或操作旁；研究记录留在本目录及交付说明。
- 同题已有文章优先更新，保留原 slug 和发布时间。新文章不承接旧文未经复核的“免费”“稳定不封号”等承诺。

## 第 1 周：先发容易上手的实用工具

- [ ] **Q01｜12-03｜Windows 和 iPhone 怎么同步 Obsidian 笔记**
  - 状态：待核对。主搜索说法：Obsidian Windows iPhone 同步。
  - 切口：官方同步、iCloud、Git 的适用设备与冲突处理；至少走通一种可验证方案。涉及 iPhone 的操作没有设备就明确依赖，必要时改成桌面教程。
- [x] **Q02｜12-04｜把 PDF 合并、拆分、压缩做成一个本地工具箱**
  - 状态：已上线。2026-12-08 按 `SELECTION.md` 12-08“免费工具”槽位完成中英双语《合并、拆分、压缩 PDF 不用充会员：Stirling PDF 与本地免费方案》（`/blog/free-local-pdf-tools` & `/en/blog/free-local-pdf-tools`），同步更新 `/blog/share-tools` 内链。核对 Stirling PDF `v3.5.0` Local Only 桌面版与 Docker 自托管免费/credits 边界、PDF Arranger（GPL-3.0）与 PDF24 Creator，并在 macOS Apple Silicon 上实测 Poppler `24.11.0` + Ghostscript `10.04.0`（合并抽页保留文字层、`/ebook` 压降 86.4%、200 DPI 扫描件加 `-dColorImageDownsampleThreshold=1.0` 压降 63.4%）。`pnpm check`、`pnpm build`、桌面/手机预览及正式生产页面验证通过，北京时间 10:06 验证上线，内容提交 `dcf0e0a`，Worker 版本 `ba911d3c-1185-4133-89c8-82b3f11e4b8e`，4 个 URL 已提交 IndexNow；详情见 SOURCES.md 的 Q02 记录。主搜索说法：Stirling PDF 本地安装、PDF 合并拆分压缩免费工具。
  - 切口：官方下载安装入口与示例文件处理；区分本地处理、在线服务和当前版本的功能收费情况，不采用第三方修改版。
- [ ] **Q03｜12-05｜电脑和手机互传文件，用 LocalSend 少绕一步**
  - 状态：待核对。主搜索说法：LocalSend 文件互传 搜不到设备。
  - 切口：同一局域网传文件与文本，补充防火墙、访客网络、设备发现失败的排查。
- [x] **Q04｜12-06｜免费商用中文字体去哪里找，怎么预览和管理**
  - 状态：已上线。2026-12-12 按优先排期完成中英双语《免费商用中文字体，做网站和封面先收好这三款》。核对思源黑体 2.005R、思源宋体 2.003R、得意黑 v2.0.1 的官方文件与 OFL 1.1，提供真实字体样张及已验证的网页加载示例，补充 `/blog/share-tools` 回链。`pnpm check`、`pnpm build`、桌面/手机预览和 GitHub hosted CI（check/build/e2e）通过。[正式文章](https://www.oiov.dev/blog/free-commercial-chinese-fonts)、英文版及两张图片于北京时间 09:54 验证，内容提交 `4c90fc9`，Worker 版本 `d9a87338-3db4-4cc9-97e0-270516e5ab20`，5 个 URL 已提交 IndexNow。主搜索说法：免费商用中文字体、思源黑体下载、得意黑网页字体；来源和实测范围见 SOURCES.md 的 Q04 记录。
  - 切口：用思源等能核对许可的字体演示预览和安装，分别记录桌面、网页嵌入、再分发的许可要求。
- [ ] **Q05｜12-07｜从浏览器迁移到专用密码管理器，要检查哪些地方**
  - 状态：待核对。主搜索说法：浏览器密码 导出 导入 密码管理器。
  - 切口：用虚构数据演示导出、导入、去重和解锁；迁移完成后清理明文导出文件，讲清账户恢复限制。
- [ ] **Q06｜12-08｜没有公网 IP，怎么用域名访问家里的服务**
  - 状态：待实测。2026-12-04 按新排期核对 Quick Tunnel 官方文档并尝试临时页面，两次创建均返回 HTTP 429（`Tunnelstore request failed`），未完成外网访问与访问控制验证；当天改用 Q39 补位。下次先复查官方包校验和与服务可用性，详情见 SOURCES.md 的 Q06 记录。主搜索说法：Cloudflare Tunnel 内网穿透。
  - 切口：官方客户端、域名路由、访问控制、停用与卸载；演示临时测试服务，避免把管理后台直接公开。
- [ ] **Q07｜12-09｜把常看的博客装进 RSS 阅读器**
  - 状态：待核对。主搜索说法：RSS 阅读器 入门 FreshRSS。
  - 切口：先订阅几个真实 feed，再解释本地阅读器与 FreshRSS 服务端，展示 OPML 导入导出。

## 第 2 周：同步、学习资源与账号使用

- [ ] **Q08｜12-10｜两台电脑同步文件，Syncthing 怎么配置和恢复冲突**
  - 状态：待核对。主搜索说法：Syncthing 文件同步 冲突。
  - 切口：文件夹、设备配对、单向与双向模式、版本保留；区分文件同步与独立备份，不假设各平台客户端现状相同。
- [ ] **Q09｜12-11｜用 Zotero 整理网页和论文，从收藏到引用**
  - 状态：待核对。主搜索说法：Zotero 入门 网页收藏。
  - 切口：浏览器连接器、条目元数据、附件与引用；插件版本单独核对，先写基础工作流。
- [ ] **Q10｜12-12｜截图、标注和录屏，ShareX 可以省掉哪些步骤**
  - 状态：待核对。主搜索说法：ShareX 截图 录屏 设置。
  - 切口：Windows 上完成一次截图标注、一次录屏；上传动作按需启用，展示默认保存路径。
- [x] **Q11｜12-13｜GitHub 学生认证通过后，开发者权益怎么领**
  - 状态：已上线。2026-12-03 按新优先排期完成《GitHub 学生开发者礼包，先领这几项用得上的权益》，正文、封面、官方条款查证和桌面/手机预览完成，`pnpm check`、`pnpm build` 与 GitHub hosted CI 通过。[正式文章](https://www.oiov.dev/blog/github-student-developer-pack)及封面于北京时间 10:29 验证，内容提交 `e7171c6`；来源、部署版本及未覆盖条件见 SOURCES.md 的 Q11 记录。主搜索说法：GitHub 学生认证 Developer Pack。
  - 切口：真实学生的官方申请材料、审核、权益入口和到期续验；权益逐项查，不沿用社区声称的固定使用年限。
- [ ] **Q12｜12-14｜想要一个长期使用的海外手机号，先看激活和保号规则**
  - 状态：待核对。主搜索说法：giffgaff 激活 保号。
  - 切口：实体卡/eSIM、设备兼容、漫游和保号条件。资费回运营商核对；没有实际卡片就写规则与选择指南，不写成亲测激活记录。
- [ ] **Q13｜12-15｜把手机照片备份到自己的相册，Immich 怎么入门**
  - 状态：待实测。2026-12-06 按优先排期检查环境，本机 Docker daemon 无法连接，尚未进行图库上传、导出与恢复验证，当日由 Q14 补位；下次在具备可用容器环境后再做测试图库。主搜索说法：Immich 部署 手机照片备份。
  - 切口：用测试照片走通上传、浏览、导出和恢复；区分照片文件、数据库、外部图库和手机本地删除行为。
- [x] **Q14｜12-16｜文件加密后再上传网盘，rclone crypt 怎么恢复**
  - 状态：已上线。2026-12-06 作为 Q13 环境未就绪时的技术题补位，完成《文件加密再上传，用 rclone crypt 练一次恢复》。本地密文迁移、重建配置后 4 个文件全部恢复且 SHA-256 一致；封面、桌面/手机预览、`pnpm check`、`pnpm build` 与 GitHub hosted CI（含 e2e）通过。[正式文章](https://www.oiov.dev/blog/rclone-crypt-restore)及封面于北京时间 10:29 验证，内容提交 `8d5cbf6`；来源、实测范围与部署版本见 SOURCES.md 的 Q14 记录。主搜索说法：rclone crypt 加密备份 恢复。
  - 切口：直接采用 rclone 官方功能，用测试目录演示加密、读取与迁移；不采用原社区教程绕过其他产品会员功能的部分。

## 第 3 周：备份与自托管小工具

- [ ] **Q15｜12-17｜出门访问家里的电脑，Tailscale 怎么组网**
  - 状态：待核对。主搜索说法：Tailscale 异地组网 入门。
  - 切口：两台设备连接、访问指定服务、权限与移除设备；记录直连或中转的实际观察。
- [ ] **Q16｜12-18｜用 restic 给文件做快照，并恢复一次**
  - 状态：待核对。主搜索说法：restic 备份 恢复。
  - 切口：初始化、备份、快照、恢复到新目录和保留策略；删除备份的命令单独说明，不在真实目录试验。
- [x] **Q17｜12-19｜网站挂了才发现？用 Uptime Kuma 做监控**
  - 状态：已上线。2026-12-09 按 SELECTION.md 新排期完成《Uptime Kuma 网站监控：状态页搭好，故障和恢复都发通知》（中英双语），补充 Open WebUI 双语回链。Uptime Kuma 2.5.13 本地 HTTP 200→503→200 与 Webhook 故障/恢复投递实测通过；封面、两张真实截图、桌面/手机预览、`pnpm check`、`pnpm build` 及 GitHub hosted CI（11 项单元测试、13 项 e2e）通过。[正式文章](https://www.oiov.dev/blog/uptime-kuma-status-page)及三张图片于北京时间 11:19 验证，内容提交 `035bf66`，Worker `b835a537-1551-4fb3-a429-f27ff026cf1c`；7 个 URL 已提交 IndexNow。主搜索说法：Uptime Kuma 部署、网站监控 状态页 故障通知。来源与实测范围见 SOURCES.md 的 Q17 记录。
  - 切口：HTTP 检查、状态页、一次模拟故障与恢复；通知渠道和部署环境按当日可用条件选择。
- [ ] **Q18｜12-20｜脚本跑完发个通知，ntfy 怎么接**
  - 状态：待核对。主搜索说法：ntfy 消息推送 自建。
  - 切口：一条测试通知、手机订阅、鉴权与主题权限；公共服务和自托管分开核对额度与限制。
- [ ] **Q19｜12-21｜把扫描件整理成能搜索的文档库**
  - 状态：待核对。主搜索说法：Paperless ngx 文档管理。
  - 切口：测试扫描件导入、OCR、标签和导出；中文语言包与资源占用实际验证。
- [ ] **Q20｜12-22｜扫描 PDF 没法搜索，用 OCRmyPDF 加一层文字**
  - 状态：待核对。主搜索说法：OCRmyPDF 中文 扫描 PDF。
  - 切口：使用自制样例比较 OCR 前后搜索与复制效果，保留原件，展示识别失败的具体情况。
- [ ] **Q21｜12-23｜换一台 Mac，用 Brewfile 找回常用软件**
  - 状态：待核对。主搜索说法：Homebrew Brewfile 迁移。
  - 切口：导出清单、筛选、安装与版本边界；Brewfile 记录软件清单，应用数据另行备份。

## 第 4 周：电脑维护与隐私工具

- [ ] **Q22｜12-24｜Windows 装完系统，怎么批量装回常用软件**
  - 状态：待核对。主搜索说法：winget 批量安装 导出。
  - 切口：官方包管理器、软件标识符、导出导入与失败处理；未获得 Windows 环境时改为文档型指南或换题。
- [ ] **Q23｜12-25｜Windows 重装之前，先备份哪些东西**
  - 状态：待核对。主搜索说法：Windows 重装 官方镜像 备份。
  - 切口：微软官方镜像、数据/驱动/恢复信息清单；不分发修改镜像，不写激活工具。
- [ ] **Q24｜12-26｜一个 U 盘放多个系统镜像，Ventoy 怎么用**
  - 状态：待核对。主搜索说法：Ventoy 启动盘 教程。
  - 切口：官方包、制作前备份、镜像校验与启动；制作会影响 U 盘数据，使用空白测试设备。
- [ ] **Q25｜12-27｜搜索软件时总遇到假官网，怎么判断下载入口**
  - 状态：待核对。主搜索说法：软件假官网 下载 安全。
  - 切口：真实域名、官方 Release、数字签名和扩展权限；社区宣称的拦截率不直接采用，不安装来历不明的样本。
- [ ] **Q26｜12-28｜换手机前，把双重认证和恢复码整理好**
  - 状态：待核对。主搜索说法：验证器 换手机 恢复码。
  - 切口：用测试账号演示迁移与恢复，区分密码、动态验证码、Passkey 与恢复码；不在截图里出现真实密钥。
- [ ] **Q27｜12-29｜注册网站不想暴露主邮箱，邮箱别名怎么用**
  - 状态：待核对。主搜索说法：邮箱别名 SimpleLogin。
  - 切口：别名转发、回复、停用与找回邮件，用 SimpleLogin 官方规则举例；可自然关联已有 Vmail 内容。
- [ ] **Q28｜12-30｜常用编码、时间和格式转换，装一个 IT-Tools**
  - 状态：待核对。主搜索说法：IT Tools 自部署 开发者工具箱。
  - 切口：挑 3 个日常问题演示，区分浏览器计算与服务请求；用虚构数据，不把真实密钥粘进工具。

## 候补新选题：补位或作为加发短文

- [ ] **Q29｜Steam 家庭现在怎么共享游戏**：待核对；重新按当前官方 FAQ 解释家庭资格、游戏副本、退出限制和 DLC，不沿用 2023 年旧帖规则，不做陌生人拼车教程。
- [ ] **Q30｜用 Calibre 整理自己的电子书库**：待核对；导入、元数据、格式兼容和设备传输，素材用自有或允许使用的书，不写 DRM 绕过。
- [ ] **Q31｜开源 SVG 图标去哪里找，网站里怎么用**：待核对；以 Lucide 为例核对许可、导入、大小和无障碍标签，可关联 Iconce。
- [ ] **Q32｜免费图片素材怎么找，商用前查哪些条款**：待取原文；从 Unsplash 等原始许可入手，区分照片许可与人物、商标等其他权利；许可页面取到后再写。
- [ ] **Q33｜找英文公版电子书，从 Project Gutenberg 开始**：待取原文；下载格式、作者检索、设备阅读与地区版权差异，不推荐盗版书库。
- [ ] **Q34｜想学前端，MDN 的免费课程从哪一节开始**：待核对；按实际基础给出 HTML/CSS/JavaScript 学习顺序，做一个小页面验证学习路径。
- [x] **Q35｜JetBrains 学生优惠申请与续期**：已上线；2026-12-05 按优先排期完成《JetBrains 学生包免费领，续期和毕业后的去处也一起看》。核对官方学生页、申请表、教育协议和毕业折扣，完成封面及桌面/手机预览，`pnpm check`、`pnpm build` 与 GitHub hosted CI（含 e2e）通过。[正式文章](https://www.oiov.dev/blog/jetbrains-student-pack)及封面于北京时间 10:01 验证，内容提交 `2fc6c48`；部署版本与来源见 SOURCES.md 的 Q35 记录。主搜索说法：JetBrains 学生包申请 续期 毕业。
- [x] **Q36｜Azure 学生免费资源怎么领，额度用完会怎样**：已上线；2026-12-10 按优先排期完成《Azure 学生账户怎么领 100 美元，用完以后怎么办》（中英双语），补充 GitHub 学生礼包回链。核对官方优惠条款、教育 FAQ、余额查询、续期、预算提醒与虚拟机停机计费；封面、桌面/手机预览、`pnpm check`、`pnpm build` 及 GitHub hosted CI（11 项单元测试、13 项 e2e 通过）完成。[正式文章](https://www.oiov.dev/blog/azure-for-students-credit)及封面于北京时间 10:15 验证，内容提交 `5b6b7f7`，Worker `156f92d2-125d-4c0b-945d-4af52819356d`，5 个 URL 已提交 IndexNow。主搜索说法：Azure 学生账户 100 美元、Azure for Students 续期 额度用完。来源与验证范围见 SOURCES.md 的 Q36 记录。
- [ ] **Q37｜Epic 官方限免怎么领取和确认入库**：待当日活动；只用官方商店活动，记录北京时间截止时间、领取地区和版本，演示素材不涉及登录别人的账号。
- [x] **Q38｜Cloudflare Workers 免费额度适合放哪些小工具**：已上线；2026-12-07 按优先排期完成《Cloudflare Workers 免费额度，拿来放个自己的小工具》。核对 Static Assets、Workers Free/Paid、KV、D1 与 R2 计费，交付完整时间戳转换页及配置；本地秒/毫秒、零、负数、非法输入与部署 dry-run 通过，完成封面、真实截图及桌面/手机预览。`pnpm check`、`pnpm build` 与 GitHub hosted CI（含 e2e）通过。[正式文章](https://www.oiov.dev/blog/cloudflare-workers-free-tool)及两张图片于北京时间 09:41 验证，内容提交 `b1412fb`；主搜索说法：Cloudflare Workers 免费额度、Workers 静态网站部署。来源、实测范围和部署版本见 SOURCES.md 的 Q38 记录。
- [x] **Q39｜常用 FFmpeg 命令：裁一段视频、转音频、压缩录屏**：已上线；2026-12-04 作为 Q06 服务不可用时的候补，完成《把视频压小再分享：几条用得上的 FFmpeg 命令》。自制样片验证裁剪、压缩和音轨复制，封面与桌面/手机预览完成，`pnpm check`、`pnpm build` 及 GitHub hosted CI 通过。[正式文章](https://www.oiov.dev/blog/ffmpeg-video-compress)与封面于北京时间 09:56 验证，内容提交 `d0edaf1`、移动端表格调整 `9584e21`；部署版本、来源与实测边界见 SOURCES.md 的 Q39 记录。主搜索说法：FFmpeg 视频压缩。
- [x] **Q40｜同时改两个功能，用 Git worktree 少切几次分支**：已上线；2026-12-02 完成正文、封面、临时仓库实测和桌面/手机预览，`pnpm check` 与 `pnpm build` 通过。[正式文章](https://www.oiov.dev/blog/git-worktree-parallel)与封面已验证，内容提交 `6578cbc`。主搜索说法：Git worktree 多分支并行开发；部署版本和时间见 SOURCES.md 的 Q40 记录。

## 旧文维护

- [x] **U01｜更新 `/blog/deploy-openwebui`**：已上线；2026-12-07 随 SEO P1 核对 `open-webui/open-webui` `v0.13.5` 与官方文档，重写 Docker Compose v2、`:main/:slim/:ollama` 选型、`uvx` 备选、Nginx WebSocket 反代、SQLite 备份重置与平滑更新，补齐结构化 FAQ 与内链。[正式文章](https://www.oiov.dev/blog/deploy-openwebui)于北京时间 11:03 验证，内容提交 `2ca8a05`，Worker 版本 `a96952e7-213e-4d8e-8ab1-f109dcfbf0ba`。
- [x] **U02｜更新 `/blog/deploy-umami-with-vercel-and-supabase`**：已上线；2026-12-07 随 SEO P1 核对 `umami-software/umami` `v3.5.1` 及 Vercel/Supabase 官方部署指南，更新为 `APP_SECRET`、`DATABASE_URL`（6543）+ `DIRECT_DATABASE_URL`（5432）防构建报错方案、同域反代与 Supabase 休眠提醒，补齐 FAQ 与内链。[正式文章](https://www.oiov.dev/blog/deploy-umami-with-vercel-and-supabase)于北京时间 11:03 验证，内容提交 `2ca8a05`，Worker 版本 `a96952e7-213e-4d8e-8ab1-f109dcfbf0ba`。
- [x] **U03｜更新 `/blog/deploy-vmail`**：已上线；2026-12-07 随 SEO P1 核对 `oiov/vmail` `v3.2.3` 仓库、Actions 教程与升级指南，将过时的 Turso + Remix + Vercel 方案完整更新为纯 Cloudflare Workers + D1 + Durable Objects 方案，覆盖 `pnpm setup:check && pnpm deploy`、GitHub Actions、OAuth/发件配置、RESTful API 与选型对比。[正式文章](https://www.oiov.dev/blog/deploy-vmail)于北京时间 11:03 验证，内容提交 `2ca8a05`，Worker 版本 `a96952e7-213e-4d8e-8ab1-f109dcfbf0ba`。
- [ ] **U04｜更新 `/blog/github-tools`**：逐个检查旧工具链接与功能，补入仍可用的官方入口；学生权益独立写 Q11，避免混成大杂烩。

## 用户指定文章

- [x] **P01｜CCMax AI 小铺订阅商品介绍与购买教程**：已上线；2026-12-05 按用户要求完成《ChatGPT、Claude 会员怎么充？我的 CCMax AI 小铺使用指南》。核对真实商品、起售价格、渠道与售后说明，加入概念封面和真实规格截图，完成桌面/手机预览；`pnpm check`、`pnpm build` 与 GitHub hosted CI（含 e2e）通过。[正式文章](https://www.oiov.dev/blog/ccmax-ai-subscription-guide)及两张图片于北京时间 15:33 验证，内容提交 `67060f7`。主搜索说法：ChatGPT Plus 代充、Claude Pro 充值、AI 订阅购买教程；资料、验证范围与部署版本见 SOURCES.md 的 P01 记录。
- [x] **P02｜换台电脑继续开发，.env 和 API Key 怎么同步？**：已上线；2026-12-06 按用户指定场景加发，整理密码管理器、集中式密钥服务、加密 Git、pass、chezmoi、Vercel 和加密文件同步七条路线。用 dotenvx 2.38.2、假变量和两个本地目录验证 Git 克隆后缺私钥失败、补回私钥成功；完成封面、桌面/手机预览及内链检查。`pnpm check`、`pnpm build` 和 GitHub hosted CI（check/build/e2e）通过。[正式文章](https://www.oiov.dev/blog/sync-dev-env-secrets)及封面于北京时间 11:04 验证，内容提交 `cde2682`；主搜索说法：跨设备同步环境变量、.env 密钥同步。来源、实测范围及部署版本见 SOURCES.md 的 P02 记录。
- [x] **P03｜CCMax AI 小铺代理交付手册**：已上线；2026-12-09 按用户提供的 17 页 PDF 整理，保留代理模式、分站设置、商品定价、售后和运营的原有结构，操作入口替换为 `shop.ccmax.dev`；核对当前后台的域名绑定等菜单，选用不含上游域名和私人信息的教程截图。`pnpm check`、`pnpm build`、桌面/手机预览及 GitHub hosted CI（check/build/e2e）通过。[正式文章](https://www.oiov.dev/blog/ccmax-agent-guide)与四张图片于北京时间 21:57–22:00 验证，内容提交 `5e8aae2`，Worker 版本 `d844d6b1-ba81-4b0d-959f-73a00d1180d3`，4 个相关 URL 已提交 IndexNow。来源与验证范围见 SOURCES.md 的 P03 记录。

## 每次日更的执行 TODO

1. 读仓库 `AGENTS.md`、`git status --short`、本站 `oiov-blog-content` 技能、本清单和来源表。确认日期，检查当天是否已有文章上线，避免重复发布。
2. 选择当天任务，核对站内同题文章；必要时改为更新旧文。论坛阅读包含首帖与相关后续回复，不把搜索摘要当作已经确认的步骤。
3. 获取官方文档/Release/许可/活动条款，记录当天版本、资格、价格及截止时间。需要实测的题目先用临时数据完成测试，再把状态推进到“待写”。
4. 按作者口吻写文，准备封面或真实操作图；正文不给读者看选题和编辑过程。免费活动短文必须能回答“谁能领、何时截止、领到什么、是否续费”。
5. 完成 `pnpm content:build`、适用的 `pnpm check` 与 `pnpm build`；预览桌面和手机，核对图片、链接和可读性。只改编辑清单时做文档检查即可。
6. 按用户于 2026-12-03 给出的本站持续授权，写作默认提交本次文件、推送 `origin/main`，并执行 `pnpm run deploy` 用 Wrangler 部署，不再逐次确认；明确要求草稿、只写本地或不发布时例外。检查正式域名正文与资源后，登记 slug、提交、版本和上线时间，再勾选任务。上线记录单独提交并推送；仅编辑记录变化无需再部署。遇到失败保持实际状态，不标为上线。
7. 记录没有验证的条件、过期来源与补充线索；有价值的新线索加入候补池。当天无法完成主文时记录具体原因，不自动用未核实的优惠稿补数量。

## 发布记录

| 日期 | 任务 | 正式地址 | 提交 | 状态 |
| --- | --- | --- | --- | --- |
| 2026-12-02 | 已有：美区 Apple ID 使用指南 | https://www.oiov.dev/blog/us-apple-id-guide | `b2460e8`（删除编辑说明） | 已上线 |
| 2026-12-02 | Q40：Git worktree 并行开发 | https://www.oiov.dev/blog/git-worktree-parallel | `6578cbc` | 已上线，22:35（北京时间）验证 |
| 2026-12-03 | Q11：GitHub 学生开发者礼包 | https://www.oiov.dev/blog/github-student-developer-pack | `e7171c6` | 已上线，10:29（北京时间）验证 |
| 2026-12-04 | Q39：FFmpeg 视频压缩与分享 | https://www.oiov.dev/blog/ffmpeg-video-compress | `d0edaf1`、`9584e21` | 已上线，09:56（北京时间）验证；Q06 不可用，候补补位 |
| 2026-12-05 | Q35：JetBrains 学生包、续期与毕业 | https://www.oiov.dev/blog/jetbrains-student-pack | `2fc6c48` | 已上线，10:01（北京时间）验证 |
| 2026-12-05 | P01：CCMax AI 小铺订阅商品与购买教程 | https://www.oiov.dev/blog/ccmax-ai-subscription-guide | `67060f7` | 已上线，15:33（北京时间）验证；用户指定加发 |
| 2026-12-06 | Q14：rclone crypt 加密与恢复 | https://www.oiov.dev/blog/rclone-crypt-restore | `8d5cbf6` | 已上线，10:29（北京时间）验证；Q13 环境未就绪，补位 |
| 2026-12-06 | P02：跨设备同步开发环境变量与密钥 | https://www.oiov.dev/blog/sync-dev-env-secrets | `cde2682` | 已上线，11:04（北京时间）验证；用户指定加发 |
| 2026-12-07 | Q38：Workers 免费额度与时间戳小工具 | https://www.oiov.dev/blog/cloudflare-workers-free-tool | `b1412fb` | 已上线，09:41（北京时间）验证 |
| 2026-12-07 | P1 旧文翻新（U01/U02/U03 + wr.do / vercel-proxy / sink-deploy） | https://www.oiov.dev/blog/deploy-openwebui 等 6 篇 | `2ca8a05` | 已上线，11:03（北京时间）验证；Worker `a96952e7-213e-4d8e-8ab1-f109dcfbf0ba`，14 个 URL 已提交 IndexNow |
| 2026-12-07 | OG 焕新 + P2 英文双语站上线（首批 9 篇核心英文指南） | https://www.oiov.dev/en/blog | `5094610` | 已上线，11:36（北京时间）验证；Worker `86d21b5a-e100-4566-bd9f-55e21ec09af5`，22 个 URL 已提交 IndexNow |
| 2026-12-08 | Q02：免费本地 PDF 合并、拆分与压缩方案（中英双语 + share-tools 内链） | https://www.oiov.dev/blog/free-local-pdf-tools | `dcf0e0a` | 已上线，10:06（北京时间）验证；Worker `ba911d3c-1185-4133-89c8-82b3f11e4b8e`，4 个 URL 已提交 IndexNow |
| 2026-12-09 | Q17：Uptime Kuma 网站监控、状态页与故障恢复通知（中英双语 + Open WebUI 回链） | https://www.oiov.dev/blog/uptime-kuma-status-page | `035bf66` | 已上线，11:19（北京时间）验证；Worker `b835a537-1551-4fb3-a429-f27ff026cf1c`，7 个 URL 已提交 IndexNow |
| 2026-12-09 | P03：CCMax AI 小铺代理交付手册 | https://www.oiov.dev/blog/ccmax-agent-guide | `5e8aae2` | 已上线，21:57–22:00（北京时间）验证；Worker `d844d6b1-ba81-4b0d-959f-73a00d1180d3`，4 个 URL 已提交 IndexNow |
| 2026-12-10 | Q36：Azure 学生账户领取、余额查询与续期（中英双语 + GitHub 学生包回链） | https://www.oiov.dev/blog/azure-for-students-credit | `5b6b7f7` | 已上线，10:15（北京时间）验证；Worker `156f92d2-125d-4c0b-945d-4af52819356d`，5 个 URL 已提交 IndexNow |
| 2026-12-12 | Q04：免费商用中文字体、真实样张与网页接入（中英双语 + share-tools 回链） | https://www.oiov.dev/blog/free-commercial-chinese-fonts | `4c90fc9` | 已上线，09:54（北京时间）验证；Worker `d9a87338-3db4-4cc9-97e0-270516e5ab20`，5 个 URL 已提交 IndexNow |

后续每次发布追加一行。文档排期本身不触发每日执行；接入可用的调度器后，任务入口是本文件与本站写作技能，不需要再复制一份选题池。
