---
{
  "title": "Git Worktree Tutorial: Work on Parallel Branches & AI Coding Agents Without Stashing",
  "slug": "git-worktree-parallel",
  "description": "Use git worktree to check out multiple branches in separate folders at once — keep half-finished work intact, run parallel AI coding agents cleanly, and avoid common worktree pitfalls.",
  "publishedAt": "2026-12-07T02:20:00.000Z",
  "updatedAt": "2026-12-07T02:20:00.000Z",
  "categories": ["Developer Tools"],
  "cover": "/article/git-worktree-parallel/images/cover.webp",
  "faq": [
    {
      "question": "How is git worktree different from cloning the repository twice?",
      "answer": "Linked worktrees share the same Git object database, commit history, branches, and tags while keeping separate working directories, staging areas, and HEAD pointers. Commits made in one worktree are immediately visible to the others without pushing or fetching."
    },
    {
      "question": "Why does Git say a branch is already used by worktree?",
      "answer": "By default, Git prevents checking out the same local branch in two worktrees simultaneously to avoid conflicting updates. Run git worktree list to jump to the existing folder, or create a new branch with -b."
    },
    {
      "question": "Do node_modules and .env.local get copied to a new git worktree?",
      "answer": "No. Git-ignored files and build artifacts are not duplicated when creating a linked worktree. Install dependencies, copy local env files, and assign distinct dev server ports per worktree."
    }
  ]
}
---

Halfway through a feature, an urgent bug report lands. Instead of running `git stash`, switching branches, fixing the bug, and untangling your stash later, **`git worktree` lets you check out a second branch in a sibling folder while leaving your unfinished edits untouched.**

It is also the cleanest way to run two AI coding agents in parallel on the same repository: one folder and one branch per task, then review and merge back into `main`.

## How Linked Worktrees Share State

```text
demo/         → main
demo-search/  → feat/search
demo-fix/     → fix/typo
```

Per the [official git-worktree documentation](https://git-scm.com/docs/git-worktree), all linked worktrees share history while isolating active edits:

| Item | Shared or Isolated? |
| --- | --- |
| Working files & uncommitted changes | Isolated per worktree |
| Staging area (index) & `HEAD` | Isolated per worktree |
| Commits, branches, and tags | Shared |
| Git-ignored files (`node_modules`, `.env.local`) | Not copied automatically |

## Step-by-Step Walkthrough

Verified on macOS with Git `2.50.1`. Start with a small demo repo:

```bash
mkdir demo && cd demo
git init -b main
printf '# Demo\n' > README.md
git add README.md && git commit -m "init"
```

Create a feature worktree and leave an uncommitted file inside it:

```bash
git worktree add -b feat/search ../demo-search main
cd ../demo-search
printf 'search WIP\n' > search.txt
git status --short
# ?? search.txt
```

Now leave `demo-search` exactly as it is and spin up a hotfix worktree from `main`:

```bash
cd ../demo
git worktree add -b fix/typo ../demo-fix main
cd ../demo-fix
printf '# Worktree Demo\n' > README.md
git add README.md && git commit -m "fix: clarify demo title"
```

Switch back to `../demo-search`: `search.txt` is still untracked and untouched, and `README.md` has not shifted under your feet. Finish and commit the feature:

```bash
cd ../demo-search
git add search.txt && git commit -m "feat: add search notes"
git worktree list
```

To check out an existing branch that is not active elsewhere, omit `-b`:

```bash
git worktree add ../demo-review review-branch
```

## Merge and Clean Up

```bash
cd ../demo
git merge fix/typo
git merge feat/search

git worktree remove ../demo-fix
git worktree remove ../demo-search
git branch -d fix/typo feat/search
```

`git worktree remove` deletes the working folder (refusing if there are uncommitted files unless you pass `--force`), while `git branch -d` removes the merged branch refs. If you manually deleted a worktree directory earlier, run `git worktree prune --dry-run --verbose` before `git worktree prune`.

## Running AI Coding Agents in Parallel

Assigning each AI agent its own worktree prevents file clobbering and keeps diffs reviewable. Remember that worktrees only isolate files, not runtime resources:

- **Dependencies & secrets**: Install packages (`pnpm install`) and copy only the `.env.local` values needed for that task.
- **Dev ports**: Run each worktree's dev server on a different port (`3000`, `3001`, etc.).
- **Databases**: Point concurrent tasks at isolated local SQLite/D1/Postgres instances if they run schema migrations.

Recording quick demos for separate branches? Compress them locally with [FFmpeg Video Compression Commands](/en/blog/ffmpeg-video-compress).
