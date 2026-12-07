---
{
  "title": "Cloudflare Workers Free Tier: Static Assets vs. Worker Limits (With a Live Tool)",
  "slug": "cloudflare-workers-free-tool",
  "description": "Host a free browser-based Unix timestamp converter on Cloudflare Workers Static Assets, and learn the exact billing boundaries between unlimited static requests, 100k daily Worker requests, KV, D1, and R2.",
  "publishedAt": "2026-12-07T02:00:00.000Z",
  "updatedAt": "2026-12-07T02:00:00.000Z",
  "categories": ["Cloudflare", "Developer Tools"],
  "cover": "/article/cloudflare-workers-free-tool/images/cover.webp",
  "faq": [
    {
      "question": "Are static files hosted on Cloudflare Workers Static Assets really free and unlimited?",
      "answer": "Yes. Under default Static Assets delivery (without run_worker_first or Workers Caching), requests served directly from Static Assets are free and unlimited on both Free and Paid plans, up to 20,000 files per Worker version and 25 MiB per file."
    },
    {
      "question": "What happens if I hit the 100,000 daily Worker request limit on the Free plan?",
      "answer": "Your Worker returns rate-limit errors until the daily quota resets at 00:00 UTC. Cloudflare does not automatically upgrade a Free account to Workers Paid or charge you overage fees."
    },
    {
      "question": "What does the 10 ms CPU time limit on Cloudflare Workers Free actually measure?",
      "answer": "It measures active JavaScript execution time on the CPU, not time spent waiting on network I/O or upstream fetch calls. Light API proxies and validation fit easily; heavy media transcoding or large compression jobs do not."
    },
    {
      "question": "Do I need a credit card to deploy a static site on Cloudflare Workers Free?",
      "answer": "No. You can sign up for Workers Free and deploy static HTML/CSS/JS tools to a workers.dev subdomain without adding a credit card or enabling Paid services."
    }
  ]
}
---

Every time you inspect logs and hit a raw Unix timestamp, opening an ad-heavy converter site gets old fast. You can host your own ad-free utility in two files on **Cloudflare Workers Static Assets** — where direct static asset requests are **free and unlimited**, while only requests that execute server-side Worker code count toward the **100,000 daily Worker request** free quota.

Below is the exact breakdown of what is free on Cloudflare Workers, followed by a complete, working Unix timestamp converter verified on Wrangler `4.170.0`.

## Understanding Cloudflare Workers Free Tier Boundaries

According to the [Cloudflare Workers Pricing page](https://developers.cloudflare.com/workers/platform/pricing/), the Free plan includes **100,000 Worker requests per day** (resetting at 00:00 UTC, shared across your account) and **10 ms of CPU time per invocation**. CPU time counts active compute only, not network wait time.

Where most developers get tripped up is separating static files from dynamic Worker executions:

| What Your App Does | Which Quota Applies |
| --- | --- |
| Serves HTML, CSS, JS directly via Static Assets | **Free and unlimited** requests; no storage fee |
| Runs timestamp, JSON, or Base64 logic in the browser | Runs on the visitor's device; **0 Worker requests** |
| Handles an API route or SSR page inside a Worker | Counts toward 100,000/day Worker requests & 10 ms CPU |
| Stores short links, SQL rows, or uploaded files | Checked separately against KV, D1, or R2 pricing |

Note two important rules from the [Static Assets Billing & Limitations docs](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) and [Workers Limits](https://developers.cloudflare.com/workers/platform/limits/#static-assets):

- Enabling `run_worker_first` or Workers Caching changes how requests are metered.
- Each Worker version supports up to **20,000 static files** with a **25 MiB** max size per file — plenty for developer utilities, docs, and portfolios.

## Build a Two-File Timestamp Converter

Create a fresh project folder with Node.js and npm:

```bash
mkdir my-time-tool && cd my-time-tool
npm init -y
npm install -D wrangler
mkdir public
```

Add `wrangler.jsonc` at the project root (no `main` entry point needed for a pure static tool):

```jsonc
{
  "name": "my-time-tool",
  "compatibility_date": "2026-12-01",
  "workers_dev": true,
  "assets": { "directory": "./public" }
}
```

Create `public/index.html`:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Unix Timestamp Converter</title>
<style>
  * { box-sizing: border-box; }
  body { max-width: 640px; margin: 64px auto; padding: 20px;
    background: #fff8e8; color: #171313; font: 18px/1.7 system-ui; }
  input, select, button { padding: 10px; font: inherit; max-width: 100%; }
  input { width: 100%; }
  button { background: #ffd84a; cursor: pointer; }
  pre { white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
<h1>Unix Timestamp Converter</h1>
<p>Convert Unix timestamps in seconds or milliseconds to UTC and local time.</p>
<form id="form">
  <label for="stamp">Timestamp</label>
  <input id="stamp" value="1704067200" inputmode="numeric" required>
  <p>
    <label for="unit">Unit</label>
    <select id="unit">
      <option value="1000">Seconds</option>
      <option value="1">Milliseconds</option>
    </select>
    <button type="submit">Convert</button>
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
      result.textContent = 'Enter a valid integer timestamp.';
      return;
    }
    const local = new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium', timeStyle: 'long'
    }).format(date);
    result.textContent = `UTC:   ${date.toISOString()}\nLocal: ${local}`;
  });
</script>
</html>
```

## Test Locally and Deploy

Preview locally with Wrangler:

```bash
npx wrangler dev
```

Test `1704067200` (Seconds) and `1704067200000` (Milliseconds) — both return `2024-01-01T00:00:00.000Z`. Once verified, authenticate and deploy to your free `workers.dev` subdomain:

```bash
npx wrangler login
npx wrangler deploy
```

## Two Common Pitfalls

1. **`compatibility_date` is newer than local `workerd`**: If Wrangler rejects today's date locally, step back a few days (such as `2026-12-01`) or upgrade Wrangler.
2. **404 after deployment**: Double-check that you ran `npx wrangler deploy` from the folder containing `wrangler.jsonc` and that `public/index.html` exists at the configured `assets.directory`.

## Scaling Up to KV, D1, or R2

When your utility grows beyond pure client-side logic, add bindings only when needed and check each product's metering:

- **[Workers KV](https://developers.cloudflare.com/kv/platform/pricing/)**: Metered separately on reads, writes, deletes, lists, and storage.
- **[Cloudflare D1](https://developers.cloudflare.com/d1/platform/pricing/)**: SQLite at the edge, metered on rows read, rows written, and storage (note: full table scans read more rows than they return).
- **[Cloudflare R2](https://developers.cloudflare.com/r2/pricing/)**: Zero egress fees, but storage plus Class A and Class B operations still have separate quotas.

Want to see real-world apps built on Cloudflare Workers + D1? Check out [Self-Host Vmail Temporary Email](/en/blog/deploy-vmail) and [Deploy Sink URL Shortener on Cloudflare Workers + D1](/en/blog/sink-deploy).
