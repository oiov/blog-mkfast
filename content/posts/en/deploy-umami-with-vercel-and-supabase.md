---
{
  "title": "Free Umami v3 Analytics on Vercel & Supabase (Fix Port 6543/5432 Build Errors)",
  "slug": "deploy-umami-with-vercel-and-supabase",
  "description": "Deploy privacy-friendly Umami v3.5.x analytics for free using Vercel and Supabase Postgres, configure APP_SECRET and dual 6543/5432 connection strings so Prisma migrations never fail, and proxy /stats/ to bypass ad blockers.",
  "publishedAt": "2026-12-07T02:08:00.000Z",
  "updatedAt": "2026-12-07T02:08:00.000Z",
  "categories": ["Self-Hosting", "Developer Tools"],
  "cover": "/media/dda28004d846e1661639.png",
  "faq": [
    {
      "question": "Does Umami v3 still use HASH_SALT?",
      "answer": "No. Umami v3 (verified at v3.5.1) replaced HASH_SALT with APP_SECRET. Generate a 32-byte random hex string with openssl rand -hex 32."
    },
    {
      "question": "Why does deploying Umami on Vercel with Supabase fail during Prisma migration?",
      "answer": "Prisma migrations cannot run over Supabase's Transaction Pooler on port 6543. Since Umami v3.2.0, you should configure both DATABASE_URL (port 6543 with ?pgbouncer=true&connection_limit=1) for runtime queries and DIRECT_DATABASE_URL (port 5432) for migrations."
    },
    {
      "question": "What are the default Umami admin credentials?",
      "answer": "The default username is admin and the default password is umami. Change the password immediately after your first sign-in."
    },
    {
      "question": "How do I prevent ad blockers from blocking Umami's script.js?",
      "answer": "Host Umami on a custom subdomain or proxy /stats/:match* to your Umami host via vercel.json rewrites, then load /stats/script.js from your own domain."
    }
  ]
}
---

[Umami](https://github.com/umami-software/umami) (verified at `v3.5.1`) is a lightweight, cookie-free, GDPR-friendly web analytics alternative you can self-host for free on **Vercel Hobby + Supabase Free**.

Two critical changes in Umami v3 break older v2 tutorials: **`HASH_SALT` is now `APP_SECRET`**, and you should provide **both `DATABASE_URL` (port `6543`) and `DIRECT_DATABASE_URL` (port `5432`)** so Prisma migrations succeed during Vercel builds.

> Live public dashboard example: [vmail.dev analytics](https://umami.oiov.dev/share/aFjAtnzx79htvHxI/vmail.dev)

## Prerequisites

- A GitHub account to fork [umami-software/umami](https://github.com/umami-software/umami)
- A [Vercel](https://vercel.com) account (Umami v3 requires Node.js `20.19+`, `22 LTS` recommended)
- A [Supabase](https://supabase.com) account (PostgreSQL `12.14+`)

## Step 1: Grab Both Supabase Connection Strings

Create a new Supabase project and open **Settings → Database** (or click **Connect**). Prepare two URIs per the [official Umami Supabase guide](https://umami.is/docs/guides/running-on-supabase):

```bash
# 1. Runtime queries (Transaction Pooler, port 6543)
DATABASE_URL=postgresql://[db-user].[project-ref]:[db-password]@aws-0-[aws-region].pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1

# 2. Build & Prisma migrations (Session / Direct, port 5432)
DIRECT_DATABASE_URL=postgresql://[db-user].[project-ref]:[db-password]@aws-0-[aws-region].pooler.supabase.com:5432/postgres
```

![Supabase connection string settings](/media/87a5598bd87bb7d624d5.png)

## Step 2: Import into Vercel and Set Environment Variables

1. Fork [umami-software/umami](https://github.com/umami-software/umami) and click **Add New Project** in Vercel.
2. Generate a secret key locally: `openssl rand -hex 32`.
3. Add three Environment Variables in Vercel:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Port `6543` Supabase pooler URI for serverless runtime traffic |
| `DIRECT_DATABASE_URL` | Port `5432` direct/session URI for Prisma schema migrations |
| `APP_SECRET` | 32-byte random string (replaces legacy `HASH_SALT`) |

![Vercel environment variables panel](/media/52e9372fa2b030489146.png)

Click **Deploy**. Once live, sign in with username `admin` and password `umami`, and change the password right away.

## Step 3: Add Tracking & Proxy Past Ad Blockers

In Umami, open **Websites → Add website** and drop the snippet into your site `<head>`:

```html
<script
  defer
  src="https://your-umami-domain/script.js"
  data-website-id="your-website-id"
></script>
```

To reduce ad-blocker drops on a Vercel-hosted site, proxy `/stats/*` to your Umami domain in `vercel.json` and load `/stats/script.js`:

```json
{
  "rewrites": [
    {
      "source": "/stats/:match*",
      "destination": "https://your-umami-domain/:match*"
    }
  ]
}
```

## Notes on Supabase Free Tier

Supabase pauses free projects after 7 days of zero database activity. A live blog with daily visits naturally keeps it awake; idle staging databases should be woken periodically or upgraded.

Building out a full free self-hosted stack? Pair Umami with [Cloudflare Workers Free Tier](/en/blog/cloudflare-workers-free-tool) or [WR.DO](/en/blog/wr-do-step-by-step-deploy).
