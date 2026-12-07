---
{
  "title": "Deploy Sink URL Shortener on Cloudflare Workers & D1 (v0.3.5 Guide)",
  "slug": "sink-deploy",
  "description": "Self-host Sink v0.3.5 on Cloudflare Workers + D1 + KV with Git integration, avoid the build-vs-runtime variable trap and HTTP 423 error, and connect Sink's built-in MCP server.",
  "publishedAt": "2026-12-07T02:28:00.000Z",
  "updatedAt": "2026-12-07T02:28:00.000Z",
  "categories": ["Cloudflare", "Self-Hosting"],
  "cover": "/media/a56343343d8ff1695592.png",
  "faq": [
    {
      "question": "Should Sink be deployed on Cloudflare Workers or Cloudflare Pages?",
      "answer": "Deploy Sink on Cloudflare Workers using Workers Builds + Git integration. Official Cloudflare Pages deployment is deprecated, and Sink v0.3.x now uses D1 as the authoritative link store with KV as a read cache."
    },
    {
      "question": "Why does pnpm deploy:worker fail with missing DEPLOY_D1_DATABASE_ID or DEPLOY_KV_NAMESPACE_ID?",
      "answer": "Because DEPLOY_* variables must be added under Settings → Build → Variables and secrets, not under the Worker's runtime Variables and Secrets tab. The build script reads them to generate wrangler.deploy.jsonc and run D1 migrations."
    },
    {
      "question": "How do I fix HTTP 423 (storage not ready) when creating my first short link?",
      "answer": "After signing in to /dashboard for the first time, open Dashboard → Links once to trigger one-time storage initialization. Creating links works immediately afterward."
    },
    {
      "question": "Can I self-host Sink on a VPS with Docker instead of Cloudflare?",
      "answer": "Yes. The Sink maintainer provides a sibling project called Slite (github.com/miantiao-me/Slite) built for Node.js 24+ and Docker with a matching API contract."
    }
  ]
}
---

[Sink](https://github.com/miantiao-me/Sink) (formerly `ccbikai/Sink`, now `miantiao-me/Sink`, verified at `v0.3.5`) is an open-source, serverless URL shortener and click analytics engine built natively for Cloudflare. All you pay for is your domain name.

Older 2024 guides still point to Cloudflare Pages and KV-only storage. In `v0.3.x`, **Cloudflare Pages deployment is deprecated** — Sink now runs on **Nuxt 4 + Cloudflare Workers + D1 (authoritative store) + KV (edge read cache)** following the [official Sink Workers guide](https://docs.sink.cool/deployment/workers).

![Sink dashboard preview](/article/sink/default-0.png)

## Architecture in Sink v0.3.x

- **Cloudflare D1 (`DB`, required)**: Authoritative database for links and listings.
- **Cloudflare KV (`KV`, required)**: Write-through read cache for sub-millisecond edge redirects.
- **Analytics Engine (`ANALYTICS`, recommended)**: Click logs, referrers, countries, and device breakdowns.
- **R2 (`R2`, optional)** & **Workers AI (`AI`, optional)**: JSON backups, social previews, and AI-generated slugs.

If you prefer Docker on your own VPS, check out Sink's Node.js 24+ sibling project [Slite](https://github.com/miantiao-me/Slite).

## Step 1: Create D1, KV, and Analytics Token in Cloudflare

1. **Fork the repo**: Fork [miantiao-me/Sink](https://github.com/miantiao-me/Sink) to your GitHub account.
2. **Create a D1 database**: Open **Storage & Databases → D1 SQL Database**, create a database named `sink`, and copy its **Database ID**.
3. **Create a KV namespace**: Open **Storage & Databases → Workers KV**, create a namespace named `sink`, and copy its **Namespace ID**.
4. **Optional Analytics Token**: Enable Workers Analytics Engine (default dataset `sink`) and create a [Cloudflare API Token](https://developers.cloudflare.com/fundamentals/api/get-started/create-token) with `Account → Account Analytics → Read`.

## Step 2: Connect Git to Cloudflare Workers

Go to **Compute (Workers) → Workers & Pages → Create → Import a repository**, select your forked Sink repo, and configure:

- **Production branch**: `master`
- **Build command**: `pnpm build`
- **Deploy command**: `pnpm deploy:worker`

### Don't Mix Up Build Variables and Runtime Variables

This is the #1 reason first-time Sink deployments fail — Cloudflare splits build-time and runtime variables into two separate panels:

**1. Build Variables (`Settings → Build → Variables and secrets`)**

Used by `pnpm deploy:worker` to generate `wrangler.deploy.jsonc` and run D1 migrations without committing IDs to Git:

| Variable | Required | Value |
| --- | --- | --- |
| `DEPLOY_D1_DATABASE_ID` | Yes | Your D1 Database ID from Step 1 |
| `DEPLOY_KV_NAMESPACE_ID` | Yes | Your KV Namespace ID from Step 1 |
| `DEPLOY_D1_DATABASE_NAME` | No | Defaults to `sink` |
| `DEPLOY_ANALYTICS_DATASET` | No | Defaults to `sink` |
| `DEPLOY_R2_BUCKET_NAME` | No | Optional R2 bucket name |

**2. Runtime Variables (`Settings → Variables and Secrets`)**

| Variable | Type | Purpose |
| --- | --- | --- |
| `NUXT_SITE_TOKEN` | Secret | Dashboard login password & API/MCP Bearer token (8+ chars, no spaces) |
| `NUXT_CF_ACCOUNT_ID` | Text | Cloudflare Account ID (for reading Analytics Engine) |
| `NUXT_CF_API_TOKEN` | Secret | API Token with `Account Analytics Read` permission |

## Step 3: Bind Custom Domain & Initialize Storage

1. Trigger a build from `master` and wait for deployment to finish.
2. In your Worker's **Settings → Domains & Routes**, add your custom short domain (e.g. `s.example.com`).
3. Open `https://your-domain/dashboard` and sign in with `NUXT_SITE_TOKEN`.
4. **Important**: Click **Dashboard → Links** once before creating your first short link to run Sink's one-time storage initialization and avoid `HTTP 423 (storage not ready)`.

![Sink click analytics view](/article/sink/default-2.jpg)

## Bonus: Connect AI Agents via Sink's Built-in MCP Server

Sink exposes a built-in Model Context Protocol endpoint at `POST /api/mcp` authenticated with `NUXT_SITE_TOKEN`:

```bash
claude mcp add --transport http sink https://your-domain/api/mcp \
  --header "Authorization: Bearer your-nuxt-site-token"
```

## Sink vs. WR.DO

- Need a **pure, zero-server URL shortener** on Cloudflare? Stick with **Sink** (and review [Cloudflare Workers Free Tier limits](/en/blog/cloudflare-workers-free-tool)).
- Need **short links + custom-domain email + subdomains + R2 cloud storage** under one multi-user dashboard? Deploy [WR.DO](/en/blog/wr-do-step-by-step-deploy).
