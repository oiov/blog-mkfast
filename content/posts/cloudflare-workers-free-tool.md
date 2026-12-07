---
{
  "title": "Cloudflare Workers 免费额度，拿来放个自己的小工具",
  "slug": "cloudflare-workers-free-tool",
  "description": "用 Cloudflare Workers 免费托管一个时间戳转换页，附完整代码和部署步骤。把静态资源、每天 10 万次 Worker 请求，以及 KV、D1、R2 的计费边界一起讲清楚。",
  "publishedAt": "2026-12-07T01:34:38.660Z",
  "categories": [
    "建站",
    "工具分享"
  ],
  "cover": "/article/cloudflare-workers-free-tool/images/cover.webp"
}
---

平时查日志，遇到一串时间戳，总要开个在线转换网站。有的页面塞满广告，有的连“秒”和“毫秒”都要找半天。这样的小工具，自己放一个就够了。

Cloudflare Workers 可以直接托管 HTML、CSS 和 JavaScript。**通过 Static Assets 直接交付的静态资源请求，免费且不限次数；执行 Worker 代码的请求，才需要看 Workers 的请求和 CPU 额度。** 时间戳转换恰好能在浏览器完成，适合拿来做第一个小项目。

下面这个页面可以把秒或毫秒时间戳同时转成 UTC 和北京时间，不用数据库、不调用外部 API。两个文件就能把项目配好。

## 免费额度，先看自己用的是哪一层

