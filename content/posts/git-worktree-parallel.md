---
{
  "title": "同时改两个功能，用 Git worktree 少切几次分支",
  "slug": "git-worktree-parallel",
  "description": "给每个任务单独开一个工作目录，写到一半的代码可以留在原地。用一个小仓库演示 Git worktree 的创建、并行修改、合并与清理，也聊聊让 AI 同时改代码时要分开什么。",
  "publishedAt": "2026-12-02T14:00:00.000Z",
  "categories": ["工具分享"],
  "cover": "/article/git-worktree-parallel/images/cover.webp"
}
---

一个功能写到一半，突然要修另一个问题。切分支之前，先看一眼 `git status`：改了几个文件，还有新文件没提交。接着就是 stash、切分支、修问题，再回来找刚才的进度。

Git 自带的 `worktree` 能省掉中间这几步：**给另一个分支开一个目录，原来的代码和未提交修改留在原地。** 两边各开一个编辑器窗口，想改哪边就进哪个目录。

同时让两个 AI 编程助手做不同任务，也可以这么安排。每个任务占一个目录、一个分支，最后再合并。

## 多一个目录，还是同一个仓库

假设原项目叫 `demo`，可以把目录摆成这样：

```text
demo/         → main
demo-search/  → feat/search
demo-fix/     → fix/typo
```

上面三个是同级目录。`demo-search` 和 `demo-fix` 都是从 `demo` 创建的关联工作树。

按照 [Git 官方文档](https://git-scm.com/docs/git-worktree)的说明，它们共享仓库的提交历史、对象和分支引用，各自保留工作文件、暂存区和 `HEAD`。所以你在搜索目录里执行 `git add`，不会把修复目录里的文件一起暂存。

| 内容 | 多个 worktree 之间的关系 |
| --- | --- |
| 工作文件、未提交修改 | 各自独立 |
| 暂存区、当前检出的提交 | 各自独立 |
| 提交历史、分支、标签 | 共享 |
| 仓库级 Git 配置 | 默认共享 |
| 依赖目录、本地环境文件 | 创建时不会从原目录自动带过去 |

比起再 clone 一份，这样无需另建一套本地仓库历史。在其中一个目录提交后，其他目录已经能找到那个提交；至于文件什么时候变过来，仍然由 merge、cherry-pick 等操作决定。

## 用一个小仓库走一遍

下面这套流程在 macOS、Git 2.50.1 上跑过。示例只操作新建的测试目录，命令在 Bash 或 zsh 中执行。

先找一个空目录，建个有初始提交的小仓库。Git 需要已经配置好提交用的姓名和邮箱。

```bash
mkdir demo
cd demo
git init -b main
printf '# Demo\n' > README.md
git add README.md
git commit -m "init"
```

创建搜索功能的分支和目录：

```bash
git worktree add -b feat/search ../demo-search main
```

这条命令里，`-b feat/search` 表示新建分支，`../demo-search` 是新目录的位置，最后的 `main` 是起点。写明起点，就不用猜当前终端停在哪个分支上。

进到新目录，留一个没提交的文件：

```bash
cd ../demo-search
printf '搜索页面还在写\n' > search.txt
git status --short
```

输出会包含：

```text
?? search.txt
```

现在让搜索功能停在这里，去处理另一个任务。

## 原地保留进度，另开目录修问题

回到主目录，从 `main` 再开一条修复分支：

```bash
cd ../demo
git worktree add -b fix/typo ../demo-fix main
cd ../demo-fix
```

这个目录里有 `README.md`，没有刚才没提交的 `search.txt`。修改标题并提交：

```bash
printf '# Worktree Demo\n' > README.md
git add README.md
git commit -m "fix: clarify demo title"
```

然后回到搜索目录：

```bash
cd ../demo-search
cat search.txt
git status --short
```

刚才的“搜索页面还在写”和 `?? search.txt` 都还在。修复分支上的提交也没有改动这里的 `README.md`。我在测试仓库里检查了这两点，这正是 worktree 用起来省事的地方：做到一半的东西可以直接放着。

把搜索任务也提交：

```bash
git add search.txt
git commit -m "feat: add search notes"
```

想看目录和分支的对应关系，在哪个工作树里都能执行：

```bash
git worktree list
```

如果分支已经存在，创建工作树时去掉 `-b`：

```bash
git worktree add ../demo-review review-branch
```

这里的 `review-branch` 换成你已有、且没有被其他工作树检出的分支。

## 合并完成，再收掉目录

回主目录，合并这两个任务：

```bash
cd ../demo
git merge fix/typo
git merge feat/search
```

例子里两边改的是不同文件，合并后能同时看到修改后的 `README.md` 和新增的 `search.txt`。真实项目改到同一段代码时，照常处理合并冲突；目录分开只负责让开发过程互不打扰。

确认代码已经合并、任务目录也没有需要留下的本地文件，再清理：

```bash
git worktree remove ../demo-fix
git worktree remove ../demo-search
git branch -d fix/typo feat/search
git worktree list
```

`worktree remove` 删除关联工作目录，分支还会保留；后面的 `branch -d` 才清理已经合并的分支。执行完，列表里只剩主目录。

## 两个很容易碰到的提示

**同一个分支已经在别处打开。** 默认情况下，Git 会阻止同一个本地分支同时被两个工作树检出。我在测试中再用 `feat/search` 创建目录，得到了 `already used by worktree` 的报错。

先执行 `git worktree list` 找到原目录，直接去那里继续。另一个任务需要独立改动时，给它建一个新分支。

**目录还有没提交的文件，删不掉。** 我试着在 `search.txt` 尚未提交时移除搜索工作树，Git 返回了 `contains modified or untracked files`。它会阻止普通的删除操作。

进到那个目录，用 `git status --short`、`git diff` 看清留下的内容，需要的修改先提交，本地文件另行保存，再回来移除。`--force` 会绕过这层检查并删除目录里的未提交内容，清理日常任务用普通 `remove` 就够了。

如果以前直接删过关联目录，可以先预览残留记录：

```bash
git worktree prune --dry-run --verbose
```

确认列出的是已经不存在、也无需恢复的目录后，再执行 `git worktree prune` 清理登记信息。以后交给 `worktree remove` 一起处理更方便。

## 让 AI 并行写代码时，还要分开运行环境

我会按任务给 AI 分目录，比如一个改搜索页，另一个修样式。启动助手前先检查当前路径和分支，交付时各自提交，再由主目录合并。这样检查 diff 时，也容易看出每个任务动了什么。

不过，工作树只隔开文件。真实项目还要留意这几件事：

- **依赖重新准备。** 被 Git 忽略的 `node_modules`、`.env.local` 不会随新工作树出现。按项目说明安装依赖，只配置当前任务需要的环境变量。
- **开发端口分开。** 两个目录的服务都想监听 `3000`，照样会冲突。给它们分别指定端口。
- **数据库和外部服务仍然可能共用。** 两份配置指向同一个数据库时，改表和写数据会互相影响；需要隔离测试数据时，单独配置测试实例。

如果你正准备试一个能读文件、执行命令的助手，可以接着看之前的 [Hermes Agent 上手记录](/blog/hermes-agent-server)。把助手开在对应任务目录里，再给它明确的修改范围。

下次手上有个功能没写完，又临时冒出一个小修复，先试一句：

```bash
git worktree add -b fix/your-issue ../project-fix main
```

原来的编辑器窗口留着，去新目录把问题修完就行。
