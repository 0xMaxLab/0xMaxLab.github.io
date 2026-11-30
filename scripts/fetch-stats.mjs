// Fetches social stats server-side (GitHub Actions) and writes them to stats.json.
// API keys come from environment variables (GitHub Secrets) and never reach the browser.
// Every platform is optional: missing credentials or API errors just skip that platform.
//
// Usage: node scripts/fetch-stats.mjs <output-file>
import { writeFile } from "node:fs/promises";

const env = process.env;
const out = process.argv[2] || "stats.json";
const fmt = (n) => Number(n).toLocaleString("en-US");

async function getJson(url, opts = {}) {
  const res = await fetch(url, { ...opts, headers: { "User-Agent": "socials-site-stats", ...(opts.headers || {}) } });
  if (!res.ok) {   // include the API's own error message (no secrets in it) to make the log useful
    const body = (await res.text().catch(() => "")).replace(/\s+/g, " ").slice(0, 300);
    throw new Error(`${res.status} ${res.statusText} for ${url.split("?")[0]}${body ? " → " + body : ""}`);
  }
  return res.json();
}

const platforms = {
  async github() {
    const user = env.GH_USER;
    if (!user) return null;
    const headers = env.GH_TOKEN ? { Authorization: `Bearer ${env.GH_TOKEN}` } : {};
    const profile = await getJson(`https://api.github.com/users/${user}`, { headers });
    let stars = 0;
    for (let page = 1; page <= 10; page++) {
      const repos = await getJson(`https://api.github.com/users/${user}/repos?per_page=100&type=owner&page=${page}`, { headers });
      stars += repos.filter((r) => !r.fork).reduce((sum, r) => sum + r.stargazers_count, 0);
      if (repos.length < 100) break;
    }
    return { repos: fmt(profile.public_repos), stars: fmt(stars), followers: fmt(profile.followers) };
  },

  async steam() {
    const key = env.STEAM_API_KEY;
    let id = env.STEAM_ID;
    if (!key || !id) return null;
    const api = "https://api.steampowered.com";
    if (!/^\d{17}$/.test(id)) {   // custom profile URL name → SteamID64
      const r = await getJson(`${api}/ISteamUser/ResolveVanityURL/v1/?key=${key}&vanityurl=${encodeURIComponent(id)}`);
      if (r.response.success !== 1) throw new Error(`could not resolve Steam vanity name "${id}"`);
      id = r.response.steamid;
    }
    const level = await getJson(`${api}/IPlayerService/GetSteamLevel/v1/?key=${key}&steamid=${id}`);
    const games = await getJson(`${api}/IPlayerService/GetOwnedGames/v1/?key=${key}&steamid=${id}&include_played_free_games=1`);
    const g = games.response || {};
    const stats = { level: fmt(level.response?.player_level ?? 0) };
    if (g.game_count !== undefined) {   // only available if "Game details" is public in your privacy settings
      stats.games = fmt(g.game_count);
      stats.hours = fmt(Math.round((g.games || []).reduce((s, x) => s + (x.playtime_forever || 0), 0) / 60));
    }
    return stats;
  },

  async osu() {
    const { OSU_CLIENT_ID: cid, OSU_CLIENT_SECRET: secret, OSU_USER: user } = env;
    if (!cid || !secret || !user) return null;
    const tok = await getJson("https://osu.ppy.sh/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ client_id: Number(cid), client_secret: secret, grant_type: "client_credentials", scope: "public" }),
    });
    const mode = env.OSU_MODE || "osu";   // osu | taiko | fruits | mania
    const u = await getJson(`https://osu.ppy.sh/api/v2/users/${encodeURIComponent(user)}/${mode}`, {
      headers: { Authorization: `Bearer ${tok.access_token}`, Accept: "application/json" },
    });
    const s = u.statistics || {};
    return {
      rank: s.global_rank ? "#" + fmt(s.global_rank) : "–",
      pp: fmt(Math.round(s.pp || 0)),
      accuracy: (s.hit_accuracy || 0).toFixed(2) + "%",
    };
  },

  async spotify() {
    // Logs in as you via a refresh token (scripts/spotify-auth.mjs). Since Feb 2026, Spotify blocks
    // the app-only "client credentials" login for this data in development mode (403 Forbidden).
    const { SPOTIFY_CLIENT_ID: cid, SPOTIFY_CLIENT_SECRET: secret, SPOTIFY_REFRESH_TOKEN: refresh } = env;
    if (!cid || !secret || !refresh) return null;
    const tok = await getJson("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: "Basic " + Buffer.from(`${cid}:${secret}`).toString("base64"),
      },
      body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refresh }).toString(),
    });
    const headers = { Authorization: `Bearer ${tok.access_token}` };
    const api = "https://api.spotify.com/v1/me";
    // fetch each value separately so one restricted endpoint doesn't hide the others
    const stats = {}, errors = [];
    const tryGet = async (label, url, pick) => {
      try { const v = pick(await getJson(url, { headers })); if (v !== undefined) stats[label] = fmt(v); }
      catch (e) { errors.push(`${label}: ${e.message}`); }
    };
    await tryGet("followers", api, (d) => d.followers?.total);
    await tryGet("following", `${api}/following?type=artist&limit=1`, (d) => d.artists?.total);
    await tryGet("playlists", `${api}/playlists?limit=1`, (d) => d.total);
    for (const e of errors) console.warn(`  spotify ${e}`);
    if (!Object.keys(stats).length) throw new Error("no Spotify data (see messages above)");
    return stats;
  },
};

const result = { updated: new Date().toISOString() };
for (const [name, fn] of Object.entries(platforms)) {
  try {
    const stats = await fn();
    if (stats) { result[name] = stats; console.log(`✓ ${name}`, stats); }
    else console.log(`- ${name}: skipped (no credentials/user configured)`);
  } catch (e) {
    console.warn(`✗ ${name}: ${e.message}`);   // keep going – the site falls back to manual stats
  }
}
await writeFile(out, JSON.stringify(result, null, 2) + "\n");
console.log(`wrote ${out}`);
