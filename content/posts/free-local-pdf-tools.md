---
{
  "title": "合并、拆分、压缩 PDF 不用充会员：Stirling PDF 与本地免费方案",
  "slug": "free-local-pdf-tools",
  "description": "用 Stirling PDF 离线版、Docker 自托管和 Poppler + Ghostscript 本地免费合并、拆分、压缩 PDF，附实测数据与免费边界。",
  "publishedAt": "2026-12-08T01:49:00.000Z",
  "updatedAt": "2026-12-08T01:49:00.000Z",
  "categories": ["工具分享"],
  "cover": "/article/free-local-pdf-tools/images/cover.webp",
  "faq": [
    {
      "question": "Stirling PDF 是完全免费开源的吗，哪些功能会开始计费？",
      "answer": "Stirling PDF v3.5.0 采用 Open-core 许可。桌面端和网页端里超过 100 项手动 PDF 工具（包含合并、拆分、压缩、页面重排与 48 种格式转换）在 Free、Team 和 Enterprise 方案中全部免费，不消耗额度。每月 1,000 次免费 credits 只针对 Automate/Pipelines、AI 助手、REST API 与 MCP 调用；用户数量上，Free 方案在 Stirling Cloud 限 1 人，自托管服务器最多支持 5 人。"
    },
    {
      "question": "Stirling PDF 桌面版选 Local Only，还会把文件上传到云端吗？",
      "answer": "不会。首次打开桌面版选择“Continue without signing in”（Local Only）后，所有本地支持的工具都在自己电脑上运行；依赖服务器算力的工具（如 OCR、Office/HTML 转 PDF、PDF 转 Word、AI 助手、Pipelines）会显示云图标并直接禁止运行，不会静默上传文件。"
    },
    {
      "question": "为什么用 Ghostscript 的 /ebook 预设压缩 200 DPI 扫描件，体积反而变大了？",
      "answer": "Ghostscript 默认的 ColorImageDownsampleThreshold 为 1.5。/ebook 预设的目标分辨率是 150 DPI，只有当原图高于 150 × 1.5 = 225 DPI 时才会降采样。对 200 DPI 扫描件直接跑默认 /ebook 不会缩放像素，重新封装反而多出几 KB；加上 -dColorImageDownsampleThreshold=1.0 和 -dGrayImageDownsampleThreshold=1.0 就能压到 150 DPI。"
    },
    {
      "question": "不想装 Docker 也不想敲命令，有没有更轻的免费离线替代？",
      "answer": "只要图形界面做合并、拆分、旋转和裁剪，Windows 与 Linux 可以直接从 GitHub 官方仓库下载开源的 PDF Arranger（GPL-3.0）；Windows 上还可以用官方个人与商业均免费的离线套件 PDF24 Creator。如果只是临时检查非敏感附件的大小与格式，也可以先在浏览器里用 AttachReady 做本地预检。"
    }
  ]
}
---

