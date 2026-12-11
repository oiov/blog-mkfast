---
{
  "title": "ntfy Notifications for Scripts: Keep the Job's Exit Code",
  "slug": "ntfy-script-notifications",
  "description": "Send ntfy alerts when scripts finish, preserve their exit codes, and configure private Docker topics. Includes tested Bash commands and iOS background delivery.",
  "publishedAt": "2026-12-11T01:48:00.000Z",
  "categories": ["Developer Tools", "Self-Hosting"],
  "cover": "/article/ntfy-script-notifications/images/cover.webp",
  "faq": [
    {
      "question": "Can I try ntfy without registering or adding a credit card?",
      "answer": "Yes. The public ntfy.sh service has a free, no-signup entry point for subscribing and publishing. It has usage and request limits; reserved topics and higher quotas are available through paid plans. The self-hosted software is free, while your hardware, hosting, domain, and network have separate costs."
    },
    {
      "question": "Why does publishing succeed without a notification appearing on my phone?",
      "answer": "A successful publish confirms that the server accepted the message. Check the app's server URL, topic, credentials, and system notification settings, then test with the phone locked. Self-hosted iOS delivery also needs upstream-base-url; Android self-hosted subscriptions need the appropriate instant-delivery and background settings."
    },
    {
      "question": "Can an ntfy token be restricted to publishing only?",
      "answer": "A token inherits its user's permissions. Create a regular publisher user, grant write-only access to the required topic, and issue a token for that user. Avoid distributing an administrator's token to routine scripts."
    },
    {
      "question": "Does the official macOS ntfy package include a supported server?",
      "answer": "The official macOS package supports the publish and subscribe client commands. This article's local server was compiled from version 2.38.4 using the development instructions. Use a supported Linux installation or Docker deployment for a regular self-hosted server."
    },
    {
      "question": "Does a notification failure change the wrapped command's exit status?",
      "answer": "The wrapper saves the command's exit code before publishing, reports notification failures on standard error, and exits with the saved code. A command exiting 7 still exits 7 when delivery fails. A successful command stays at exit 0 even if its notification fails; inspect standard error for delivery errors."
    }
  ]
}
---

ntfy turns an HTTP request into a notification. A small Bash wrapper can report success or failure when a command finishes while preserving the command's original exit code.

After setting up [Uptime Kuma monitoring](/en/blog/uptime-kuma-status-page), I wanted another kind of alert: tell me when a long-running task has finished. A video conversion, download, or backup should be able to report its own result.

For example, I can start an [FFmpeg conversion](/en/blog/ffmpeg-video-compress), work on something else, and receive a message when it exits. The publisher only needs an HTTP client.

## Receive one test message using the public service

