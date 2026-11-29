# Christmas Gifts

A tiny gift-exchange app (Nuxt 3 SPA + Nitro API + one SQLite file), installable on phones as a PWA.

**How it works**

1. The organiser logs in as `admin` at `/admin`, pastes the names, and gets a generated password per person (`candle-482`).
2. Each person logs in, writes their wishes (editable any time).
3. When everybody has saved wishes, the **Draw a name** button opens for everyone.
4. Pressing it reveals the person you buy for, plus their wishes. Log in any time to look again.

**The draw:** the first time anyone draws, the whole group is arranged in one random circle (each person buys for the next one). Nobody gets themselves, nobody is left over, and with 3+ people nobody ends up in a swap pair. Each person only sees their own result, and not even the admin can see who got whom.

Data lives in `data/app.db`. Passwords are stored as plain text on purpose (the organiser needs to see them to hand them out). Fine for a family gift swap, not for anything else.

**Languages:** Lithuanian, Russian and English. The app starts in the phone's language (falling back to English) and has LT / RU / EN buttons at the top; the choice is remembered per phone. All texts are in `composables/useT.ts`, so fixing a translation means editing one line there. The generated passwords (`candle-482`) stay in English on purpose, so they are easy to type.

## Run locally

Needs **Node 22.13+** (uses the built-in `node:sqlite`, no native modules).

```bash
npm install
ADMIN_PASSWORD=choose-something npm run dev   # http://localhost:3000
npm test                                      # draw + database logic tests
```

If you don't set `ADMIN_PASSWORD`, a random one is generated on first start and printed in the console.
Setting `ADMIN_PASSWORD` later changes the admin password at the next start.

Environment variables: `ADMIN_PASSWORD`, `DB_PATH` (default `./data/app.db`), `PORT`, `HOST`.

## Deploy on DigitalOcean

**What to get:** a basic Ubuntu 24.04 Droplet with 1 GB RAM is plenty (the app idles at ~100 MB). See [Droplet pricing](https://www.digitalocean.com/pricing/droplets). If your gintas.dk Droplet already has room, just reuse it and add one more site.

You need HTTPS, because phones only allow "install" for secure sites. Caddy does this automatically.

**1. DNS** — add an `A` record, e.g. `gifts.gintas.dk` → the Droplet IP.

**2. Build on your own computer** (so the small Droplet doesn't have to):

```bash
npm install
npm run build          # creates .output/, a self-contained server
```

**3. Prepare the server** (once):

```bash
# as root on the Droplet
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs caddy
mkdir -p /opt/gifts/data && chown www-data /opt/gifts/data
```

**4. Upload** (every time you change something):

```bash
rsync -az --delete .output/ root@YOUR_DROPLET_IP:/opt/gifts/.output/
ssh root@YOUR_DROPLET_IP systemctl restart gifts
```

The database is in `/opt/gifts/data`, outside `.output`, so uploads never touch it.

**5. Run it as a service** — `/etc/systemd/system/gifts.service`:

```ini
[Unit]
Description=Christmas gifts
After=network.target

[Service]
WorkingDirectory=/opt/gifts
Environment=NODE_ENV=production
Environment=HOST=127.0.0.1
Environment=PORT=3000
Environment=ADMIN_PASSWORD=change-me
ExecStart=/usr/bin/node .output/server/index.mjs
User=www-data
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
systemctl daemon-reload && systemctl enable --now gifts
```

**6. HTTPS** — `/etc/caddy/Caddyfile`:

```
gifts.gintas.dk {
    reverse_proxy 127.0.0.1:3000
}
```

```bash
systemctl reload caddy
```

If the Droplet already runs nginx or Apache on ports 80/443, skip Caddy and add a normal reverse-proxy site to `127.0.0.1:3000` (with certbot for HTTPS).

**Backup:** `scp root@YOUR_DROPLET_IP:/opt/gifts/data/app.db .`

## Installing on phones

- **Android (Chrome):** open the site, tap the **Install app** button in the app (or Chrome menu → Install app).
- **iPhone (Safari):** tap **Share** → **Add to Home Screen**. (Apple doesn't allow a one-tap install button; the app shows these instructions.)

Share the link and each person's name + password. The admin page has a "Copy names & passwords" button.

## Project layout

```
server/utils/store.ts   all data + draw logic (SQLite, no framework code)
server/utils/auth.ts    cookie login helpers
server/api/             login, me, wishes, draw, admin/*
pages/index.vue         login, wishes, draw
pages/admin.vue         organiser page
components/InstallHint.vue   Android install button / iPhone instructions
composables/useT.ts     all texts in lt / ru / en + language switching
plugins/lang.client.ts  picks the starting language
public/                 manifest, service worker, icons
test/store.test.mjs     tests
```