本地免费处理 PDF 不用充会员：图形界面装 [Stirling PDF](https://github.com/Stirling-Tools/Stirling-PDF)，终端用 Poppler 和 Ghostscript。

思路和之前写过的 [FFmpeg 本地压缩视频](/blog/ffmpeg-video-compress) 一样——优先让文件留在自己硬盘上，既省掉月付订阅，也避开上传合同、证件或报价单的隐私顾虑。

这次我在 macOS Apple Silicon 上用 Poppler `24.11.0` 和 Ghostscript `10.04.0` 跑了一组包含矢量文字和 300 DPI / 200 DPI 扫描图的测试样本：合并与抽页保留了完整可复制的文字层，`-dPDFSETTINGS=/ebook` 把 2.27 MiB 的 5 页混合文档压到 **316.8 KiB（减小 86.4%）**；同时也复现并解决了一个常见坑——200 DPI 扫描件跑默认 `/ebook` 根本不会压缩，加上降采样阈值参数后才把体积压掉 **63.4%**。

## 先按场景挑一条免费路线

不同系统和习惯适合的工具不一样，先对照下面这张表选一个顺手的就行：

| 方案 | 支持系统 | 文件是否离机 | 适合做什么 | 当前免费边界与许可 |
| --- | --- | --- | --- | --- |
| **Stirling PDF 桌面版（Local Only）** | macOS、Windows、Linux | 留在本机 | 合并、拆分、重排、旋转、常规压缩、图片互转 | 手动工具全免费；需云端引擎的工具被禁用；Open-core（核心 MIT） |
| **Stirling PDF Docker 自托管** | Linux / macOS / Windows Docker | 留在自有服务器 | 补全 OCR、Office 转 PDF、PDF 转 Word、5 人内共享 | 官方 Free 方案全手动免费 + 1,000 credits/月自动化额度，限 5 用户 |
| **Poppler + Ghostscript 命令行** | macOS、Linux、Windows | 留在本机 | 一条命令批量合并、按页提取、精确控制压缩 DPI | 开源命令行工具，无账号和额度限制 |
| **PDF Arranger** | Windows、Linux | 留在本机 | 拖拽合并、删页、旋转、手动裁切页面 | GPL-3.0 开源免费 |
| **PDF24 Creator** | Windows | 留在本机 | Windows 离线全套 PDF 桌面工具箱 | 官方标明个人与商业免费 |

只是偶尔合几份报销单、拆几页合同，装一个 Stirling PDF 桌面版或 PDF Arranger 最省事；如果手里本来就有 VPS 或 NAS 跑容器（类似[自建 Open WebUI](/blog/deploy-openwebui)），再把 Stirling PDF 的 Docker 版放上去补齐 OCR 和 Office 转换。

## Stirling PDF：桌面离线、Docker 自托管与免费边界

Stirling PDF 当前版本是 **`v3.5.0`**（2026-11-22 发布），官网文档把“哪些留在本地、哪些要连服务器、哪些要付费”拆得比较清楚。

### 桌面版怎么保证文件不离开电脑

从 [GitHub Releases](https://github.com/Stirling-Tools/Stirling-PDF/releases) 下载对应系统的官方安装包（macOS 为 `Stirling-PDF-macos-universal.dmg`，Windows 提供 x64 MSI 与 ARM64 `.exe`，Linux 提供 `.AppImage`、`.deb`、`.rpm`），或按 [桌面安装文档](https://docs.stirlingpdf.com/Desktop/Install/) 用包管理器安装：

```bash
# macOS (Homebrew)
brew tap stirling-tools/stirling-pdf
brew install --cask stirling-pdf

# Windows (winget)
winget install StirlingTools.StirlingPDF
```

安装后首次打开，在连接模式页面选 **`Continue without signing in`（Local Only）**。按 [官方连接模式文档](https://docs.stirlingpdf.com/Desktop/Connection-Modes/) 与 [工具运行位置说明](https://docs.stirlingpdf.com/Desktop/Where-Tools-Run/)：

- **Local Only**：免注册、免登录，合并（支持按文件名自动建书签、移除原有签名）、按页码/书签/大小拆分、页面重排/删页/旋转/裁剪，以及常规压缩都在本机执行。必须依赖服务器后端的工具——包括 OCR、自动纠偏、Office/HTML/电子书/邮件转 PDF、PDF 转 Word/PPT/HTML/Markdown/PDF/A、文档修复、压缩中的“图片转线条画”、AI 助手和 Pipelines——都会带云图标且直接阻止运行，不会偷偷上传。
- **Stirling Cloud**：本地能跑的留在本地，其余上传到 Stirling 的 AWS 节点处理。涉及身份证、合同或财务文件时避开这个模式。
- **Self-Hosted**：连到自己搭建的 Stirling PDF 实例，所有工具都在自有服务器上运行，离线时回退本地能力。

另外按官方 FAQ 说明，Stirling PDF **不支持去除文档已有水印**；处理纯图片扫描件时，如果既想搜字又想压体积，官方建议先做 OCR 再压缩。

### Docker 自托管配置（含内存档位与登录）

如果要在自己的 Linux 服务器或本机 Docker 上跑完整功能，先按机器内存选镜像标签（见 [Stirling PDF Docker 文档](https://docs.stirlingpdf.com/Server/Install/Docker/)）：

- `3.5.0` / `latest`（建议 **4 GB 内存**）：默认完整版，带登录管理和 LibreOffice、Tesseract、OCRmyPDF、Ghostscript、QPDF、ImageMagick、WeasyPrint、Calibre 等转换与 OCR 依赖。
- `latest-fat`（建议 **6 GB+ 内存**）：在完整版基础上附带默认关闭的本地 AI 引擎。
- `latest-ultra-lite`（建议 **2 GB 内存**）：不含用户登录管理，也没有 OCR 和 Office/HTML/电子书转换，只保留基础 PDF 操作。

官方提供的 `compose.yaml` 结构如下（自建时建议固定版本号如 `3.5.0`，避免拉新镜像时意外升级）：

```yaml
services:
  stirling-pdf:
    image: docker.stirlingpdf.com/stirlingtools/stirling-pdf:3.5.0
    container_name: stirling-pdf
    ports:
      - '8080:8080'
    volumes:
      - ./stirling-data/configs:/configs
      - ./stirling-data/logs:/logs
      - ./stirling-data/customFiles:/customFiles
      - ./stirling-data/pipeline:/pipeline
      - ./stirling-data/storage:/storage
      - ./stirling-data/tessdata:/usr/share/tessdata
    mem_limit: 4g
    restart: unless-stopped
```

如果 `docker.stirlingpdf.com` 拉取速度慢，官方同时维护了 Docker Hub（`stirlingtools/stirling-pdf:3.5.0`）和 GHCR（`ghcr.io/stirling-tools/stirling-pdf:3.5.0`），三个源都支持 `amd64` 和 `arm64`。其中 `/configs` 和 `/storage` 必须持久化挂载。

按 [登录与安全文档](https://docs.stirlingpdf.com/Server/Security/Sign-in-and-Security/)，带登录功能的镜像在空库首次启动时会自动创建管理员账号 `admin`、初始密码 `stirling`，进入不可跳过的初始化向导修改密码；也可以在首次启动前通过环境变量 `SECURITY_INITIALLOGIN_USERNAME` 和 `SECURITY_INITIALLOGIN_PASSWORD` 预设管理员，或者在纯内网单人环境里用 `SECURITY_ENABLELOGIN=false` 关闭登录。如果改走无容器的 JAR 启动方式，当前版本要求 **Java 25** 运行时。

### 免费和付费的分界线在哪

对照 [Stirling 定价页](https://stirling.com/pricing)、[自托管许可文档](https://docs.stirlingpdf.com/Server/Licensing/Plans-and-Licences/) 和 [云端计费文档](https://docs.stirlingpdf.com/Cloud/Plans-and-Billing/)，日常个人和小团队主要看三条规则：

- **手动工具全部免费**：Free、Team、Enterprise 三个档位里，界面手动点击运行的 100 多项 PDF 工具（含 48 种格式转换）全部免费且不扣额度；即使当月自动化额度用光，手动合并、拆分、压缩照样能用。
- **每月 1,000 credits 只扣自动化**：Free 方案（`$0/月`）包含每月 1,000 个 automation credits，仅在触发 Automate/Pipelines 流水线、AI 助手、REST API 或 MCP 调用时消耗（常规按 1 个文件计 1 credit）。
- **Free 方案限制用户数**：Stirling Cloud 免费版限 1 人，自托管服务器免费版最多支持 **5 名用户**（已包含 OAuth2/OIDC 单点登录与证书签名）。超过 5 人，或需要外置数据库、集群、S3/DB 静态加密、Prometheus 指标时，才对应年付 `$1/用户/月` 的 Team 方案或 Enterprise 许可。

项目采用 Open-core 许可（仓库根目录 `LICENSE` 注明除 `app/proprietary/`、`app/saas/`、`engine/`、`frontend/src/editor/{proprietary,desktop,saas,cloud}/`、`frontend/src/processor/` 之外为 MIT）。

> 本机演示环境未启动 Docker daemon 与 Java 25 运行时，以上 Stirling PDF 安装包、运行模式、Docker 镜像档位与许可规则均对照 2026 年 12 月官方仓库与文档整理，实际容器部署前可先核对对应版本 Release 说明。

## 命令行零容器实测：Poppler + Ghostscript

如果不想装客户端，也不想为了几个 PDF 起 Docker，终端里两个开源老工具配合起来更快：**[Poppler](https://poppler.freedesktop.org/)** 负责合并、拆页和结构检查，**[Ghostscript](https://ghostscript.com/)** 负责图片降采样压缩。

macOS 通过 Homebrew 安装（对应 [poppler](https://formulae.brew.sh/formula/poppler) 和 [ghostscript](https://formulae.brew.sh/formula/ghostscript)）：

```bash
brew install poppler ghostscript
```

Debian / Ubuntu 安装对应软件包：

```bash
sudo apt update && sudo apt install -y poppler-utils ghostscript
```

Windows 可以通过 Scoop 或 Chocolatey 安装 `poppler` 与 `ghostscript`，下面命令中的参数一致（PowerShell 把行尾 `\` 换成反引号 `` ` `` 或合并成一行）。

先看一眼安装是否正常：

```bash
pdfinfo -v
gs --version
```

下面所有输出数据，都是在 **macOS Apple Silicon，Poppler `24.11.0` + Ghostscript `10.04.0`** 上跑出的实测结果。我自制了两份包含矢量文字与 300 DPI 模拟扫描图的测试样本：`part-a.pdf`（1 页矢量文字 + 2 页 300 DPI 扫描图，**1.50 MiB**）和 `part-b.pdf`（1 页矢量文字 + 1 页 300 DPI 扫描图，**0.77 MiB**）。

### 合并 PDF：`pdfunite`

把输入文件按顺序排在前面，最后一个参数写输出文件名：

```bash
pdfunite "part-a.pdf" "part-b.pdf" "merged.pdf"
```

用 `pdfinfo`、`pdftotext` 和 `pdfimages -list` 校验：`merged.pdf` 共 **5 页**，体积 **2,379,558 字节（2.27 MiB）**。原来的两段矢量文字（第 1 页 `OIOV-DEMO-2026-01` 和第 4 页 `STIRLING-LOCAL-VERIFY-OK`）完整保留，3 张扫描图原样保持 `2481×3507`（300 DPI），没有二次压缩损画质。

### 拆分与提取指定页：`pdfseparate`

先用 `pdfseparate` 切出需要的页码范围，比如只要合并文件的第 2 到第 4 页：

```bash
mkdir -p split
pdfseparate -f 2 -l 4 "merged.pdf" "split/page-%d.pdf"
```

-f 是起始页，-l 是结束页，`%d` 会按页码自动命名。如果希望把拆出来的 `page-2.pdf`、`page-3.pdf`、`page-4.pdf` 再合回一份 3 页文件，紧接着跑一次 `pdfunite`：

```bash
pdfunite "split/page-2.pdf" "split/page-3.pdf" "split/page-4.pdf" "extracted-2-4.pdf"
```

实测得到的 `extracted-2-4.pdf` 共 **3 页（1.50 MiB）**，其中原第 4 页的矢量文字层依然可以正常选中复制，前两页扫描图也未重编码。要把整份文件按单页彻底拆散，去掉 `-f` 和 `-l` 即可。

### 压缩 PDF：`gs` 三档预设与 200 DPI 踩坑

Ghostscript 压缩 PDF 时会保留矢量文字，主要通过降低内嵌位图的分辨率和重新压缩 JPEG 来瘦身。常用的三档预设写法如下：

```bash
# 1) 打印留档（300 DPI）
gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/printer \
  -dNOPAUSE -dQUIET -dBATCH -sOutputFile="compressed-printer.pdf" "merged.pdf"

# 2) 邮件与日常传阅（150 DPI，建议优先试这一档）
gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/ebook \
  -dNOPAUSE -dQUIET -dBATCH -sOutputFile="compressed-ebook.pdf" "merged.pdf"

# 3) 极限体积（72 DPI，图会变糊）
gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/screen \
  -dNOPAUSE -dQUIET -dBATCH -sOutputFile="compressed-screen.pdf" "merged.pdf"
```

在同一份 5 页混合文档（2.27 MiB）上的实测对比：

| 命令 / 预设 | 目标图像 DPI | 实测体积 | 体积变化 | 图像像素与文字层检查 |
| --- | --- | --- | --- | --- |
| 原合并文件 `merged.pdf` | 300 DPI | 2,379,558 B（2.27 MiB） | 基线 | 3 张扫描图 `2481×3507`；文字层完整 |
| `-dPDFSETTINGS=/printer` | 300 DPI | 2,392,302 B（2.28 MiB） | **+0.5%** | 原图已是 300 DPI，重写加 ICC 反而多 12 KiB |
| `-dPDFSETTINGS=/ebook` | 150 DPI | 324,434 B（316.8 KiB） | **-86.4%** | 图片降至 `1240×1753`（150 DPI）；文字可复制 |
| `-dPDFSETTINGS=/screen` | 72 DPI | 112,606 B（110.0 KiB） | **-95.3%** | 图片降至 `595×841`（72 DPI）；文字仍在但图片发糊 |

这里藏着一个很容易浪费时间的坑：**拿到 200 DPI 的扫描件，直接套默认 `-dPDFSETTINGS=/ebook` 往往一点都压不小。**

查 [Ghostscript 矢量设备文档](https://ghostscript.readthedocs.io/en/latest/VectorDevices.html) 就能找到原因：`/ebook` 的目标图像分辨率虽然是 `150 DPI`，但默认的降采样阈值参数 `ColorImageDownsampleThreshold` 是 `1.5`，也就是只有图片分辨率高于 `150 × 1.5 = 225 DPI` 才会触发降采样。200 DPI 扫描件卡在阈值下面，Ghostscript 直接放过像素，只重写了一遍 PDF 结构。

我单独造了一份 2 页 **200 DPI 扫描件（753,708 B，736.0 KiB）** 实测验证：

- 直接跑默认 `/ebook`：输出 **755,448 B（737.7 KiB）**，不仅没压小还胖了 1.7 KiB，`pdfimages -list` 里像素原封不动仍是 `1654×2338`（200 DPI）。
- 把三类图像的降采样阈值都显式改成 `1.0` 再跑 `/ebook`：输出立刻降到 **275,562 B（269.1 KiB，减小 63.4%）**，两张扫描图顺利降到 `1240×1753`（150 DPI）。

对应命令直接收藏备用：

```bash
gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/ebook \
  -dColorImageDownsampleThreshold=1.0 \
  -dGrayImageDownsampleThreshold=1.0 \
  -dMonoImageDownsampleThreshold=1.0 \
  -dNOPAUSE -dQUIET -dBATCH \
  -sOutputFile="compressed-150dpi.pdf" "scan-200dpi.pdf"
```

压缩前记得先保留原件，压完用阅读器或 `pdftoppm -png` 抽看一两页，确认公章、手写签名和表格小字还清楚再外发。纯矢量文字为主的 PDF 本身没有多少位图可降采样，这类文件跑完后变化小属于正常现象。

## 两个更轻的离线 GUI，以及临时附件预检

如果不想敲终端，又嫌 Stirling PDF 功能太全、安装包偏重，按系统看这两个单机软件：

- **PDF Arranger（Windows / Linux，开源）**：基于 `pikepdf` 的轻量页面编辑工具，当前版本 **`v1.14.0`**（2026-05-23 发布），GPL-3.0 协议。拖拽就能完成多文件合并、调换页序、删空白页、旋转和手动裁边。下载务必直接进 [PDF Arranger GitHub 仓库](https://github.com/pdfarranger/pdfarranger)，搜索结果里某些 `.com` 同名域只是停放广告页。
- **PDF24 Creator（Windows 离线免费）**：当前版本 **`11.36.1`**（2026-11-27 发布），在 [PDF24 官方下载页](https://tools.pdf24.org/en/creator) 标明个人和商业均可免费使用。它把合并、拆分、压缩、页面排序和虚拟打印全部装在本地桌面端，文件不上传服务器；非 Windows 系统目前只提供在线网页版，不包含离线客户端。

另外，有时卡住你的并不只是“怎么压缩”，而是上传表单卡着“单个文件不能超过 200 KB”或者格式报错，自己甚至不知道超在哪。遇到不含隐私信息的普通材料，可以先用之前整理的[工具网站分享](/blog/share-tools)里的 AttachReady 在浏览器本地做一遍预检，看清体积与格式再决定用哪一档压；反过来，手头攒了一堆需要长期留档的原始高清合同扫描件，压缩发完之后想把原件安心存进网盘，可以接上 [rclone crypt 加密备份与恢复](/blog/rclone-crypt-restore)，本地加好密再同步上去。
