---
{
  "title": "Free Chinese fonts for websites and covers: three official downloads",
  "slug": "free-commercial-chinese-fonts",
  "description": "Choose Source Han Sans, Source Han Serif, or Smiley Sans for a Chinese website or cover. Includes official downloads, real specimens, OFL license requirements, and a tested self-hosted CSS example.",
  "publishedAt": "2026-12-12T01:36:02.000Z",
  "categories": ["工具分享", "建站"],
  "cover": "/article/free-commercial-chinese-fonts/images/cover.webp",
  "faq": [
    {
      "question": "Why is an installed font missing from PowerPoint or my video editor?",
      "answer": "Quit and reopen the application, then search for both its Chinese and English family names, such as 得意黑 and Smiley Sans. Install an extracted OTF or TTF under the system account you use. Keeping the file in an assets folder does not install it. Online editors may use their own font library and require a separate upload."
    },
    {
      "question": "Why does my page still use a fallback after adding @font-face?",
      "answer": "Check the font request in the browser's Network panel. It must return a font file; some sites rewrite missing asset paths to an HTML page with a 200 status. Match the font-family names and check the console for decoding or cross-origin errors. Fonts installed on your computer are not automatically installed on visitors' devices."
    }
  ]
}
---

For a Chinese website or cover, start with **Source Han Sans, Source Han Serif, and Smiley Sans**. All three official font families use the **SIL Open Font License 1.1**, which permits commercial use and web embedding. Keep the relevant copyright notice and license when you distribute font files.

I would give each a different job: Source Han Sans for clear interface text, Source Han Serif for editorial layouts, and Smiley Sans for expressive short headlines. That is enough variety to make a useful first set.

## Compare the same text before choosing

I rendered the specimens below in Chromium on macOS using the official files. All three use weight 400. The Source Han samples use the China regional subset Regular files; Smiley Sans uses its official Oblique file.

![Source Han Sans, Source Han Serif, and Smiley Sans rendering the same Chinese headline, Latin letters, numbers, and punctuation](/article/free-commercial-chinese-fonts/images/font-comparison.webp)

Source Han Sans has relatively even stroke widths. Source Han Serif has stronger contrast between horizontal and vertical strokes. Smiley Sans is narrow and slanted, which gives a short headline a more energetic shape.

Preview your actual headline, prices, English product name, and punctuation together. A font can look lovely in a single character and still give your full title an awkward line break.

## Get the official files

### Source Han Sans for websites and everyday text

