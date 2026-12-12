---
{
  "title": "免费商用中文字体，做网站和封面先收好这三款",
  "slug": "free-commercial-chinese-fonts",
  "description": "思源黑体、思源宋体和得意黑，分别适合正文、文章排版和封面标题。整理官方下载、真实样张、安装与网页接入方法，把商用、字体文件交付和许可保存一起讲清。",
  "publishedAt": "2026-12-12T01:36:02.000Z",
  "categories": ["工具分享", "建站"],
  "cover": "/article/free-commercial-chinese-fonts/images/cover.webp",
  "faq": [
    {
      "question": "字体装好了，PPT 或剪辑软件的菜单里为什么还找不到？",
      "answer": "先完全退出并重新打开软件，再同时搜索中文名和英文字族名，例如得意黑与 Smiley Sans。确认装的是解压后的 OTF 或 TTF，安装在当前使用的系统账户下；只把文件放进素材目录，不等于已安装。部分在线编辑器使用自己的字体库，需要按该产品的规则上传字体。"
    },
    {
      "question": "照着写了 @font-face，网页为什么仍显示系统字体？",
      "answer": "打开开发者工具的 Network 面板，检查字体 URL 是否返回真实的字体文件。有些站点会把不存在的字体路径也重写成状态为 200 的 HTML 页面；再检查 CSS 的 font-family 名称是否一致，以及控制台是否有字体解码或跨域错误。安装在你电脑里的字体也不会自动安装到访客设备上。"
    }
  ]
}
---

做网站和封面，可以先收好思源黑体、思源宋体和得意黑。三款官方字体都采用 **SIL Open Font License 1.1**，允许商业使用，也能用于网页嵌入；交付字体文件时，保留对应版权声明和许可。

我会把它们分成三个用途：思源黑体负责清楚地显示信息，思源宋体给文章和海报一点书页感，得意黑拿来做醒目的短标题。先用这三款做出一张封面或一个页面，已经有不少搭配空间。

## 先看同一句话，换字体是什么样

下面是我在 macOS 的 Chromium 浏览器里，用官方文件实际渲染的样张。三行都是 400 字重，思源黑体与思源宋体使用中国大陆地区子集 Regular，得意黑使用官方 Oblique 文件。

![思源黑体、思源宋体与得意黑，用相同中文标题、英文字母、数字和标点渲染的对比样张](/article/free-commercial-chinese-fonts/images/font-comparison.webp)

思源黑体的笔画粗细比较均匀，适合按钮、说明和正文。思源宋体的横竖粗细变化更明显，放大后很容易看出区别。得意黑的字身偏窄，自带倾斜，短标题会更活泼。

选字体时，把自己的标题、价格、英文名和标点一起放进去看。只看一个“字”很漂亮，换成完整标题后，行宽和节奏可能就不合适了。

## 三款字体，从哪里下原版

### 思源黑体：网站和日常排版先从它开始

