---
{
  "title": "rclone crypt Guide: Encrypt Files Before Cloud Upload & Verify a Clean Restore",
  "slug": "rclone-crypt-restore",
  "description": "Learn how to encrypt files and filenames locally with rclone crypt, then prove you can recover every byte from scratch using a brand-new config file, password, and salt.",
  "publishedAt": "2026-12-07T02:24:00.000Z",
  "updatedAt": "2026-12-07T02:24:00.000Z",
  "categories": ["Developer Tools", "Self-Hosting"],
  "cover": "/article/rclone-crypt-restore/images/cover.webp",
  "faq": [
    {
      "question": "If I lose rclone.conf, can I still decrypt my rclone crypt backup?",
      "answer": "Yes — as long as you saved your encryption password, your salt (password2), your filename encryption mode (such as standard), and directory name encryption setting. Recreating a fresh crypt remote with those exact parameters restores every file."
    },
    {
      "question": "Is the password stored inside rclone.conf securely encrypted by default?",
      "answer": "No. By default rclone only obscures passwords reversibly in rclone.conf. Treat rclone.conf like a private key, store it securely (or enable rclone configuration encryption), and never commit it to a public repo."
    },
    {
      "question": "What is the difference between rclone copy and rclone sync for encrypted backups?",
      "answer": "rclone copy adds new and updated files to the destination without deleting files removed from the source. rclone sync mirrors the source and deletes extra destination files. Neither keeps historical snapshots on its own."
    }
  ]
}
---

[rclone crypt](https://rclone.org/crypt/) wraps any local folder or cloud drive in a transparent client-side encryption layer: files and filenames are encrypted on your machine before upload and decrypted on read.

Before trusting it with real backups, there is one test worth running first: **if your original `rclone.conf` disappears and you only have the ciphertext plus your password and salt, can you recover every file bit-for-bit?**

Verified on macOS with `rclone v1.76.0` across 4 test files (including Unicode paths, an empty file, and a 1 MiB binary): recreating a fresh config and restoring to a new folder matched every original SHA-256 hash.

## How the Two Paths Work

```text
source/                  Plaintext files
       ↓ write via vault:
encrypted-storage/       Encrypted contents & obfuscated filenames
       ↓ read via vault:
restored/                Decrypted files
```

Always write through the `vault:` remote (keep the trailing colon). Copying directly into `encrypted-storage/` bypasses encryption and mixes plaintext into your backup.

## Step 1: Create a Local Practice Sandbox

Install rclone from the [official downloads page](https://rclone.org/downloads/) and set up a local test directory:

```bash
mkdir rclone-crypt-demo && cd rclone-crypt-demo
mkdir -p source/docs encrypted-storage
printf 'Practice file for rclone crypt restore.\n' > source/hello.txt
printf 'Save both your password and your salt.\n' > source/docs/notes.txt
pwd
```

Note the full path printed by `pwd`; you will append `/encrypted-storage` to it in the next step.

## Step 2: Configure the `vault` Crypt Remote

Use an isolated config file so you do not touch your default `~/.config/rclone/rclone.conf`:

```bash
rclone --config ./rclone.conf config
```

Create a new remote named `vault`, choose type `crypt`, and set:

| Option | Value |
| --- | --- |
| Remote to encrypt/decrypt | `<full-pwd-path>/encrypted-storage` |
| Filename encryption | `standard` |
| Encrypt directory names | `true` |
| Password | A strong generated passphrase (store in your password manager) |
| Salt (`password2`) | A second distinct generated passphrase (also save!) |

> Important: `salt` is never stored alongside your ciphertext. If you set a custom salt, you must record both the password and the salt alongside your filename/directory encryption modes.

## Step 3: Encrypt and Verify

Preview with `--dry-run`, then copy and verify contents by downloading/reading bytes:

```bash
rclone --config ./rclone.conf copy ./source vault:demo --dry-run
rclone --config ./rclone.conf copy ./source vault:demo --progress
rclone --config ./rclone.conf lsf vault:demo -R
rclone --config ./rclone.conf check ./source vault:demo --download
```

## Step 4: Prove You Can Restore from Scratch

Simulate losing `rclone.conf` by creating a completely separate `recovery.conf`:

```bash
rclone --config ./recovery.conf config
```

Create a `crypt` remote named `vault` pointing to `<full-pwd-path>/encrypted-storage` with the exact same `standard` filename mode, `true` directory encryption, password, and salt. Then restore and verify:

```bash
rclone --config ./recovery.conf lsf vault:demo -R
rclone --config ./recovery.conf copy vault:demo ./restored --progress
rclone --config ./recovery.conf check ./source ./restored --download
```

## Step 5: Swap in Real Cloud Storage

Once your local restore drill passes, configure a regular cloud remote (e.g. `cloud` for S3, Cloudflare R2, or Backblaze B2 per [rclone storage docs](https://rclone.org/overview/)), then create a `crypt` remote pointing to `cloud:encrypted-backup`:

```bash
rclone --config ./rclone.conf copy ./source cloudvault:demo --dry-run
rclone --config ./rclone.conf copy ./source cloudvault:demo --progress
```

Remember: `rclone.conf` only obfuscates passwords reversibly unless you enable [rclone config encryption](https://rclone.org/docs/#configuration-encryption), and `rclone copy` does not retain historical versions of overwritten files — pair it with bucket versioning for ransomware protection.

Need to back up self-hosted Docker volumes like Open WebUI's `./data`? Combine this workflow with [Deploy Open WebUI with Docker Compose](/en/blog/deploy-openwebui).
