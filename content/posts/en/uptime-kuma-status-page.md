---
{
  "title": "Uptime Kuma Setup: A Status Page with Down and Recovery Alerts",
  "slug": "uptime-kuma-status-page",
  "description": "Self-host Uptime Kuma with Docker Compose, publish a status page, and verify down and recovery alerts. Includes a real HTTP 503-to-200 test, Webhook setup, and refresh timing pitfalls.",
  "publishedAt": "2026-12-09T02:30:00.000Z",
  "updatedAt": "2026-12-11T01:48:00.000Z",
  "categories": ["Self-Hosting", "Developer Tools"],
  "cover": "/article/uptime-kuma-status-page/images/cover.webp",
  "faq": [
    {
      "question": "Is Uptime Kuma free to self-host?",
      "answer": "Uptime Kuma is MIT-licensed software and does not require a software subscription for self-hosting. Your always-on machine, VPS, domain, network connection, and chosen notification service have separate costs."
    },
    {
      "question": "Why does the public status page show old results after recovery?",
      "answer": "Monitor checks and public-page refreshes have separate intervals. The Uptime Kuma 2.5.13 page tested here defaults to a 300-second automatic refresh, and public endpoints also cache results. A monitor checking every 20 seconds does not make its public page update every 20 seconds."
    },
    {
      "question": "Why does a notification test succeed while actual outage alerts are missing?",
      "answer": "Edit the affected monitor, enable the saved notification channel, and save the monitor. The test button verifies the channel but does not prove that the monitor is using it. Also check retries, receiver logs, and device notification permissions."
    },
    {
      "question": "Why can a Docker monitor not reach a service on localhost?",
      "answer": "Inside a container, 127.0.0.1 refers to that container. Use a service name and internal port for another service on the same Compose network, or a reachable host address for a host process. Check its listening address and firewall rules too."
    },
    {
      "question": "Can Uptime Kuma run under a path such as /uptime?",
      "answer": "The official reverse-proxy guide does not support subdirectory deployment. Use a dedicated hostname, proxy its root path to Uptime Kuma, and forward the WebSocket Upgrade and Connection headers."
    }
  ]
}
---

Uptime Kuma adds HTTP checks, a public status page, and down/recovery alerts to small websites. The software is free; finish setup by triggering an actual test outage and confirming both alerts arrive.

Once you have a blog, a short-link service, and a self-hosted [Open WebUI instance](/en/blog/deploy-openwebui), opening every site to see whether it still works gets old. A small monitoring dashboard is more useful.

I tested Uptime Kuma 2.5.13 against an endpoint that changed from `200 OK` to `503`, then back to `200 OK`. Both transitions appeared in the dashboard and reached a local Webhook receiver. The public status page had a separate refresh schedule, which matters when checking the result.

## What the finished status page looks like

![Local Uptime Kuma public status page showing service health, uptime percentage, and an automatic refresh countdown](/article/uptime-kuma-status-page/images/status-page.webp)

Visitors get a service overview, recent check history, and uptime figures. The administrator chooses which monitors appear on the public page.

This screenshot is from my local test instance, with the interface in Chinese. Its uptime percentage includes the deliberate outage during a short test window; it is not a production availability measurement.

