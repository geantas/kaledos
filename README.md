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

## Deploy (current setup)

Live at **https://kaledos.gintas.dk**. It runs on the existing Ubuntu server under **pm2**, behind **nginx**, with a **certbot** (Let's Encrypt) certificate.

| What | Where |
|---|---|
| App folder on the server | `~/gifts2026` |
| Built app (replaced on every upload) | `~/gifts2026/.output/` |
| Database (never touched by uploads) | `~/gifts2026/data/app.db` |
| pm2 config (admin password lives here, not in git) | `~/gifts2026/ecosystem.config.cjs` |
| Port | `127.0.0.1:3001` (3000 is taken by `api.gintas.dk`) |
| nginx site | `/etc/nginx/sites-available/kaledos` |

### Update the app

On your Mac (needs Node 22.13+; the nvm default 20.x fails with an `oxc-parser` error, so run `nvm use 26` first):

```bash
npm run build
rsync -az --delete .output/ you@your-server:~/gifts2026/.output/
ssh you@your-server pm2 restart gifts2026
```

You only copy `.output/`. It is a self-contained server with its own `node_modules`, so you never run `npm install` on the server.

### First-time setup (already done, here for reference)

**1. Folders on the server**

```bash
mkdir -p ~/gifts2026/data
```

**2. pm2 config:** `~/gifts2026/ecosystem.config.cjs`

```js
module.exports = {
  apps: [{
    name: 'gifts2026',
    script: '.output/server/index.mjs',
    cwd: __dirname,
    env: {
      NODE_ENV: 'production',
      HOST: '127.0.0.1',
      PORT: 3001,
      ADMIN_PASSWORD: 'change-me',
      DB_PATH: __dirname + '/data/app.db',
    },
  }],
}
```

```bash
cd ~/gifts2026
pm2 start ecosystem.config.cjs
pm2 save              # remember the app list
pm2 startup           # once per server: run the sudo command it prints
```

After you edit the config, run `pm2 restart ecosystem.config.cjs --update-env`. A plain restart keeps the old settings.

**3. nginx:** `/etc/nginx/sites-available/kaledos` (it took over the subdomain from last year's static app; the old config is backed up in `~/kaledos.nginx.backup`)

```nginx
server {
    if ($host = kaledos.gintas.dk) {
        return 301 https://$host$request_uri;
    } # managed by Certbot

    listen 80;
    server_name kaledos.gintas.dk;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name kaledos.gintas.dk;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    ssl_certificate /etc/letsencrypt/live/kaledos.gintas.dk/fullchain.pem; # managed by Certbot
    ssl_certificate_key /etc/letsencrypt/live/kaledos.gintas.dk/privkey.pem; # managed by Certbot
}
```

```bash
sudo nginx -t                  # always test before reloading
sudo systemctl reload nginx
```

**4. HTTPS:** the `kaledos.gintas.dk` certificate already existed and certbot renews it automatically. To check:

```bash
sudo certbot certificates             # expiry dates
sudo certbot renew --dry-run          # test renewal
systemctl list-timers | grep certbot  # the automatic renewal timer
```

For a brand-new subdomain, add a DNS `A` record, an nginx site like the one above, and run `sudo certbot --nginx -d new.gintas.dk`.

### Troubleshooting

```bash
pm2 list                               # is gifts2026 online?
pm2 logs gifts2026 --lines 30 --nostream
sudo ss -tlnp | grep node              # which ports are in use
curl -s localhost:3001 | head -c 200   # does the app answer on the server?
```

### Backup and reset

**Backup:** `scp you@your-server:~/gifts2026/data/app.db .`

**Start a new year (delete all people and wishes, keep the admin):**

```bash
sqlite3 ~/gifts2026/data/app.db "delete from users where is_admin = 0;"
# without sqlite3 installed:
node -e "new (require('node:sqlite').DatabaseSync)(process.env.HOME + '/gifts2026/data/app.db').exec('delete from users where is_admin = 0')"
```

The admin page's **Reset** button only clears the draw and keeps people and wishes.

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
components/Snowfall.vue      decorative falling snow
composables/useT.ts     all texts in lt / ru / en + language switching
plugins/lang.client.ts  picks the starting language
public/                 manifest, service worker, icons
test/store.test.mjs     tests
```
