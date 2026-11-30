// One-time helper: log in to Spotify as yourself and print a refresh token
// for the GitHub secret SPOTIFY_REFRESH_TOKEN. Run it in your own terminal:
//
//   read -rp  "Spotify client ID: " SPOTIFY_CLIENT_ID; export SPOTIFY_CLIENT_ID
//   read -rsp "Spotify client secret: " SPOTIFY_CLIENT_SECRET; echo; export SPOTIFY_CLIENT_SECRET
//   node scripts/spotify-auth.mjs
//
// Requires the redirect URI below to be added to your app in the Spotify developer dashboard.
import http from "node:http";
import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";

const PORT = 8888;
const REDIRECT = `http://127.0.0.1:${PORT}/callback`;
// read-only: artists you follow. Followers and public playlists need no extra scope.
const SCOPES = "user-follow-read";

const { SPOTIFY_CLIENT_ID: cid, SPOTIFY_CLIENT_SECRET: secret } = process.env;
if (!cid || !secret) {
  console.error("Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET first (see the comment at the top of this file).");
  process.exit(1);
}

const state = randomBytes(16).toString("hex");
const authUrl = "https://accounts.spotify.com/authorize?" + new URLSearchParams({
  response_type: "code", client_id: cid, scope: SCOPES, redirect_uri: REDIRECT, state,
});

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, REDIRECT);
  if (url.pathname !== "/callback") { res.writeHead(404).end(); return; }
  const finish = (msg, code = 0) => {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" }).end(msg);
    server.close(); setTimeout(() => process.exit(code), 100);
  };
  if (url.searchParams.get("state") !== state) return finish("State mismatch – please run the script again.", 1);
  if (url.searchParams.get("error")) return finish("Spotify said: " + url.searchParams.get("error"), 1);

  const r = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: "Basic " + Buffer.from(`${cid}:${secret}`).toString("base64"),
    },
    body: new URLSearchParams({ grant_type: "authorization_code", code: url.searchParams.get("code"), redirect_uri: REDIRECT }),
  });
  const tok = await r.json();
  if (!r.ok || !tok.refresh_token) {
    console.error("Token exchange failed:", JSON.stringify(tok));
    return finish("Token exchange failed – see your terminal.", 1);
  }
  console.log("\n✓ Logged in. Add this as the GitHub secret SPOTIFY_REFRESH_TOKEN:\n");
  console.log(tok.refresh_token + "\n");
  console.log("(Treat it like a password. You can revoke it any time at https://www.spotify.com/account/apps/)");
  finish("Done! You can close this tab and go back to your terminal.");
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("Opening Spotify login in your browser. If nothing opens, visit:\n\n" + authUrl + "\n");
  try { spawn("xdg-open", [authUrl], { stdio: "ignore", detached: true }).unref(); } catch {}
});