[Uptime Kuma](https://github.com/louislam/uptime-kuma) is MIT-licensed. Self-hosting requires no software subscription, while hardware, hosting, domains, and notification providers have their own costs. To detect an entire server going offline, run the monitor on a separate machine: a process on the failed server cannot send an alert after that machine loses power or connectivity.

For a small [Workers utility page](/en/blog/cloudflare-workers-free-tool), checking the public URL is a useful start. For an application with a database or an upstream API, use a health endpoint that checks the dependencies you care about. An HTTP 200 response from the home page only proves that this request succeeded.

## Deploy with Docker Compose

On an always-on Linux host with Docker and Compose v2 installed, create a dedicated directory and save this as `compose.yaml`:

```yaml
services:
  uptime-kuma:
    image: louislam/uptime-kuma:2
    restart: unless-stopped
    volumes:
      - ./data:/app/data
    ports:
      - "127.0.0.1:3001:3001"
```

This follows the [official Compose file](https://github.com/louislam/uptime-kuma/blob/2.5.13/compose.yaml), with the host port bound to loopback for an HTTPS reverse proxy. The `:2` tag follows the 2.x image line; the application version used in my experiment was [2.5.13](https://github.com/louislam/uptime-kuma/releases/tag/2.5.13).

```bash
docker compose up -d
docker compose logs --tail=50 uptime-kuma
```

Keep `./data` mounted at `/app/data` when recreating the container. The official README requires a local directory or local Docker volume and does not support NFS storage for application data.

For initial setup on a VPS, forward the port over SSH:

```bash
ssh -L 3001:127.0.0.1:3001 user@your-server.example
```

Keep that connection open and visit `http://127.0.0.1:3001` on your computer. Select SQLite in the initial wizard and create your administrator account. Add the HTTPS hostname afterward.

My screenshots and notification experiment used macOS, Node.js 24.15.0, and SQLite, with Uptime Kuma running directly on the host. The repository provides `npm run setup` and `node server/server.js` for source installs; its listed non-Docker platforms are Linux and Windows. For an always-on VPS, I would use Compose to manage the process and persistent data.

## Add an HTTP monitor

Choose HTTP(s), give the monitor a name, and enter a public URL or health endpoint. These are useful starting settings:

- **URL:** a public website or health endpoint. My test used `http://127.0.0.1:3302/health`.
- **Interval:** start with 60 seconds. I used 20 seconds for the experiment.
- **Retries:** start with 2; the experiment used 0.
- **Accepted status codes:** 200–299.
- **Notification:** enable the saved channel on this monitor. I used a local Webhook.

The interval controls when the next check runs; retries help filter brief failures before an outage becomes confirmed. I used zero retries to make the transitions easy to observe. Request timeouts, retry intervals, and notification delivery all add to the time before an alert arrives.

Inside Docker, `127.0.0.1` means the container itself. My test URL worked because Uptime Kuma and the target were host processes. In a container deployment, use an address reachable from the container. Services on the same Compose network can use their service names and internal ports.

## Save a notification and attach it to the monitor

I used a temporary local HTTP receiver that recorded incoming POST bodies. The notification settings were:

```text
Type: Webhook
URL: http://127.0.0.1:3303/notify
HTTP method: POST
Request body: application/json
```

Send a test, confirm that the receiver got the request, and save the channel. Then **edit the monitor, enable that notification, and save the monitor**. A successful channel test does not prove that a particular monitor is attached to it.

In the 2.5.13 form, I could send a successful test before explicitly choosing a request-body type, but saving still required the missing selection. Selecting JSON resolved it. Check required dropdowns if the test works but the form will not save.

### Sending alerts to a phone with ntfy

Uptime Kuma includes an ntfy provider. Following the [official mobile subscription guide](https://docs.ntfy.sh/subscribe/phone/):

1. Install the Android or iOS app and subscribe to a topic on your chosen server.
2. Choose ntfy in Uptime Kuma. Enter the server root URL, such as `https://ntfy.sh`, and put the topic in its separate field. Supply credentials if your server requires authentication.
3. Confirm a test message on the phone, attach the channel to the monitor, and repeat a down/recovery test.

[ntfy.sh](https://ntfy.sh/#pricing) offers a free entry point without signup and paid plans. Anonymous topics depend on hard-to-guess names; use access-controlled topics or an authenticated self-hosted server for sensitive alert content. Device permissions and Android power settings affect delivery, so also test with the phone locked.

The results below were verified at the local Webhook receiver. Validate phone delivery on the actual device after configuring its provider.

For alerts from downloads, conversions, or backup scripts, see the [ntfy script notification and private-topic guide](/en/blog/ntfy-script-notifications). It includes a Bash wrapper that preserves the job's exit code, separate publisher and reader permissions, and self-hosted iOS background-delivery settings.

## Verify an HTTP 503 outage and recovery

My test service exposed `/health`. It returned `200 OK` normally, `503` with `DEMO-OUTAGE` during the simulated outage, then `200 OK` after recovery.

With a 20-second interval and zero retries, I observed these events. All times below are UTC+8 on December 9, 2026:

1. **10:00:41**: The endpoint returned `200` and the dashboard established its initial healthy state.
2. **10:02:41**: The endpoint returned `503`, the dashboard recorded a failure, and the Webhook receiver got a Down message.
3. **10:05:41**: The endpoint returned `200` again, the dashboard showed `200 - OK`, and the receiver got an Up message.

![Uptime Kuma dashboard with an outage region and events for the HTTP 503 failure and HTTP 200 recovery](/article/uptime-kuma-status-page/images/dashboard.webp)

The received JSON had `heartbeat.status: 0` for Down and `heartbeat.status: 1` for Up. Their timestamps matched the dashboard events. This verified both state detection and delivery to the receiver.

For your own acceptance test, use a controlled test service: confirm it is healthy, stop it or return an error from its health endpoint, wait for the failure alert, restore it, and wait for the recovery alert. This catches missing monitor-channel bindings that a notification test alone will miss.

## Publish the status page and check its refresh interval

Create a status page, set a title and slug such as `my-sites`, add a group, and include the monitors visitors should see. After saving, its URL is:

```text
https://status.your-domain.example/status/my-sites
```

Visitors do not need dashboard credentials. Review public names, links, and descriptions before publishing, keeping internal-only addresses in the management interface.

The page I created defaulted to **300 seconds** between automatic refreshes. Its footer showed the last update time and a countdown. The [official status-page guide](https://github.com/louislam/uptime-kuma/wiki/Status-Page) also notes caching. In 2.5.13, the configuration endpoint caches for five minutes and the heartbeat endpoint for one minute; the browser refresh interval is another separate setting.

The dashboard can therefore show recovery while a visitor still sees an earlier result. Check the footer timestamp, and use dashboard events and delivered alerts when validating transitions.

## Add an HTTPS hostname and back up before updates

Use a dedicated hostname such as `status.example.com`. The [official reverse-proxy guide](https://github.com/louislam/uptime-kuma/wiki/Reverse-Proxy) does not support subdirectory paths such as `/uptime` and requires WebSocket support.

Inside an existing Nginx HTTPS `server` with certificates configured, proxy the root path:

```nginx
location / {
    proxy_pass http://127.0.0.1:3001;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
}
```

This assumes Nginx runs on the host. A containerized proxy should use the Kuma service name and port on a shared network instead. After adding the hostname, verify that the dashboard continues to receive updates and that the public page opens.

Before updating, stop the service briefly and archive the complete data directory and Compose configuration:

```bash
docker compose stop
tar -czf "../uptime-kuma-backup-$(date +%Y%m%d-%H%M%S).tar.gz" data compose.yaml
docker compose start

docker compose pull
docker compose up -d
docker compose logs --tail=50 uptime-kuma
```

The archive contains monitoring configuration and notification credentials. Store it privately; [rclone crypt and a restore drill](/en/blog/rclone-crypt-restore) are useful if you want an encrypted copy elsewhere. Follow the [official update guide](https://github.com/louislam/uptime-kuma/wiki/%F0%9F%86%99-How-to-Update) and verify checks and notifications again after upgrading.

I would start with a handful of sites I actually use, keep the dashboard private, and publish the services visitors care about. The useful outcome is having an alert arrive before someone has to ask whether the site is down again.
