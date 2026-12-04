---
{
  "title": "把视频压小再分享：几条用得上的 FFmpeg 命令",
  "slug": "ffmpeg-video-compress",
  "description": "用 FFmpeg 压缩视频、裁出需要的片段，再把音频单独取出来。附一份自制样片的体积对比，以及 CRF、分辨率和录屏小字该怎么取舍。",
  "publishedAt": "2026-12-04T01:39:28.000Z",
  "categories": ["工具分享"],
  "cover": "/article/ffmpeg-video-compress/images/cover.webp"
}
---

录了一段功能演示，准备发给朋友，结果文件比预想的大一截。需要的其实只有中间几秒，声音还可以单独拿出来。

这几件事用 [FFmpeg](https://ffmpeg.org/) 就能在本机完成：**裁掉多余时长、重新编码压体积、提取音轨**。处理文件用不到在线压缩网站，也不用把原片上传出去。

我用一段自制的 12 秒动态测试图跑了一遍：1080p 原片约 **14.0 MiB**，缩到 720p 并调整编码质量后，得到约 **1.14 MiB** 的分享版。下面把用到的命令和取舍放在一起。

## 先确认本机能用 FFmpeg

macOS 已经装了 Homebrew 的话，可以用[这个安装入口](https://formulae.brew.sh/formula/ffmpeg)：

```bash
brew install ffmpeg
```

Windows 和 Linux 可以从 [FFmpeg 下载页](https://ffmpeg.org/download.html)找到对应系统的编译版本或软件源。官网本身提供源码，页面里另外列出了可直接使用的构建。

安装后，在终端检查：

```bash
ffmpeg -version
ffprobe -version
ffmpeg -hide_banner -h encoder=libx264
```

本文在 macOS、FFmpeg 9.0.2 上验证，使用 `libx264` 编码 H.264 视频。最后一条能列出编码器选项就可以继续；如果提示不认识 `libx264`，需要换成包含这个编码器的构建。

下面的多行命令按 Bash/zsh 写。Windows PowerShell 中可以把每段合成一行执行，去掉行尾的 `\`。把 `input.mp4` 换成自己的文件名，有空格时保留双引号；输出另起名字，原片先留着。

## 只发中间一段，先把时长裁下来

下面从第 3 秒开始，取出 5 秒，保存成 `clip.mp4`：

```bash
ffmpeg -ss 00:00:03 -i "input.mp4" -t 5 \
  -map 0:v:0 -map '0:a:0?' \
  -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p \
  -c:a aac -b:a 128k -movflags +faststart "clip.mp4"
```

`-ss` 是起点，`-t` 是持续时长。所以这里取的是原片第 3 秒到第 8 秒这一段。换成长视频时，直接改这两个值就行。

这条命令会重新编码视频。按照[官方对 `-ss` 的说明](https://ffmpeg.org/ffmpeg.html#Main-options)，输入端定位后，默认的精确寻址会在转码时解码并丢弃起点前的多余内容。日常剪演示，我更愿意用这个方式控制开头。

网上常见的 `-c copy` 会直接复制编码数据，处理很快；但在关键帧之间裁切时，要留意实际起点与播放表现。需要准确展示某一步操作时，先用上面的转码版，再打开成品检查第一帧。

## 把完整视频压小，先试 720p 分享版

如果整段都需要，可以保留时长，调整分辨率和质量：

```bash
ffmpeg -i "input.mp4" \
  -map 0:v:0 -map '0:a:0?' \
  -vf "scale='min(1280,iw)':-2" \
  -c:v libx264 -preset medium -crf 28 -pix_fmt yuv420p \
  -c:a aac -b:a 96k -movflags +faststart "small.mp4"
```

这段里最值得自己调整的是两个地方。

**分辨率。** `scale='min(1280,iw)':-2` 将宽度限制在 1280 像素以内，较窄的视频保留原宽度，高度按比例计算并取偶数。对本次 1920×1080 的横屏样片，输出就是 1280×720。`-2` 的含义可以在 [scale 滤镜文档](https://ffmpeg.org/ffmpeg-filters.html#scale)里查到。

录屏里有终端、代码或表格小字时，先去掉整个 `-vf` 行，保留原分辨率，再把 `-crf 28` 改成 `-crf 23` 试一版。缩小画面会直接减少文字的像素，码率再高也补不回来。

**CRF。** 它控制这里 `libx264` 的编码质量：数值调高，通常体积更小、损失更多细节；调低则保留更多细节。可以从 23 开始，觉得文件仍大，再试 26、28。看不清字就往回调，别只盯着文件大小。

`-preset medium` 是编码预设，先沿用即可。`-movflags +faststart` 会把 MP4 的索引移到文件前面，方便网页播放器较早开始播放；它本身不负责把视频压小，具体行为见 [MP4 封装选项](https://ffmpeg.org/ffmpeg-formats.html#mov_002c-mp4_002c-ismv)。

这里指定取第一路视频和第一路音频。音频映射末尾的 `?` 表示没有音轨也可以继续，所以静音录屏也能跑。多语言音轨、字幕或额外视频流需要另外选择，这两条分享命令只保留所选的视频与音频。

## 只想听内容，就把音轨取出来

先查看原片用了什么编码：

```bash
ffprobe -v error \
  -show_entries stream=codec_type,codec_name,width,height \
  -show_entries format=duration,size -of json "input.mp4"
```

本次样片的音频是 AAC，可以直接复制到 M4A 文件：

```bash
ffmpeg -i "input.mp4" -map 0:a:0 -vn -c:a copy "audio.m4a"
```

`-c:a copy` 保留原有音频编码数据，不再压一遍。它省下的是视频占的空间，声音的编码质量保持原样。提取时我比对了输入和输出的音频数据哈希，两边一致。

如果输入音频不适合放进 M4A，可以把 `-c:a copy` 换成 `-c:a aac -b:a 128k`，重新编码成 AAC。这会改变音频数据。原片没有音轨时，提取命令会报找不到对应流，先看上一条 `ffprobe` 输出里有没有 `audio`。

## 这次跑出来的文件有多大

测试输入由 FFmpeg 的 `testsrc2` 动态画面和 440 Hz 测试音生成，视频为 H.264、CRF 18，音频为 AAC 128 kbit/s。它用来验证命令和结果，画面内容与日常录屏不同。

| 文件 | 实际结果 |
| --- | --- |
| `input.mp4` | 12 秒，1920×1080，约 14.0 MiB |
| `clip.mp4` | 从第 3 秒起取 5 秒，1920×1080，约 3.58 MiB |
| `small.mp4` | 12 秒，1280×720，约 1.14 MiB |
| `audio.m4a` | 12 秒，仅 AAC 音频，约 190 KiB |

完整分享版比原片小约 **91.9%**，这里同时降低了分辨率并改变了 CRF。静态界面、游戏画面和手机拍摄的素材各有不同；原片已经压得很紧时，再转一次也可能变大。CRF 控制质量，不能指定最终恰好多少 MB。

想用同一份输入试命令，可以在空目录里生成这段样片：

```bash
ffmpeg -f lavfi -i "testsrc2=size=1920x1080:rate=30" \
  -f lavfi -i "sine=frequency=440:sample_rate=48000" -t 12 \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 128k "input.mp4"
```

输出后，把前面的 `ffprobe` 命令里的文件名换成成品，检查时长、尺寸和音轨，再打开播放器看开头、中间与结尾。重点看小字是否可读、声音是否对齐。这次三个输出也都完整解码通过，没有解码错误。

如果你像[用 Git worktree 同时处理多个功能](/blog/git-worktree-parallel)那样在给不同版本录演示，输出文件顺手带上功能名，例如 `search-demo-small.mp4`，之后找分享版会方便些。

原片留在本地，给朋友发需要的片段或压缩版。下次只想发十秒演示，就不用连着前面两分钟找窗口的过程一起传了。
