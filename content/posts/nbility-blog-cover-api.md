---
{
  "title": "给博客配图这件事，我接上了 Nbility 生图 API",
  "slug": "nbility-blog-cover-api",
  "description": "用 Nbility 生图 API 给博客做封面：固定配色与构图，提交异步任务，保存 task_id，再把生成结果下载成自己的图片资源。附 cURL 示例和本篇封面的实际生成记录。",
  "publishedAt": "2026-12-02T00:56:00.000Z",
  "updatedAt": "2026-12-02T00:56:00.000Z",
  "categories": ["人工智能", "建站"],
  "cover": "/article/nbility-blog-cover-api/images/cover.webp"
}
---

博客迁回 Markdown 之后，我也把配图接进了写作流程：文章写好，给一段描述，通过 Nbility 生图 API 生成封面，下载、转成 WebP，和文章一起放进仓库。

本篇上面的封面就是这样来的。奶油底、黄色和橙色、粗线条，和博客现在的样子放在一起还挺搭。

[Nbility](https://nbility.ai) 是我在做的 AI API 网关，之前在这里写过[生图价格介绍](/blog/nbility-image)。这篇聊聊具体怎么拿它给自己的博客干活。

## 先把封面长什么样说清楚

我给这个博客定的封面方向很简单：奶油色背景、圆润的小物件、粗黑轮廓，再加黄色和橙色点缀。每篇换主体，保留这套配色和画法。

这次讲 API 生图，我选的主体就是笔记本、任务票、时钟和生成好的图片。它们能让人联想到“发出请求，等任务完成，取回图片”，缩成列表里的小封面也看得清。

提示词可以拆成四部分：

- **画什么**：一台笔记本发出画笔形状的任务票，经过时钟，得到一张风景插画。
- **用什么风格**：圆润贴纸、粗黑描边、硬投影，背景用 `#fff8e8`，点缀用 `#ffd84a` 和 `#ff6038`。
- **怎么摆**：主体放在中央横向区域，四周留白，方便封面裁成 16:9。
- **文字怎么处理**：这张只画物件，标题留给网页排版。

最后一条对博客封面挺省事。改文章标题时，图片还能继续用。

这次请求的是 `1536x1024`，博客会居中裁成 16:9。提前交代构图，比生成完发现重要内容被裁掉，再去补救方便。

## 用 cURL 提交一张封面

先在 [Nbility 控制台](https://nbility.ai/console) 创建 API Key，并确认 Key 所在分组可以使用目标模型。本篇实际使用的模型名是 `gpt-image-2-5-sunburst`，质量参数为 `high`，一次生成一张。

模型与分组价格可以在[当前价格页](https://nbility.ai/pricing)查看。调用前按你选的模型和分组确认费用。

下面用终端演示接口，依赖 `curl` 和 `jq`，命令按 Bash 写。先把 API Key 放进环境变量 `NBILITY_API_KEY`，再新建一个工作目录保存请求和任务记录；这些文件留在自己的电脑上，博客里只放最终图片。

把下面的 JSON 保存为 `request.json`。这里把本篇的提示词缩短了一些，你可以保留配色与构图描述，替换文章主题：

```json
{
  "model": "gpt-image-2-5-sunburst",
  "prompt": "Editorial illustration for a developer blog about generating covers through an image API. A chunky laptop sends a yellow paintbrush task ticket through an orange clock to a finished landscape illustration card. Cream #fff8e8 background, rounded sticker objects, heavy near-black #171313 outlines, hard offset shadows, yellow #ffd84a and orange #ff6038 accents. Keep important objects in the central horizontal band for a centered 16:9 crop. Generous breathing room. No text or logos.",
  "n": 1,
  "size": "1536x1024",
  "quality": "high",
  "response_format": "url"
}
```

然后提交：

```bash
curl --fail-with-body --silent --show-error --max-time 180 \
  https://api.nbility.ai/v1/images/generations \
  -H "Authorization: Bearer ${NBILITY_API_KEY:?请先设置 NBILITY_API_KEY}" \
  -H 'Content-Type: application/json' \
  -H 'X-New-Api-Async-Task: true' \
  --data-binary @request.json \
  --output submit.json
```

这里用完整请求地址 `https://api.nbility.ai/v1/images/generations`。如果你把地址拆成配置项，`/v1` 保留一份就行。

关键是 `X-New-Api-Async-Task: true`。根据 [Nbility 图片 API 文档](https://nbility.ai/docs/api/images)，加上这个请求头后，接口会先返回任务 ID，图片在后台生成。受理成功的结构如下，`task_xxx` 是示例值：

```json
{
  "code": "success",
  "message": "success",
  "data": {
    "task_id": "task_xxx",
    "status": "submitted"
  }
}
```

确认提交命令成功、`submit.json` 里有 `data.task_id` 后，再继续查询。这个文件要留着，后面恢复任务会用到。

## 拿到任务 ID，就沿着它继续查

在同一个工作目录里读取任务 ID，再查询状态：

```bash
TASK_ID="$(jq -er '.data.task_id // empty' submit.json)"

curl --fail-with-body --silent --show-error --max-time 60 \
  "https://api.nbility.ai/v1/images/tasks/${TASK_ID:?缺少任务 ID，请检查 submit.json}" \
  -H "Authorization: Bearer ${NBILITY_API_KEY:?请先设置 NBILITY_API_KEY}" \
  --output task.json

jq '.data | {status, progress, fail_reason}' task.json
```

遇到 `submitted`、`queued` 或 `in_progress`，隔一会儿再执行这条查询命令。我用的配图脚本每隔 15 秒查一次；这是脚本自己的间隔设置。

状态变成 `succeeded` 后，从 `data.image_urls` 或 `data.result_url` 取图片地址。如果是 `failed`，先看 `fail_reason` 和控制台任务记录，处理原因后再决定是否重新生成。

下载这一步只在任务成功、有图片地址后执行：

```bash
IMAGE_URL="$(jq -er '
  .data
  | select(.status == "succeeded")
  | (.image_urls[0] // .result_url // empty)
' task.json)"

curl --fail --silent --show-error --location --max-time 90 \
  --proto '=https' --proto-redir '=https' \
  "${IMAGE_URL:?任务尚未成功或没有图片地址，请检查 task.json}" \
  --output cover-original
```

下载请求只带图片地址。API Key 留给 Nbility 的生成和查询接口，下载图片用不到它。

这套流程里，我最想保留的就是 `task_id`。下载断了，可以重新下载；查询断了，可以继续查询。如果提交请求超时、连任务 ID 都没拿到，先去控制台查是否已经受理。重新发送生成请求会创建新任务，也会涉及新一次生成费用。

## 把图片变成博客自己的文件

拿到结果后，我会把图片转成 WebP，放到文章对应的资源目录。这样发布时，文章和图片可以一起走。

如果你用 Python 并安装了 Pillow，可以这样转换刚下载的文件：

```python
from PIL import Image

with Image.open("cover-original") as image:
    image.thumbnail((2048, 2048))
    image.convert("RGB").save(
        "cover.webp", "WEBP", quality=89, method=6
    )
```

API 里的 `quality: "high"` 控制生成质量，这里的 `quality=89` 控制 WebP 压缩，两者分开设置。

本站把成品放在：

```text
public/article/nbility-blog-cover-api/images/cover.webp
```

文章元信息引用这个公开路径：

```json
"cover": "/article/nbility-blog-cover-api/images/cover.webp"
```

这次实际只提交了一次生成任务，随后查到 `in_progress`、`succeeded`，下载并转成了上面的封面。最终图片是 `1536×1024`，WebP 文件约 82 KiB。

平时写文章，我用脚本把提交、保存任务 ID、续查和转换串起来。提示词跟着文章走，图片下载到固定目录，最后看一眼构图和裁切就能收工。

想先试试画面风格，也可以去 [Nbility 生图试验场](https://nbility.ai/playground?mode=image)；有了满意的提示词，再接到自己的博客脚本里。
