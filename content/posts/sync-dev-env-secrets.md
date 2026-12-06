---
{
  "title": "换台电脑继续开发，.env 和 API Key 怎么同步？",
  "slug": "sync-dev-env-secrets",
  "description": "代码能 git pull，留在家里电脑上的开发密钥怎么办？从密码管理器、加密 Git 到 Vercel 环境变量，整理七条跨设备路线，再用 dotenvx 跑一次不带真实密钥的迁移实验。",
  "publishedAt": "2026-12-06T02:55:19.000Z",
  "categories": ["工具分享"],
  "cover": "/article/sync-dev-env-secrets/images/cover.webp"
}
---

在家用台式机写项目，出门带上笔记本。代码已经推到 GitHub，打开终端拉下来、装依赖，准备继续干活，结果启动时报错：少了几个环境变量。

这才想起来，`.env.local` 被 Git 忽略了，API Key 还躺在家里电脑上。

我搜到一个[几乎完全相同的 Reddit 帖子](https://www.reddit.com/r/devops/comments/wscm9g/how_do_you_sync_secrets_and_environment_variables/)：作者去了父母家，拉完代码才发现笔记本上没有 Google OAuth 的 client secret。他也是一个人做项目，想让台式机、笔记本之间的开发配置跟着走。

**可以做到，而且家里的电脑可以关机。前提是出门之前，已经把密钥放到了另一台设备能访问的位置。** 密码管理器、云端密钥库、加密后的 Git 文件，都能承担这件事。只有一份密钥留在离线电脑上，再好的同步工具也变不出来。

我把方案分成七条路线。其中 dotenvx 另外做了一个小实验：在同一台 Mac 的两个目录里模拟原电脑和新电脑，用本地 Git 克隆迁移加密配置，再验证拿到私钥前后能否启动。

## 先决定同步哪些东西

一个项目的“环境变量”通常混着三类内容：

- **两台电脑共用的开发密钥**：测试用 API Key、OAuth 开发凭证。这部分适合统一保存。
- **每台电脑自己的设置**：本地数据库地址、端口、绝对路径。可以留在各自的本地配置里。
- **生产环境凭证**：正式数据库密码、部署权限等。开发电脑只取当前任务需要的部分。

变量名和用途可以放进 `.env.example`；真实值交给下面的工具保存。这样换设备时，既知道缺什么，也有地方取。

| 路线 | 新电脑怎么拿到变量 | 需要单独准备什么 |
| --- | --- | --- |
| 密码管理器 | 登录后通过 CLI 读取 | 账号、解锁方式、恢复资料 |
| 集中式密钥服务 | 登录并选择项目与 dev 环境 | 服务访问权限 |
| 加密文件 + Git | 拉取密文，再本机解密 | 解密私钥或密钥服务权限 |
| pass + Git | 拉取密码库，再通过 GPG 解密 | GPG 私钥或硬件密钥 |
| chezmoi | 拉取个人配置并应用模板 | 解密身份或密码管理器权限 |
| 部署平台的开发配置 | 登录平台，拉取 Development 变量 | 项目权限、可读取的开发变量 |
| 加密文件 + 网盘 / 同步工具 | 下载密文，解密成项目需要的文件 | 解密凭据、已同步的副本 |

前三条更适合直接围绕项目建立工作流；后面几条可以接着自己已有的工具用。

## 已经在用密码管理器，就从这里开始

最轻的办法是按项目保存一份开发配置：换电脑后登录密码管理器，把内容恢复到被 Git 忽略的本地文件。项目少、变量很少变化，这已经能省掉到处找 Key 的麻烦。

想省掉复制粘贴，可以接 CLI。[1Password 的 `op run`](https://www.1password.dev/cli/secrets-environment-variables) 支持把保存的秘密读出来，作为环境变量传给启动命令。

例如在保险库里创建 `Development`，添加 `my-project` 项目，里面有一个 `api-key` 字段。仓库中保存的引用文件可以这样写：

```dotenv
# .env.refs
API_KEY=op://Development/my-project/api-key
```

完成 CLI 安装和登录后，启动项目：

```bash
op run --env-file=.env.refs -- pnpm dev
```

`.env.refs` 保存的是密钥位置，真正的值由 CLI 读取。两台电脑使用同一套引用，之后改 Key 时去密码管理器里更新即可。引用仍会暴露保险库、条目和字段名称，公开仓库可以按自己的命名习惯再做取舍。

1Password 现在也有专门的 **Environments**，支持导入 `.env`，按项目组织变量，再通过 `op run --environment` 加载。已经有它的账号，我会优先接这个流程，少维护一个服务。

## 项目多了，用 Doppler 或 Infisical 集中管理

如果有十几个项目，每个项目又分 dev、staging、production，专门的密钥管理服务会更好找东西。

以 [Doppler CLI](https://docs.doppler.com/docs/cli) 为例，先把开发变量导入对应项目的 dev 配置，两台电脑各自登录并绑定项目目录：

```bash
doppler login
doppler setup
doppler run -- pnpm dev
```

`run` 会获取所选配置的变量，再启动开发进程。改完云端配置，下一次启动时读取更新后的值。原电脑完全不参与这次获取。

[Infisical](https://infisical.com/docs/cli/usage) 也是同一类思路，支持使用云端实例或自己托管的实例。自己托管时，要把服务放在出门后仍然能访问的地方；只部署在家里且随电脑一起关机，问题就绕回来了。

这类工具还要维护服务登录、项目权限，以及云服务的套餐或自托管成本。个人只有一个项目时，密码管理器通常更容易接上；项目一多，集中式管理的目录结构和环境划分就有用了。

## 喜欢 Git 工作流：dotenvx 或 SOPS

这条路线把配置的密文跟代码一起提交：

```text
原电脑：修改配置 → 加密 → git push
笔记本：git pull → 用自己的解密凭据加载 → 启动项目
```

### dotenvx：直接围绕 .env 使用

[dotenvx](https://dotenvx.com/docs/quickstart) 可以加密 `.env` 中的值，再在启动时解密并注入环境变量。

先在独立测试目录里准备一份假配置，不要一开始就拿正式项目试：

```dotenv
# .env
API_TOKEN="dummy-token-only"
BASE_URL="http://localhost:3000"
```

按[官方入口](https://dotenvx.com/docs/install)安装 dotenvx，执行：

```bash
dotenvx encrypt
```

如果出现密钥保管方式的选择，选 **Classic (.env.keys)**。加密后会得到两个关键文件：

```text
.env          加密后的配置，可以随 Git 提交
.env.keys     解密私钥，单独保管
```

确认加密后的 `.env` 已经没有原来的明文，再处理 Git。测试目录的 `.gitignore` 加入：

```gitignore
.env.keys
```

然后只提交需要的文件：

```bash
git add .env .gitignore
git commit -m "add encrypted dev env"
git push
```

如果现有 `.gitignore` 用 `.env*` 忽略了全部环境文件，可以在规则末尾增加 `!.env`，让这一份**已加密的**文件进入版本管理。保留其他明文环境文件的忽略规则。

在另一台电脑上拉取代码，并从密码管理器等受保护的位置恢复 `.env.keys` 到项目目录，随后运行：

```bash
dotenvx run -- pnpm dev
```

我用 macOS、dotenvx **2.38.2** 做了前面提到的双目录实验。克隆出来的新目录里只有加密配置、忽略规则和校验脚本，没有 `.env.keys`；此时脚本无法取得正确变量，退出码为 1。补回私钥后，同一条启动流程成功，脚本核对两个假变量并输出 `demo env loaded`。

这个实验验证了本机目录之间的 Git 迁移与解密流程。真正跨设备时，还要在笔记本上安装工具，并提前准备私钥。**把 `.env.keys` 也提交进同一个仓库，会让拿到仓库的人同时拿到解密能力。**

日常修改也要经过 dotenvx 的编辑、设值或重新加密流程，提交前检查差异，避免手工加进去的新变量仍是明文。Git 同步的是已经提交并推送的版本，文件刚保存时不会自动出现在另一台电脑上。

### SOPS + age：适合还有其他配置文件的人

[SOPS](https://getsops.io/docs/) 支持 ENV、YAML、JSON、INI 等格式，也能使用 age、PGP 或云端 KMS 管理解密能力。

如果你除了 `.env`，还要管理部署配置、脚本参数和基础设施文件，可以让 SOPS 负责加密，Git 负责版本与同步。选用 [age 多接收者配置](https://getsops.io/docs/usage/identities/age/)时，可以给不同设备使用不同的接收者密钥，把同一份配置加密给多台设备，而不必到处复制同一把私钥。

这比 dotenvx 多了一层密钥与配置管理，适合愿意把它整理成脚本的人。修改接收者后要更新已有密文；已经被旧设备解密或保留下来的历史，也不会随着一次权限调整消失。

## 已经有 GPG：pass + Git 也能保存整份配置

[pass](https://www.passwordstore.org/) 把条目保存在 GPG 加密文件里，支持多行内容，也自带 Git 操作入口。因此一个条目可以保存整份开发环境文件。

在已初始化的密码库中，可以用下面的方式录入多行内容：

```bash
pass insert --multiline dev/my-project
```

密码库配置好 Git 远端后，在两台电脑之间推送和拉取：

```bash
pass git push
pass git pull
```

恢复项目时，再把该条目读到被忽略的本地环境文件，或写一个启动脚本加载。新电脑必须具备对应 GPG 解密能力；只有密码库的 Git 访问权限还不够。

如果平时就在用 GPG、pass 或硬件密钥，这条路线很好接。第一次接触 GPG，只为了同步三个环境变量，我会先选前面的密码管理器方案。

## 想连终端配置一起搬：chezmoi

[chezmoi](https://www.chezmoi.io/) 主要管理跨设备的个人配置文件，比如 Git、Shell 和各种 CLI 的配置。它支持模板，也支持用 [age 加密文件](https://www.chezmoi.io/user-guide/encryption/age/)。

这适合更大的需求：换电脑后，希望开发工具的配置、常用脚本和密钥引用一起恢复，同时允许两台机器使用不同路径。

我会让 chezmoi 管理个人配置和生成文件的模板，项目代码仍然放在自己的仓库里。秘密可以交给它的加密功能，或者在模板中通过已有密码管理器读取。新电脑需要先准备解密身份或工具登录权限，再应用配置。

它值得用在“我要把整套个人开发配置搬过去”的场景。只同步某一个项目的 `.env`，单独用 dotenvx 会更直接。

## 已经部署在 Vercel，可以利用 Development 配置

还有一条经常被忽略的路线：项目本来就在部署平台上，平台也有开发环境变量，那就直接取这一份。

Vercel CLI 登录并通过 `vercel link` 关联项目后，可以执行：

```bash
vercel env pull .env.local --environment=development
```

按照[官方文档](https://vercel.com/docs/cli/env)，它会把对应环境的变量拉到本地文件。平台上的变量更新后，需要重新执行。当前 CLI 还提供运行时加载的方式：

```bash
vercel env run -- pnpm dev
```

这里有个直接影响换电脑的条件：**平台上不可回读的 Secret，不会因为执行 pull 就还原出来。** 当前文档说明，如果本地已经有真实值会保留；没有时会写入需要补充的占位值。使用这条路线前，确认需要的 Development 变量可以被读取。

拉取操作也不会把你刚改过的本地 `.env.local` 自动传回 Vercel。把平台作为共享配置来源后，更新就在那里完成，或者通过 CLI 明确提交。

## 想保留文件形式：加密后再交给网盘或 Syncthing

[另一个 Reddit 讨论](https://www.reddit.com/r/learnpython/comments/11b1xkv/keeping_secrets_synced_to_different_computers/)里，作者考虑集中保存环境文件，再用 Syncthing 同步；回复者分享了“加密文件 + Dropbox”的做法。

这种组合也能用：加密工具保护内容，网盘提供出门后仍可下载的副本，项目启动前再恢复到需要的位置。具体加密方式可以选 GPG、age，或者已有的加密存储流程。前面写过的 [rclone crypt 恢复实验](/blog/rclone-crypt-restore)也在处理同一个核心问题：密文之外，还得留好恢复凭据。

Syncthing 则有一个不同的条件。[官方 FAQ](https://docs.syncthing.net/users/faq.html#what-is-syncthing) 明确说明，文件在设备同时在线时交换，它不会替你把文件保存到云端。

所以出门前已经同步好，笔记本上就有副本；如果最新文件只在关机的台式机上，得等它上线。也可以让一台已经同步到文件的 NAS 或服务器常在线。连接用的 relay 负责转发连接，并不替你离线保存文件。

同步范围只选需要的配置或密文目录。整个项目目录还带着 `.git`、依赖、缓存和不同机器生成的文件，用 Git 管代码会更清楚。

## 我会怎么选

只有自己两台电脑、几个项目，我会先用已有的密码管理器保存开发密钥，再接 CLI 启动。想让变量随代码版本一起变化，就用 dotenvx；已经在维护基础设施配置，则考虑 SOPS + age。

项目都在 Vercel 上，先检查 Development 变量是否满足需求。很多时候现有平台就能完成这一步。项目数量和环境开始变多，再引入 Doppler、Infisical 这样的集中式服务。

另外，[direnv](https://direnv.net/) 可以在进入目录时加载变量，但它需要配合上面的存储或获取方式。GitHub Actions Secrets 的[读取 API](https://docs.github.com/en/rest/actions/secrets#get-a-repository-secret) 只返回元数据，也不适合当作下载本地 `.env` 的仓库；[Codespaces Secrets](https://docs.github.com/en/codespaces/managing-your-codespaces/managing-your-account-specific-secrets-for-github-codespaces) 服务的是云端开发环境，普通本地克隆不会因此拿到变量。

无论选哪一条，最后都在一个全新目录里试一次：只拉代码，从预定的位置获取开发密钥，安装依赖，启动项目，再访问一个依赖这些变量的功能。之前的 [Git worktree 文章](/blog/git-worktree-parallel)里也提过，新工作目录不会带上被忽略的本地环境文件；这套获取流程配好后，开工作树同样能复用。

换电脑时能顺畅继续开发，靠的就是把“代码在哪里”和“密钥从哪里取”都安排好。