[思源黑体官方下载页](https://github.com/adobe-fonts/source-han-sans/tree/release)把不同语言、字重和文件格式分开列好了。当前官方 Release 是 **2.005R**。

只做简体中文，想省掉选包时间，可以找 **Region-specific Subset OTFs → China（中国）**。官方也把地区子集推荐给不确定该选哪种格式的人。先装 Regular，需要更醒目的标题再加 Bold。

这里有个容易选混的地方：**SC** 是以简体中文字形为默认、仍保留完整字符覆盖的语言版本；**CN** 是中国大陆地区子集。做繁体、多语言或需要更多字符时，按下载页说明选择对应地区或完整版本。字体文件更大，未必是选错了。

### 思源宋体：文章、读书卡片和偏安静的封面

[思源宋体官方下载页](https://github.com/adobe-fonts/source-han-serif/tree/release)的结构和思源黑体类似，当前官方 Release 是 **2.003R**。简体中文日常使用，同样可以从 China 地区子集的 Regular 开始。

我会优先把它用在文章标题、引文、读书卡片和留白多一点的海报上。正文也可以试，不过要连着读几段，看看当前屏幕、字号和行距下是否舒服。字号缩得太小，宋体的细笔画就不容易看清了。

### 得意黑：给封面留一句醒目的话

[得意黑官方仓库](https://github.com/atelier-anchor/smiley-sans)提供说明和许可，安装包从 [Releases](https://github.com/atelier-anchor/smiley-sans/releases) 下载，当前版本为 **v2.0.1**。

解压后有四个字体文件：OTF、TTF，以及它们各自的 WOFF2 版本。电脑安装选 OTF 或 TTF 中的一种；网页使用 WOFF2。**这个版本的压缩包只有字体文件，记得把仓库里的 [LICENSE](https://github.com/atelier-anchor/smiley-sans/blob/main/LICENSE) 也另存一份。**

得意黑适合海报、电商文案、视频标题这类短句。作者在 README 里也明确不推荐拿它排正文、代码和手机界面。它覆盖常用简体汉字，但做繁体页面、姓名或生僻字标题时，先把实际文字完整试一遍。

## 免费商用，具体能怎么用

这三款字体的原始许可分别在[思源黑体](https://github.com/adobe-fonts/source-han-sans/blob/release/LICENSE.txt)、[思源宋体](https://github.com/adobe-fonts/source-han-serif/blob/release/LICENSE.txt)和[得意黑](https://github.com/atelier-anchor/smiley-sans/blob/main/LICENSE)仓库里。按 OFL 1.1，可以这样理解日常使用：

| 场景 | 可以做什么 | 交付时怎么处理 |
| --- | --- | --- |
| 封面、海报、商品图 | 用字体排字，导出图片并用于商业项目 | 成品图片无需改成 OFL 许可 |
| 文章、书籍、PDF | 排版、打印、在文档中嵌入字体 | 文档本身无需采用 OFL；字体部分继续遵守原许可 |
| 网站、App | 随项目嵌入或分发字体文件 | 随字体保留版权声明和 OFL，可放在可访问的许可文件中 |
| 给客户交可编辑源文件 | 一并提供项目所需的原版字体 | 把对应版权声明和许可一起交付 |

还有两条和改字体有关：**字体软件本身及其单独组件不能单卖**；修改字体后再分发，要继续采用 OFL，并检查 Reserved Font Name（保留字体名称）的要求。裁字库、改格式也在 OFL 对“修改版”的定义里，涉及保留名称时需要更名或取得作者许可。

普通的图片导出不涉及修改字体文件。[Google Fonts FAQ](https://developers.google.com/fonts/faq)也专门说明，用字体生成的位图和矢量图中文字可以调整形状；修改字体软件则要按它的许可处理。

保存素材时，我会把字体文件、版本和许可放在同一个文件夹。以后给别人接手项目，打开就能找到依据：

```text
fonts/
  smiley-sans-v2.0.1/
    SmileySans-Oblique.otf
    LICENSE.txt
    source.txt
```

`source.txt` 里记官方下载地址和版本即可。下载页截图可以补充留档，原始许可文件也一起保留。

## 安装和预览，不用先塞满字体库

macOS 解压后双击 OTF 或 TTF，会打开[字体册](https://support.apple.com/guide/font-book/install-and-validate-fonts-fntbk1000/mac)，按提示安装。Windows 可以右键字体文件选择安装；Windows 11 的菜单里可能要先点“显示更多选项”。

先装常用字重就够了。静态版和可变版提供了不同的字重组织方式，同一套字体装好几份，会让软件菜单更难选。

可以把下面这几行保存成固定样张，每次换字体都看同一组内容：

```text
把想法做成小网站
OIOV 2026 / 0123456789 / ¥99.00
「你好，世界！」——中文、English、标点一起看。
```

用实际项目里的姓名、繁体字替换一部分，再检查缺字、标点间距和数字宽度。做完 PDF 后，重新打开检查文字和换行；需要合并、抽页或本地压缩时，可以接着用之前整理的[免费 PDF 工具方案](/blog/free-local-pdf-tools)。

想找更多样式，可以去 [Google Fonts](https://fonts.google.com/) 按语言筛选 Chinese (Simplified)，例如 [Noto Sans SC](https://fonts.google.com/specimen/Noto+Sans+SC)。Google 官方说明库内字体可免费商用，具体再分发条件仍看每款附带的许可。

## 给网页标题接上得意黑

拿一张静态页面试最直观。把官方包里的 `SmileySans-Oblique.ttf.woff2` 放进网站的 `public/fonts/`，同时保存对应的 `LICENSE.txt`。在 Vite 这类项目中，它们会对应到 `/fonts/` 公共路径。

HTML 放一个标题：

```html
<h1 class="cover-title">把想法做成小网站</h1>
```

CSS 写成这样：

```css
@font-face {
  font-family: "Smiley Sans";
  src: url("/fonts/SmileySans-Oblique.ttf.woff2") format("woff2");
  font-weight: 400;
  font-style: oblique;
  font-display: swap;
}

body {
  font-family: system-ui, "PingFang SC", "Microsoft YaHei", sans-serif;
}

.cover-title {
  font-family: "Smiley Sans", sans-serif;
  font-size: clamp(2rem, 7vw, 4.5rem);
  font-weight: 400;
  font-style: oblique;
  font-synthesis: none;
}
```

这里让正文继续用系统字体，只给标题指定得意黑。`font-display: swap` 允许浏览器先显示后备字体，下载完成再替换；`font-synthesis: none` 关闭浏览器合成的粗体和斜体，直接使用字体文件提供的造型。

我这次下载的 v2.0.1 中，`SmileySans-Oblique.ttf.woff2` 是 **1,150,924 字节，约 1.10 MiB**。WOFF2 只是压缩格式，完整中文字库依然会占网络流量。只有一张封面的固定标题时，也可以在设计软件里排好字，导出图片；需要可选中、可搜索的网页文字，再使用网页字体。

页面做完，去浏览器开发者工具里看字体请求、实际效果和手机上的换行。如果还想给它一个公开地址，可以接着看 [Cloudflare Workers 静态小工具的部署方法](/blog/cloudflare-workers-free-tool)。先拿自己的标题试一次，比再收一大包暂时用不上的字体更有意思。
