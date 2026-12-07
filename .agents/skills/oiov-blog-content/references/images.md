# 配图与 Nbility API

## 复用配置

脚本从 `nbility-content/scripts/generate-article-art.py` 复制，保留请求与恢复逻辑，仅调整博客说明与默认凭据路径。以后更新两边时先比较脚本差异。

| 项目 | 值 |
|---|---|
| Base URL | `https://api.nbility.ai`，脚本拼接 `/v1` |
| 模型 | `gpt-image-2-5-sunburst` |
| 提交 | `POST /v1/images/generations`，`X-New-Api-Async-Task: true` |
| 查询 | `GET /v1/images/tasks/<task_id>` |
| API 质量 | 固定 `quality: "high"` |
| 默认尺寸 | `1536x1024`，主体适配文章页 16:9 裁切 |
| 输出编码 | WebP，最长边 2048，压缩质量 89 |
| 凭据 | 环境变量 `IMAGEN_KEY` 优先，其次为外层 `nbility/.env` |

本机默认凭据位置是 `~/Desktop/repos/new-api/nbility/.env`。迁移到其他机器时用 `--env-file` 指向自己的文件，或设置同名环境变量。复用现有文件读取凭据，技能与博客仓库只记录位置和变量名。

模型是否仍可用以写作当天的服务信息为准。这里只继承已有配置；实际请求成功后才能报告认证调用结果。

## 按内容选图

新文通常配一张封面；正文在截图或图解确实能帮助理解的位置放图。短更新可以只用现有截图，图的数量由文章决定。

封面与概念插图用现有 API；部署界面、配置结果和终端输出采用真实脱敏截图；精确的数据、流程和架构优先使用可核对的绘图与排版工具。读者据以操作的命令和参数放在正文代码块中。生成图用于示意，测试结果和真实产品界面用实际素材。

## Oiov 的视觉

每次准备配图先核对当前 `src/styles.css` 和 `src/config/website.ts`。当前浅色主题：奶油底 `#fff8e8`、暖白面 `#fffdf7`、近黑 `#171313`、明黄 `#ffd84a`、橙色 `#ff6038`，少量青色 `#56d2ee` 可作辅助。

用圆润、粗线条、有硬投影的小物件、贴纸或简洁编辑插画呼应网站。围绕文章的一个具体场景安排主体，重要内容放中间，缩略图仍能看清。一篇内保持配色与图形语言一致。文字保持少量短标签，图注和正文解释细节。

## 调用

需要能导入 Pillow 的 Python，其他依赖为标准库。把每张图的 `name`、`prompt`、`size` 写入仓库外的 JSON manifest，`name` 使用英文字母、数字和连字符，prompt 最长 1000 字符。每张图单独描述。

```json
[
  {
    "name": "cover",
    "prompt": "Editorial illustration for a personal developer blog about putting an idle domain to work with short links and temporary email. Show one friendly domain card connected to a short chain and an envelope, arranged like chunky paper stickers on a warm cream #fff8e8 background. Rounded heavy forms, near-black #171313 outlines, hard offset shadows, bright yellow #ffd84a and orange #ff6038 accents, a small cyan detail. One clear central relationship, generous breathing room, readable at thumbnail size and safe for a centered 16:9 crop. Use pictograms without text or logos.",
    "size": "1536x1024"
  }
]
```

从 `blog-mkfast/` 执行，先查看待提交内容：

```bash
python3 .agents/skills/oiov-blog-content/scripts/generate-article-art.py \
  --manifest /tmp/oiov-article-art.json \
  --out-dir public/article/ARTICLE-SLUG/images \
  --dry-run
```

实际配图时使用本篇唯一的私有状态目录：

```bash
python3 .agents/skills/oiov-blog-content/scripts/generate-article-art.py \
  --manifest /tmp/oiov-article-art.json \
  --out-dir public/article/ARTICLE-SLUG/images \
  --env-file "$HOME/Desktop/repos/new-api/nbility/.env" \
  --metadata-dir "$HOME/.cache/oiov-blog-art/ARTICLE-SLUG" \
  --workers 1
```

把示例 slug 换成本篇实际 slug。执行前确认输出文件名可用，检查已有状态。需要换地址或模型时显式传 `--base-url`、`--model`，与当前凭据对应。

## 续查与验图

脚本提交前落状态，有 task ID 就续查同一任务。查询或下载中断后，用原 manifest、模型、地址与状态目录恢复；POST 结果不明时先查服务端状态。保留状态便于确认收费任务，明确失败后再按原任务授权处理新提交。

同一状态目录只运行一个进程。已有图片会被跳过，使用独立目录区分文章。API 生成质量固定 high；CLI `--quality` 调整的是 WebP 编码质量。

生成后解码检查尺寸与文件大小，并实际看图：主题、裁切、文字、关系与正文一致后再引用。状态文件留在私有目录，只交付最终图片、alt 和必要图注。

## 体积与 LCP 预算

图片直接影响移动端 LCP（Largest Contentful Paint）和 Cloudflare Worker 静态资源体积：

- **格式优先 WebP**：封面图和正文截图统一优先 `.webp`（`cwebp -q 82` 或生图脚本默认 WebP 输出）；社交卡片 `/og.png` 保持 1200×630 的优化 PNG。
- **单图体积上限**：封面图目标 `< 150 KB`，正文高清截图目标 `< 250 KB`；遇到超过 `250 KB` 的 PNG 截图先转 WebP 再入库，不直接提交 1 MB 以上的原始 PNG。
- **准确 alt**：每张图写具体、描述画面的 `alt` 文本（不要留空或写“图片”），有助于图片搜索和无障碍阅读。