[ntfy.sh](https://ntfy.sh/) offers a free entry point without signup. Topics are created on use; the subscriber and publisher need the same name. The public service has request and usage limits, with paid plans for reserved topics and higher quotas.

In Bash or zsh, generate a topic name:

```bash
NTFY_TOPIC="oiov-$(openssl rand -hex 12)"
printf '%s\n' "$NTFY_TOPIC"
```

Install the Android or iOS app through the [official download links](https://docs.ntfy.sh/subscribe/phone/). Add a subscription with `https://ntfy.sh` as the server and the complete name printed by the terminal as the topic. Allow system notifications, then publish from the same terminal:

```bash
curl --fail --silent --show-error \
  -H 'Title: Test notification' \
  --data-binary 'Test notification: the script has finished' \
  "https://ntfy.sh/$NTFY_TOPIC"
```

Test once with the screen on and once with the phone locked. This checks server acceptance and background delivery separately.

Anyone who knows an anonymous public topic's name can read or publish to it. Use an unpredictable name and send brief, non-sensitive results. A private instance gives you explicit access controls. The no-signup public entry point needs no credit card; self-hosting has separate hardware, hosting, domain, and network costs.

## Wrap an existing command

Save the following as `notify-run.sh`. It takes a job name followed by a command and its arguments:

```bash
#!/usr/bin/env bash
set -u

if (( $# < 2 )); then
  printf 'Usage: %s JOB_NAME COMMAND [ARG...]\n' "$0" >&2
  exit 64
fi

: "${NTFY_URL:?Set NTFY_URL to the full topic URL}"
job_name=$1
shift

"$@"
job_status=$?

if (( job_status == 0 )); then
  title='Job succeeded'
  priority=3
  tag=white_check_mark
else
  title='Job failed'
  priority=4
  tag=warning
fi

curl_args=(--fail --silent --show-error --connect-timeout 5 --max-time 10)
if [[ -n ${NTFY_TOKEN:-} ]]; then
  curl_args+=(-H "Authorization: Bearer $NTFY_TOKEN")
fi

curl "${curl_args[@]}" \
  -H "Title: $title" \
  -H "Priority: $priority" \
  -H "Tags: $tag" \
  --data-binary "$job_name: exit=$job_status" \
  "$NTFY_URL" >/dev/null ||
  printf 'Notification failed; job exit=%s\n' "$job_status" >&2

exit "$job_status"
```

The headers come from the [publishing API](https://docs.ntfy.sh/publish/). `Title` sets the title, priorities 3 and 4 mean default and high, and `Tags` adds the corresponding emoji. Titles here use simple ASCII; the job name and message body can contain Unicode.

In the terminal where you generated the topic, try one successful command and one failure:

```bash
export NTFY_URL="https://ntfy.sh/$NTFY_TOPIC"

bash notify-run.sh 'demo success' sh -c 'exit 0'
printf 'exit=%s\n' "$?"

bash notify-run.sh 'demo failure' sh -c 'exit 7'
printf 'exit=%s\n' "$?"
```

Expect `Job succeeded` and `Job failed`, with terminal exit codes 0 and 7. Replace the test command with your existing script:

```bash
bash notify-run.sh 'nightly backup' bash ./backup.sh
```

The important line is `job_status=$?`, immediately after the command. Capturing `$?` after curl would capture delivery status instead of the job's result.

Connection and total timeouts keep the publishing attempt bounded. A notification failure is written to standard error, and the wrapper returns the original job status. If the job succeeds but delivery fails, it still exits 0; inspect standard error for the notification failure.

## Self-host with separate publisher and reader accounts

For a private instance, use a regular account that can publish to one topic and another that can only read it.

This Linux Compose setup follows the [Docker installation](https://docs.ntfy.sh/install/#docker) and [access-control documentation](https://docs.ntfy.sh/config/#access-control), pinned to `v2.38.4`. My delivery experiment used the same version compiled from source on macOS. The official macOS package provides client commands; the development guide describes building a local server.

In a dedicated directory, create `config` and `data` folders, then save `compose.yaml`:

```yaml
services:
  ntfy:
    image: binwiederhier/ntfy:v2.38.4
    command: serve
    restart: unless-stopped
    ports:
      - "127.0.0.1:8787:80"
    volumes:
      - ./config:/etc/ntfy:ro
      - ./data:/var/lib/ntfy
```

Save this as `config/server.yml`:

```yaml
base-url: "http://127.0.0.1:8787"
listen-http: ":80"
cache-file: "/var/lib/ntfy/cache.db"
auth-file: "/var/lib/ntfy/auth.db"
auth-default-access: "deny-all"
enable-login: true
```

`deny-all` disables default access. Both the message cache and authentication database live in the mounted data directory, which must survive container replacement. The default cache duration is 12 hours, allowing clients to retrieve messages after a short disconnection.

Start the service once to create the database, then add accounts:

```bash
docker compose up -d
docker compose logs --tail=20 ntfy

docker compose exec ntfy ntfy user add sender
docker compose exec ntfy ntfy user add reader
docker compose exec ntfy ntfy access sender job-alerts wo
docker compose exec ntfy ntfy access reader job-alerts ro
docker compose exec ntfy ntfy token add --expires=30d --label=scripts sender
```

Enter each user's password interactively. `wo` grants write-only access; `ro` grants read-only access. The final command creates a publisher token that expires in 30 days. Tokens inherit their user's permissions, so restrict the regular account before issuing a token for a script.

Supply that token privately through `NTFY_TOKEN` and set the complete topic URL:

```bash
export NTFY_URL='http://127.0.0.1:8787/job-alerts'
# Configure NTFY_TOKEN in the task's environment before running this.
bash notify-run.sh 'private backup' bash ./backup.sh
```

Open `http://127.0.0.1:8787` in a browser, sign in as `reader`, and subscribe to `job-alerts`. On a VPS, the port is bound to server loopback; forward it to your computer for initial setup:

```bash
ssh -L 8787:127.0.0.1:8787 user@your-server.example
```

For ways to store and share development secrets, see the [.env and API key guide in Chinese](/blog/sync-dev-env-secrets). Scheduled jobs need their own environment configuration; cron does not automatically inherit variables exported in your terminal.

## What the local test delivered

I built the ntfy `2.38.4` server and web app from source on an Apple Silicon Mac, then ran the wrapper with the system Bash `3.2.57`. The service listened only on `127.0.0.1:8787`, using the topic `oiov-script-demo`.

![The local ntfy web app showing Job succeeded with exit=0 and Job failed with exit=7](/article/ntfy-script-notifications/images/notifications.webp)

This screenshot shows the in-app message list. The sidebar says browser system notifications are disabled. The tested receivers were the web app and a live JSON subscription; phone delivery needs the screen-on and locked-screen checks described above.

| Test | Observed result |
| --- | --- |
| Successful job | `Job succeeded`; wrapper exits 0 |
| Job exits 7 | `Job failed`; wrapper exits 7 |
| Delivery endpoint unreachable, job exits 7 | Delivery error on stderr; wrapper still exits 7 |
| Successful job, private-topic token omitted | HTTP 403 and delivery error; job status remains 0 |

Anonymous publishing, anonymous reading, publisher reads, publishing to a different topic, and reader publishing all returned HTTP `403`. The authenticated live JSON subscriber received both success and failure messages, and the cache endpoint returned them as well.

That verifies the job status, reception, and topic permissions together.

## Add HTTPS and phone background delivery

On a phone, `127.0.0.1` refers to the phone itself. To reach your VPS remotely, point a hostname at it, configure an HTTPS reverse proxy, and change `base-url` to the actual URL, such as `https://notify.example.com`.

If Caddy already manages your hostnames and certificates, follow its [reverse-proxy guide](https://caddyserver.com/docs/quick-starts/reverse-proxy) to add a site:

```caddyfile
notify.example.com {
    reverse_proxy 127.0.0.1:8787
}
```

DNS must point to the server, and Caddy must accept traffic on ports 80 and 443. When the proxy and ntfy run on the same host, keep the loopback port binding and add `behind-proxy: true` to `server.yml` so ntfy applies limits to actual visitors. Restart with `docker compose restart ntfy` after configuration changes.

In the phone app, use the HTTPS server URL, sign in with the reader account, and subscribe to `job-alerts`. For self-hosted Android subscriptions, check the [instant-delivery documentation](https://docs.ntfy.sh/subscribe/phone/#instant-delivery) and the device's background restrictions.

### Self-hosted iOS delivery needs an upstream wake-up

For the official iOS app, add this to `config/server.yml`:

```yaml
upstream-base-url: "https://ntfy.sh"
```

The [iOS delivery documentation](https://docs.ntfy.sh/config/#ios-instant-notifications) describes the flow: the self-hosted server sends a wake-up request upstream containing the message ID and a hash of the topic URL, then the phone fetches the message body from your server. Your server must reach the upstream service, and your phone must reach your instance.

After a successful publish, test again with the phone locked. Check server logs for `Unable to publish poll request`, then the app's server URL, credentials, and system notification settings. A message in the web list confirms server reception; the background notification has additional delivery steps.

A machine that loses power or connectivity cannot reach the last lines of its script. Monitor that kind of outage from an independent device. For routine commands, start by wrapping one real job and let its result report back when it finishes.
