---
{
  "title": "文件加密再上传，用 rclone crypt 练一次恢复",
  "slug": "rclone-crypt-restore",
  "description": "用免费的 rclone crypt 在本机加密文件，再用一份新配置把它们恢复出来。把加密口令、salt、配置备份和 copy 的覆盖行为一起弄清，再接自己的网盘。",
  "publishedAt": "2026-12-06T02:21:21.000Z",
  "categories": ["工具分享"],
  "cover": "/article/rclone-crypt-restore/images/cover.webp"
}
---

想把文件备份到网盘，又希望文件内容和文件名先在自己电脑上加密，可以试试 [rclone crypt](https://rclone.org/crypt/)。它给存储加一层加密：写进去时加密，读出来时解密，底层保存的是密文。

我更关心另一个问题：**原来的配置找不到了，只剩密文和自己保存的口令，还能拿回文件吗？**

这次在 macOS、rclone v1.76.0 上，用 4 个测试文件跑了一遍。把密文复制到新位置，另建一份配置，重新填入相同的口令和 salt，恢复后的 4 个文件 SHA-256 全部与原件一致。

下面先用本地目录完成这套实验，不需要网盘账号，也不产生云存储费用。rclone 本身是 [MIT 许可的开源软件](https://github.com/rclone/rclone/blob/master/COPYING)；接入网盘后的容量、流量和账号费用由对应服务决定。

## 先看懂两个入口

配置好以后，同一份数据会有两个入口：

```text
source/                  原文件，能直接打开
       ↓ 通过 vault: 写入
encrypted-storage/       密文，文件名也变成编码后的字符串
       ↓ 通过 vault: 读取
restored/                恢复出来的原文件
```

`vault` 是我们给加密配置起的名字。命令中的冒号要保留，`vault:` 表示使用这个配置。

**往 `vault:` 复制才会经过加密。** 直接把文件复制进 `encrypted-storage/` 会绕过它，混进去的仍然是明文。所以我会给密文单独留一个目录，日常读写都走 `vault:`。

按照[官方说明](https://rclone.org/crypt/#configuration)，crypt 可以加密文件内容、文件名和目录名；文件长度仍可被估算，修改时间也会保留。它适合减少存储端直接看到的内容，网盘里则无法照常预览这些照片或文档。

## 建一个小目录，放两份测试文件

从 [rclone 官方下载页](https://rclone.org/downloads/)选对应系统和芯片架构的版本，安装后确认终端能找到它：

```bash
rclone version
```

下面命令按 macOS / Linux 的 Bash、zsh 写。Windows 可以使用官方 Windows 版，但建目录和写入样例文件的命令需要换成对应终端的写法。

找一个没有同名目录的位置，创建实验目录：

```bash
mkdir rclone-crypt-demo
cd rclone-crypt-demo
mkdir -p source/资料 encrypted-storage
printf '这是一份用来练习恢复的测试文件。\n' > source/hello.txt
printf '记住加密口令，也记住 salt。\n' > source/资料/notes.txt
pwd
```

记下 `pwd` 给出的完整路径。接下来配置密文目录时，要在这段路径后面加 `/encrypted-storage`。

这两份文本足够练习。我的测试另外加入了一个空文件和一个 1 MiB 的二进制文件，用来核对不同内容是否都能恢复。

## 配一个叫 vault 的加密入口

在刚才的实验目录执行：

```bash
rclone --config ./rclone.conf config
```

这里显式指定配置文件，整个实验使用当前目录里的 `rclone.conf`，不会往你原有的默认配置里加东西。后面的命令也保持同样写法。

在交互菜单中选择新建 remote，名称填 `vault`，存储类型填 `crypt`。按选项名称选择即可，不必照抄其他教程中的菜单数字。

关键几项这样填：

| 选项 | 本次填写 |
| --- | --- |
| 底层路径（remote） | 刚才记下的完整路径，加 `/encrypted-storage` |
| 文件名加密方式 | `standard` |
| 是否加密目录名 | `true` |
| 加密口令 | 自己生成并保存的一条长随机口令 |
| salt，也就是第二条口令 | 另生成一条，与前一条不同，并保存 |

高级配置先用默认值，确认保存后退出菜单。口令在交互提示中输入，避免直接写进命令历史。

salt 在这里尤其容易漏掉。rclone 允许留空，但**如果你设置了自定义 salt，恢复时也必须有同一份值**。官方把它视作第二条口令：它不会跟着密文一起保存在存储端。恢复清单里要同时保存加密口令、salt、文件名模式和目录名设置。

## 写进去，再从加密入口读出来

先看看准备复制哪些文件：

```bash
rclone --config ./rclone.conf copy ./source vault:demo --dry-run
```

确认目标是本次测试用的 `vault:demo`，再去掉预演参数执行：

```bash
rclone --config ./rclone.conf copy ./source vault:demo --progress
```

`copy` 复制的是 `source` 里面的内容，放进加密入口下的 `demo` 目录。它不会再额外套一层 `source`。

打开本地的 `encrypted-storage`，会看到编码后的目录和文件名。再通过加密入口列一遍：

```bash
rclone --config ./rclone.conf lsf vault:demo -R
```

这里能重新看到 `hello.txt`、`资料/notes.txt`。接着读回内容，与原件比对：

```bash
rclone --config ./rclone.conf check ./source vault:demo --download
```

[`--download`](https://rclone.org/commands/rclone_check/) 会读取两端文件内容来检查，避免只凭大小判断。这里走的是本地目录；换成真正的网盘后，这一步会读取远端数据，流量和耗时也要算进去。

## 另建一份配置，练习恢复

上传成功值得高兴，恢复成功才让人踏实。现在模拟“原配置已经不在手边”，新建另一个配置文件：

```bash
rclone --config ./recovery.conf config
```

重新创建一个叫 `vault` 的 crypt remote。密文路径仍指向原来的 `encrypted-storage` 完整路径，文件名模式、目录名设置、加密口令和 salt 都填成与原配置一致。

这里的 `recovery.conf` 是新文件，不需要从 `rclone.conf` 复制。然后使用这份新配置：

```bash
rclone --config ./recovery.conf lsf vault:demo -R
rclone --config ./recovery.conf copy vault:demo ./restored --progress
rclone --config ./recovery.conf check ./source ./restored --download
```

恢复目标是新目录 `restored`，先把它与原目录分开。最后一条检查通过，再打开恢复出的文件看看内容。

我的实验还把密文复制到了另一个本地目录，新配置指向新位置。4 个文件都恢复成功，包括中文路径、空文件和二进制文件；我又逐个算了 SHA-256，全部相同。这个实验验证的是**同一台 Mac 上重建配置和迁移密文路径**，接入具体网盘时，还需要验证该服务的授权、上传和下载。

真正换电脑时，路径可以变，remote 名称也可以重新起；密文、解密所需的口令与 salt，以及原来的加密设置要对应得上。如果底层是云存储，还得在新电脑上恢复那个存储的访问权限。

## 接网盘时，替换底层存储

本地练习完成后，再按 [rclone 对应存储的文档](https://rclone.org/overview/)配置一个普通 remote，例如叫 `cloud`，先确认它能正常访问。

然后新建用于云端的 crypt remote，例如叫 `cloudvault`。把底层位置填成：

```text
cloud:encrypted-backup
```

`encrypted-backup` 是网盘里专门存密文的目录。往云端写入时，目标使用加密入口：

```bash
rclone --config ./rclone.conf copy ./source cloudvault:demo --dry-run
rclone --config ./rclone.conf copy ./source cloudvault:demo --progress
```

上面的 `cloud` 和 `cloudvault` 都要建在这里指定的 `rclone.conf` 中。先传几份测试文件，再恢复一次，确认这家存储的实际行为后再放正式数据。

如果准备归档的是录屏，可以先用[之前的 FFmpeg 命令](/blog/ffmpeg-video-compress)整理出分享版，再决定哪些原片需要加密保留。加密后的文件无法让网盘替你转码或在线预览。

## 配置与历史版本也得有去处

`rclone.conf` 里保存的加密口令默认只是做了可逆混淆。**拿到这份配置的人，也可能拿到解密能力。** 把配置当作钥匙保存，不要放进公开仓库，或跟密文一起作为唯一备份存进同一个网盘账号。

我会把恢复口令与 salt 放进密码管理器，另留一份受保护的配置备份。rclone 的配置菜单也提供[配置文件加密](https://rclone.org/docs/#configuration-encryption)，使用后还要保存解锁配置的口令。只留下密文，口令和配置都丢了，就无法靠网盘的“重置密码”找回来。

还有一个容易混淆的地方：[`copy`](https://rclone.org/commands/rclone_copy/) 不会因为源文件消失，就删除目标里的对应文件。我把测试源目录中的一个文件移走，再执行 `copy`，加密入口里仍能列出它。

但同路径文件改了，再复制时仍可能更新目标；`copy` 本身不会替你保留每次修改前的历史。`sync` 则会让目标与源一致，并可能删除目标多出的文件。需要防误改、保留历史时，再配合存储端版本功能，或使用带快照的备份工具。

先拿两份不重要的文件，把“加密写入 → 重建配置 → 恢复到新目录 → 内容检查”走通。能拿回来，再把正式文件交给它。