[Workers 当前计费页](https://developers.cloudflare.com/workers/platform/pricing/)列出的 Free 方案包含每天 **100,000 次 Worker 请求**，每次调用最多 **10 毫秒 CPU 时间**。请求额度按账户计算，每天 UTC 零点重置，也就是北京时间早上 8 点。

10 毫秒指代码实际占用 CPU 的时间，等待网络返回的时间不计入其中。轻量的参数校验、请求转发可以考虑 Worker；视频转码、压缩大文件这类任务，就别塞进这个免费限制里了。

这里最容易混的是静态资源：

| 你做的事 | 看哪一项额度 |
| --- | --- |
| 直接访问 Static Assets 中的 HTML、CSS、JS | 静态资源请求免费且不限次数，资源存储也不另收费 |
| 打开页面后，在浏览器里做时间戳、JSON 转换 | 消耗用户设备的计算资源，不执行服务端 Worker |
| 请求一个由 Worker 处理的 API，或者让服务端渲染页面 | 计入 Worker 请求和 CPU 用量 |
| 保存短链、写数据库、上传文件 | 另外核对 KV、D1、R2 等具体产品 |

这里说的免费静态请求，采用的是默认的静态资源交付方式。如果设置 `run_worker_first`，让请求先执行 Worker，或者另外启用 Workers Caching，就要按对应规则计量。[Static Assets 计费说明](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)专门解释了前者；Workers 计费页也单列了缓存请求的规则。

免费层同样有文件限制：[当前每个 Worker 版本最多 20,000 个静态文件，单文件最大 25 MiB](https://developers.cloudflare.com/workers/platform/limits/#static-assets)。放小工具和作品集很宽裕，大文件下载站另选合适的存储。

## 两个文件，做一个时间戳转换页

准备好 Node.js 和 npm，新建一个空目录。下面的终端命令适用于 macOS、Linux 的常用 Shell，Windows 可以在 PowerShell 里逐行执行对应的建目录和安装命令。

```bash
mkdir my-time-tool
cd my-time-tool
npm init -y
npm install -D wrangler@4
mkdir public
```

目录最后是这样：

```text
my-time-tool/
  public/
    index.html
  wrangler.jsonc
  package.json
  package-lock.json
```

在根目录创建 `wrangler.jsonc`：

```jsonc
{
  "name": "my-time-tool",
  "compatibility_date": "2026-12-01",
  "workers_dev": true,
  "assets": { "directory": "./public" }
}
```

`assets.directory` 指向要上传的目录。这次全部使用静态文件，因此不需要 `main` 入口，也不用加数据库绑定或 Worker 脚本。`workers_dev: true` 让项目可以使用 Cloudflare 提供的子域名，域名购买和自定义域名绑定可以之后再考虑。

把下面的完整内容保存成 `public/index.html`：

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>时间戳转换</title>
<style>
  * { box-sizing: border-box; }
  body { max-width: 640px; margin: 64px auto; padding: 20px;
    background: #fff8e8; color: #171313; font: 18px/1.7 system-ui; }
  input, select, button { padding: 10px; font: inherit; max-width: 100%; }
  input { width: 100%; }
  button { background: #ffd84a; cursor: pointer; }
  pre { white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
<h1>时间戳转换</h1>
<p>输入 Unix 时间戳，同时查看 UTC 和北京时间。</p>
<form id="form">
  <label for="stamp">时间戳</label>
  <input id="stamp" value="1704067200" inputmode="numeric" required>
  <p>
    <label for="unit">单位</label>
    <select id="unit">
      <option value="1000">秒</option>
      <option value="1">毫秒</option>
    </select>
    <button type="submit">转换</button>
  </p>
</form>
<pre id="result" role="status" aria-live="polite"></pre>
<script>
  const form = document.querySelector('#form');
  const stamp = document.querySelector('#stamp');
  const unit = document.querySelector('#unit');
  const result = document.querySelector('#result');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const raw = stamp.value.trim();
    const milliseconds = Number(raw) * Number(unit.value);
    const date = new Date(milliseconds);
    if (!/^-?\d+$/.test(raw) || !Number.isSafeInteger(milliseconds)
        || Number.isNaN(date.getTime())) {
      result.textContent = '请输入有效范围内的整数时间戳。';
      return;
    }
    const beijing = new Intl.DateTimeFormat('zh-CN', {
      timeZone: 'Asia/Shanghai', dateStyle: 'medium', timeStyle: 'long'
    }).format(date);
    result.textContent = `UTC：${date.toISOString()}\n北京时间：${beijing}`;
  });
</script>
</html>
```

页面明确选择秒或毫秒，省掉自动猜单位的歧义。北京时间固定使用 `Asia/Shanghai`，所以浏览器在其他时区打开，也会显示同一份北京时间。结果通过 `textContent` 写回页面。

这份代码没有发送输入数据的网络请求。打开页面后，转换过程都在当前浏览器里完成。

## 先在本地试，再部署到自己的账号

在项目根目录运行：

```bash
npx wrangler dev
```

打开终端打印的本地地址。输入 `1704067200`、单位选择“秒”，点击转换，应看到：

```text
UTC：2024-01-01T00:00:00.000Z
北京时间：2024年1月1日 GMT+8 08:00:00
```

再把输入改成 `1704067200000`，单位选择“毫秒”，结果相同。不同浏览器对中文日期的标点和排列可能略有区别，重点看日期、时刻与时区。

![本地时间戳转换页，毫秒输入转换为 UTC 和北京时间](/article/cloudflare-workers-free-tool/images/demo.png)

我在 Mac 上用 Wrangler 4.170.0 跑了这份配置和页面，验证了秒、毫秒、零、负数以及非法输入，静态资源的部署 dry-run 也通过了。上图是本地页面的实际效果。

确认本地能用，再登录并部署到你自己的 Cloudflare 账号：

```bash
npx wrangler login
npx wrangler deploy
```

登录时选择自己的账号，确认使用的是 **Workers Free**。[Workers 官网](https://workers.cloudflare.com/)提供无需信用卡的免费起步入口，这份项目不需要开通 Workers Paid 或其他存储服务。普通账号即可按免费方案开始使用，无需学生身份或限时领取。如果账号原本已经订阅 Workers Paid，仍按该账户的付费方案计费；当前 Paid 最低费用为每月 5 美元，网站的 Free、Pro 套餐和 Workers 开发者套餐也要分别看。

部署完成后，终端会给出类似下面的地址：

```text
https://my-time-tool.<你的子域名>.workers.dev
```

首次使用时，如果账号还没有设置 `workers.dev` 子域名，按提示到控制台配置。打开部署输出的真实地址，把刚才两组输入再试一次，就有了自己的转换页。`workers.dev` 在目标网络中的可访问性需要实际打开确认；需要面向特定地区长期使用时，再评估自己的域名和访问情况。

## 两个容易卡住的地方

**提示兼容日期太新。** `compatibility_date` 是选择运行时行为的日期。我最初填当天日期时，本地 workerd 提示只支持到前一天，服务没有启动。上面的 `2026-12-01` 已在这次环境验证通过；遇到同类提示，先更新 Wrangler，或选择本地运行时支持的日期。项目运行稳定后，再结合[兼容日期说明](https://developers.cloudflare.com/workers/configuration/compatibility-dates/)更新。

**部署后看到 404。** 先检查运行命令的目录、`assets.directory` 和 `public/index.html` 的位置。这份配置没有服务端路由，访问不存在的路径会返回 404。修改页面后重新执行 `npx wrangler deploy`，刷新部署地址即可检查新版本。

## 想继续加功能，按需要加服务

JSON 格式化、Base64 编解码、Markdown 预览，都可以沿用这套思路：静态页面负责界面，计算在浏览器完成。先做一个自己真会收藏的小工具，比一开始就接登录、数据库省事。

需要接外部 API 时，再增加 Worker 路由，把 API Key 放进服务端 Secret。前端 JavaScript 会被访问者下载，不能用它保管私钥。多台电脑开发时的密钥安排，可以接着看[环境变量与 API Key 同步方案](/blog/sync-dev-env-secrets)。

需要保存数据时，分别看这些产品的用途与计费：

- [Workers KV](https://developers.cloudflare.com/kv/platform/pricing/)适合键值数据，读取、写入、列举、删除和存储都有各自的额度。一次网页访问里读写多次，会消耗多次操作额度。
- [D1](https://developers.cloudflare.com/d1/platform/pricing/)适合 SQL 数据，按扫描和写入的行数、存储等计量。查询返回一行，也可能扫描更多行。
- [R2](https://developers.cloudflare.com/r2/pricing/)适合文件对象，存储量、A 类和 B 类操作分别计费。免费出网不等于所有操作和存储都免费，启用前把计费与付款设置看完。

Free 账户用完 Worker 每日请求额度后，会受限并报错；它不会因为这次请求超额就自动变成 Paid。已经在 Paid 上的账户则有最低月费和超额计费规则，不能套用免费层的停用逻辑。

做完这个时间戳页面后，我会先把地址放进浏览器书签。下一次查日志，点开自己的小工具就能用；真有第二个经常用的转换功能，再往页面上加。