The [official Source Han Sans download page](https://github.com/adobe-fonts/source-han-sans/tree/release) lists formats, weights, and regional options. The current official release is **2.005R**.

For everyday Simplified Chinese work, start with **Region-specific Subset OTFs → China**. Adobe also recommends regional subsets when you are unsure which deployment format to choose. Install Regular first and add Bold when you need it.

The names describe different coverage: **SC** is a language-specific version with Simplified Chinese default glyphs and full character coverage; **CN** is a China regional subset. For Traditional Chinese, multilingual layouts, or broader coverage, choose the relevant option on the download page.

### Source Han Serif for editorial layouts

The [Source Han Serif download page](https://github.com/adobe-fonts/source-han-serif/tree/release) follows a similar structure. Its current official release is **2.003R**. China subset Regular is a convenient starting point for Simplified Chinese.

I would try it on article headings, quotations, reading cards, and spacious posters. Read several paragraphs before choosing it for body text: thin strokes need enough size and contrast on the screen where the text will actually appear.

### Smiley Sans for short display headlines

The [Smiley Sans repository](https://github.com/atelier-anchor/smiley-sans) contains the documentation and license. Download the font package from [Releases](https://github.com/atelier-anchor/smiley-sans/releases); the current version is **v2.0.1**.

The ZIP contains four files: an OTF, a TTF, and a WOFF2 version of each. Install either the OTF or TTF on your computer. Use WOFF2 on a website. **This release archive contains only the font files, so save the repository's [LICENSE](https://github.com/atelier-anchor/smiley-sans/blob/main/LICENSE) separately.**

The authors recommend Smiley Sans for posters, promotional copy, and video titles, and advise against using it for body text, code, or phone interfaces. It covers common Simplified Chinese characters; test actual names, rare characters, and Traditional Chinese text before committing to a layout.

## What commercial use allows

Read the original licenses for [Source Han Sans](https://github.com/adobe-fonts/source-han-sans/blob/release/LICENSE.txt), [Source Han Serif](https://github.com/adobe-fonts/source-han-serif/blob/release/LICENSE.txt), and [Smiley Sans](https://github.com/atelier-anchor/smiley-sans/blob/main/LICENSE). For ordinary projects, OFL 1.1 works like this:

- **Covers, posters, and product images:** commercial output is allowed. The resulting image does not have to use OFL.
- **Articles, books, and PDFs:** typesetting and font embedding are allowed. The document itself does not have to use OFL; the font software remains subject to its license.
- **Websites and apps:** embedding and redistribution are allowed. Preserve the copyright notice and OFL with the font, for example in an accessible license file.
- **Editable client projects:** if you include the original fonts, include their copyright notices and licenses too.

Font software and its individual components cannot be sold by themselves. Modified fonts must remain under OFL, and any Reserved Font Name restrictions still apply. OFL's definition of a modified version includes subsetting and format changes; distributing a modified version under a reserved name requires permission, otherwise use a permitted new name.

Exporting text to an image does not modify the font file. The [Google Fonts FAQ](https://developers.google.com/fonts/faq) also explains that text in bitmap images and vector graphics may be reshaped; editing font software follows the font's license conditions.

Keep the font, version, source URL, and license together:

```text
fonts/
  smiley-sans-v2.0.1/
    SmileySans-Oblique.otf
    LICENSE.txt
    source.txt
```

This makes it much easier for someone else to take over the project later.

## Install a small set and preview real content

On macOS, double-click an extracted OTF or TTF and install it through [Font Book](https://support.apple.com/guide/font-book/install-and-validate-fonts-fntbk1000/mac). On Windows, right-click the extracted font file and choose Install; Windows 11 may place it under Show more options.

Start with the weights you need. Installing static and variable versions of the same family together can make the application's font menu harder to navigate.

Use a repeatable specimen such as:

```text
把想法做成小网站
OIOV 2026 / 0123456789 / ¥99.00
「你好，世界！」——中文、English、标点一起看。
```

Add the names and Traditional Chinese characters your project will use, then inspect missing glyphs, punctuation spacing, and number widths. After exporting a PDF, reopen it to check the text and line breaks. For local merging, extracting pages, or compression, see the [free local PDF tools guide](/en/blog/free-local-pdf-tools).

For more styles, filter [Google Fonts](https://fonts.google.com/) by Chinese (Simplified), starting with families such as [Noto Sans SC](https://fonts.google.com/specimen/Noto+Sans+SC). Google states that its library is free for commercial use; redistribution follows each font's included license.

## Self-host Smiley Sans on a web heading

Copy `SmileySans-Oblique.ttf.woff2` from the official package into your site's `public/fonts/` directory, along with its `LICENSE.txt`. In a Vite project, those files are served under `/fonts/`.

Add a heading:

```html
<h1 class="cover-title">把想法做成小网站</h1>
```

Then apply this CSS:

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

The body keeps system fonts while the heading uses Smiley Sans. `font-display: swap` lets the browser show fallback text while the file loads. `font-synthesis: none` disables synthetic bold and oblique styling so the browser uses the font's own shapes.

The v2.0.1 file I downloaded is **1,150,924 bytes, about 1.10 MiB**. WOFF2 is compressed, but a complete Chinese font still has a network cost. For a fixed cover image, typeset the title in a design tool and export the image. Use a web font when you need selectable, searchable page text.

Check the font request and mobile line breaks in your browser. To give the finished page a public URL, follow the [Cloudflare Workers static tool deployment guide](/en/blog/cloudflare-workers-free-tool). A page using your own title is a more useful starting point than a folder full of fonts you have yet to try.
