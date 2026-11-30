# Setup guide: GitHub Pages + live stats

Result: your site at **https://0xmaxlab.github.io/**, redeployed automatically on every push
and every 30 minutes with fresh stats (GitHub, Steam, osu!, Spotify).

---

## 1. Move the site into its own folder (once)

The site currently sits inside your `~/assistant` git repo. Give it its own repo under `~/work/`:

```bash
cp -r ~/assistant/work/socials-site ~/work/socials-site
cd ~/work/socials-site
```

(When everything works you can delete `~/assistant/work/socials-site`.)

## 2. Create the GitHub repository

1. Go to https://github.com/new
2. **Repository name:** `0xMaxLab.github.io` (exactly your username + `.github.io` → site lives at the root URL).
   Any other name works too, the site is then at `https://0xmaxlab.github.io/<repo-name>/`.
3. **Public** (GitHub Pages is free for public repos).
4. Don't add a README/.gitignore/license (the folder already has them). Click **Create repository**.

> Everything in the repo is public, including `app.js` (your config and the legal notice).
> API keys are **not** in the code – they go into GitHub Secrets (step 5).

## 3. Push the code

```bash
cd ~/work/socials-site
git init -b main
git add .
git commit -m "Initial site"
git remote add origin git@github.com:0xMaxLab/0xMaxLab.github.io.git
git push -u origin main
```

(Use `https://github.com/0xMaxLab/0xMaxLab.github.io.git` instead if you don't use SSH keys.)

## 4. Turn on GitHub Pages with Actions

Repo → **Settings → Pages → Build and deployment → Source: "GitHub Actions"**.

Then **Actions** tab → **Deploy site** → **Run workflow**. After ~1 minute the site is live.
GitHub stats work right away (no key needed).

## 5. Add API keys for the other stats (optional, each one separately)

Repo → **Settings → Secrets and variables → Actions → New repository secret**.
Names must match exactly. Skip any platform you don't want – it just keeps your manual numbers.

### Steam → `STEAM_API_KEY`
1. https://steamcommunity.com/dev/apikey (log in, domain: `0xmaxlab.github.io`, accept terms).
2. Copy the key into the secret `STEAM_API_KEY`.
3. For **games/hours**: Steam → Profile → Edit Profile → Privacy Settings → **Game details: Public**.
   (Level works without that.)

### osu! → `OSU_CLIENT_ID` + `OSU_CLIENT_SECRET`
1. https://osu.ppy.sh/home/account/edit → scroll to **OAuth** → **New OAuth Application**.
2. Name: anything (e.g. `socials-site`), Callback URL: `https://0xmaxlab.github.io/`.
3. Copy **Client ID** → `OSU_CLIENT_ID`, **Client Secret** → `OSU_CLIENT_SECRET`.

### Spotify → `SPOTIFY_CLIENT_ID` + `SPOTIFY_CLIENT_SECRET` + `SPOTIFY_REFRESH_TOKEN`
Needs **Spotify Premium** (required for developer apps since Feb 2026). The script logs in as you,
because Spotify blocks app-only access to this data (403 Forbidden).
1. https://developer.spotify.com/dashboard → **Create app** (Web API).
2. App → **Settings → Edit → Redirect URIs** → add `http://127.0.0.1:8888/callback` → **Save**.
3. Copy **Client ID** → `SPOTIFY_CLIENT_ID`, **Client secret** → `SPOTIFY_CLIENT_SECRET`.
4. Get the refresh token once, in your own terminal:
   ```bash
   cd ~/work/hawk/0xMaxLab.github.io
   read -rp  "Spotify client ID: " SPOTIFY_CLIENT_ID; export SPOTIFY_CLIENT_ID
   read -rsp "Spotify client secret: " SPOTIFY_CLIENT_SECRET; echo; export SPOTIFY_CLIENT_SECRET
   node scripts/spotify-auth.mjs
   ```
   Log in / click **Agree** in the browser → the terminal prints a token → secret `SPOTIFY_REFRESH_TOKEN`.
   Stats: followers, following (artists), playlists.

After adding secrets: **Actions → Deploy site → Run workflow** and open the run's
**Fetch live stats** step. You'll see one line per platform:

```
✓ github { repos: '6', stars: '3', followers: '6' }
✓ steam { level: '..', games: '..', hours: '..' }
✗ osu: 401 Unauthorized ...      ← wrong/missing secret
✓ spotify { followers: '..', following: '..', playlists: '..' }
```

The IDs used (GitHub user, Steam ID, osu! ID) are in
`.github/workflows/deploy.yml` under `env:` – edit them there if they change.

## 6. Discord live status

Join the Lanyard server once with your Discord account: https://discord.gg/lanyard
(and stay in it). Avatar, status, game and Spotify song then show up live.

## 7. Fill in the legal notice

In `app.js` → `CONFIG.legal`:

```js
legal: {
  name: "Your Full Name",
  city: "Vienna, Austria",
  email: "you@example.com",
  host: "GitHub Pages (GitHub, Inc., USA)",
  hostPrivacy: "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement",
},
```

GitHub Pages logs visitors' IP addresses for security – that's what the "Hosting & server logs"
section in the privacy window covers.

Then commit and push:

```bash
git add app.js && git commit -m "Fill in legal notice" && git push
```

## 8. Updating the site later

Edit files → `git add . && git commit -m "..." && git push` → the workflow redeploys automatically
(takes ~1 minute; check the **Actions** tab if something looks off).

## Notes

- **Stats refresh:** every 30 minutes (GitHub may delay scheduled runs a bit when it's busy).
  Visitors' browsers re-check `stats.json` every 10 minutes.
- **Scheduled runs pause** after 60 days without any commit in the repo (GitHub rule) – a push or
  a manual "Run workflow" turns them back on.
- **LinkedIn** has no public API for profile stats, so its numbers stay manual (`CONFIG.socials`).
- **Custom domain (optional):** Settings → Pages → Custom domain, then add the DNS records GitHub shows.
- **Local preview:** `python3 -m http.server 8000` in the folder → http://localhost:8000
  (no `stats.json` locally → manual stats are shown; that's expected).
