
const CONFIG = {
  user: "ms",
  host: "magicpot",
  termUser: "guest",   // user the kitty terminal session runs as
  avatar: "",          // path to your profile picture, e.g. "assets/avatar.jpg" (empty = cat icon)
  // Live Discord profile via Lanyard (https://github.com/Phineas/lanyard).
  // Requires joining the Lanyard Discord server once: https://discord.gg/lanyard
  lanyard: { enabled: true, userId: "290416336813686786" },
  // Legal notice (Offenlegung § 25 MedienG) + privacy – replace the [brackets]
  legal: {
    name: "Maximilian Schwarz",
    city: "Vienna, Austria",
    email: "blackmagic.arcana@protonmail.com",
    host: "GitHub Pages",
    hostPrivacy: "",   // link to your host's privacy policy (optional)
  },
  birthdate: "2002-07-09 10:00",
  bio: "I use Arch, btw.",
  about: {
    // label: value  → shown as fastfetch lines in the About Me window
    OS: "Arch Linux x86_64",
    WM: "Hyprland",
    Shell: "bash",
    Terminal: "kitty:3",
    Uptime: "", // filled in live from birthdate above
    Location: "austria, vienna",
    Pronouns: "he/him/his",
    Hobbies: "coding, gaming, music",
    Langs: "english, german",
  },
  socials: [
    { id: "discord", name: "Discord", icon: "fa-brands fa-discord", color: "#5865f2",
      handle: "chronically online", url: "https://discord.com/users/290416336813686786",
      text: "add me:) click the button to copy my username.",
      stats: {}, copy: true },
    { id: "github", name: "Github", icon: "fa-brands fa-github", color: "#ffffff",
      handle: "bibidibubidi", url: "https://github.com/0xMaxLab",
      text: "projects and stuff",
      stats: { repos: "0", stars: "0" } },
    { id: "linkedin", name: "LinkedIn", icon: "fa-brands fa-linkedin", color: "#0a66c2",
      handle: "inactive", url: "https://www.linkedin.com/in/maximilian-schwarz-nerd/",
      text: "work, experience and projects",
      stats: {} },
    { id: "osu", name: "osu!", icon: "icon-osu", color: "#ff66aa",
      handle: "jumping for the win", url: "https://osu.ppy.sh/users/39361080",
      text: "click the circles",
      stats: { rank: "#0", pp: "0" } },
    { id: "spotify", name: "Spotify", icon: "fa-brands fa-spotify", color: "#1ed760",
      handle: ":)", url: "https://open.spotify.com/user/1jzfnu35hk3fsp6ny254dnglb?si=5f457e9a1d8f4ead",
      text: "what i'm listening to.",
      stats: { playlists: "0", following: "0" } },
    { id: "steam", name: "Steam", icon: "fa-brands fa-steam", color: "#66c0f4",
      handle: "better than you:3", url: "https://steamcommunity.com/id/process_bat/",
      text: "respect the grind my fellas",
      stats: { games: "0", level: "0" } },
  ],
  facts: [
    "Hello World!",
    "Hello there!",
    "Have fun! Eat. Sleep. Repeat.",
    "YOOOO! You found this? No way.",
    "What's the point in living, when you can't be happy for someone.",
    "YURRRRRR!",
  ],
  wallpapers: ["assets/bg/p3-train.jpg"],   // still image(s); also shown while the video loads
  // animated wallpaper on top of the still image (set to null for images only)
  wallpaperVideo: { mp4: "assets/bg/p3-train.mp4", webm: "assets/bg/p3-train.webm" },
  wallpaperSeconds: 30,
  workspaces: 5,
};

/* ===================================================================== */
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const narrow = () => innerWidth <= 760;

/* ---------- Wallpaper rotation (hyprlock reload_time + cross_fadetime) ---------- */
const wall = {
  layers: [$("#bg-a"), $("#bg-b")], front: 0, idx: -1, timer: null,
  next() {
    const list = CONFIG.wallpapers;
    let i; do { i = Math.floor(Math.random() * list.length); } while (list.length > 1 && i === this.idx);
    this.idx = i;
    const img = new Image();
    img.onload = () => {
      const back = this.layers[1 - this.front];
      back.style.backgroundImage = `url("${list[i]}")`;
      back.classList.add("show");
      this.layers[this.front].classList.remove("show");
      this.front = 1 - this.front;
    };
    img.src = list[i];
  },
  video() {
    const v = CONFIG.wallpaperVideo, el = $("#bg-video");
    // skip on "reduce motion" and data-saver; the still image stays visible
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData) return;
    el.innerHTML = [v.mp4 && `<source src="${v.mp4}" type="video/mp4">`, v.webm && `<source src="${v.webm}" type="video/webm">`].filter(Boolean).join("");
    el.addEventListener("playing", () => el.classList.add("show"), { once: true });
    el.load();
    el.play().catch(() => {});   // autoplay blocked (e.g. iOS low-power mode) → still image
  },
  start() {
    this.video();
    this.next(); clearInterval(this.timer);
    if (CONFIG.wallpapers.length > 1) this.timer = setInterval(() => this.next(), CONFIG.wallpaperSeconds * 1000);
  },
};

/* ---------- Lockscreen ---------- */
const lock = {
  el: $("#lock"), factTimer: null,
  tick() {
    const d = new Date();
    $("#lock-time").textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    $("#lock-date").textContent = d.toLocaleDateString("en-GB", { weekday: "long", day: "2-digit", month: "long", year: "numeric" }).replace(/,/g, ",");
  },
  fact() { $("#lock-fact").textContent = CONFIG.facts[Math.floor(Math.random() * CONFIG.facts.length)]; },
  show() {
    document.body.classList.add("locked");
    $("#desktop").hidden = true;
    this.el.hidden = false; this.el.classList.remove("fade");
    this.fact(); clearInterval(this.factTimer); this.factTimer = setInterval(() => this.fact(), 30000);
  },
  unlock() {
    if (!document.body.classList.contains("locked")) return;
    this.el.classList.add("fade");
    document.body.classList.remove("locked");
    $("#desktop").hidden = false;
    clearInterval(this.factTimer);
    setTimeout(() => { this.el.hidden = true; }, 500);
    desktop.onUnlock();
  },
};
// enter screen: any click, tap or key enters the site
lock.el.addEventListener("click", (e) => {
  lock.unlock();
  if (e.target.closest("#lock-legal")) setTimeout(() => apps.open("legal"), 60);
});
$("#lock-avatar").innerHTML = CONFIG.avatar
  ? `<img src="${esc(CONFIG.avatar)}" alt="">`
  : `<i class="fa-solid fa-cat"></i>`;
addEventListener("keydown", (e) => {
  if (!document.body.classList.contains("locked") || e.ctrlKey || e.altKey || e.metaKey) return;
  e.preventDefault(); lock.unlock();
}, true);

/* ---------- Window manager (dwindle tiling + floating) ---------- */
const wm = {
  root: $("#windows"), wins: new Map(), order: [], ws: 1, z: 20, focused: null,

  area() {
    const g = 10, top = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--bar-h")) || 48;
    const dockH = $("#dock").offsetHeight + 20;
    return { x: g, y: top + g, w: innerWidth - 2 * g, h: innerHeight - top - g - dockH };
  },

  open(app) {
    if (this.wins.has(app.id)) {
      const w = this.wins.get(app.id);
      if (w.ws !== this.ws) this.switchWs(w.ws);
      this.focus(app.id);
      return w;
    }
    const el = document.createElement("div");
    el.className = "win tiled";
    el.innerHTML = `
      <div class="win-title">
        <i class="${esc(app.icon)}"></i><span class="t">${esc(app.title)}</span>
        <button data-act="float" title="toggle floating"><i class="fa-solid fa-up-down-left-right"></i></button>
        <button data-act="close" title="close"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div class="win-body"></div>
      <div class="win-resize"></div>`;
    const w = { id: app.id, el, ws: this.ws, floating: false, rect: null, app };
    this.wins.set(app.id, w); this.order.push(app.id);
    if (app.float) {
      const a = this.area(), fw = Math.min(app.float.w, a.w - 40), fh = Math.min(app.float.h, a.h - 20);
      this.setFloating(w, { x: a.x + (a.w - fw) / 2, y: a.y + (a.h - fh) / 2, w: fw, h: fh });
    }
    this.root.appendChild(el);
    app.render($(".win-body", el), w);

    el.addEventListener("mousedown", () => this.focus(app.id));
    el.addEventListener("touchstart", () => this.focus(app.id), { passive: true });
    $('[data-act="close"]', el).onclick = (e) => { e.stopPropagation(); this.close(app.id); };
    $('[data-act="float"]', el).onclick = (e) => { e.stopPropagation(); this.toggleFloat(app.id); };
    this.makeDraggable(w); this.makeResizable(w);

    this.focus(app.id); this.layout(); dock.refresh(); bar.renderWs();
    return w;
  },

  close(id) {
    const w = this.wins.get(id); if (!w) return;
    w.el.classList.add("closing");
    this.wins.delete(id); this.order = this.order.filter((x) => x !== id);
    if (this.focused === id) {
      const rest = this.order.filter((x) => this.wins.get(x).ws === this.ws);
      this.focused = null; if (rest.length) this.focus(rest[rest.length - 1]);
    }
    setTimeout(() => w.el.remove(), 180);
    this.layout(); dock.refresh(); bar.renderWs();
  },

  focus(id) {
    const w = this.wins.get(id); if (!w) return;
    this.focused = id;
    for (const o of this.wins.values()) o.el.classList.toggle("active", o.id === id);
    w.el.style.zIndex = ++this.z + (w.floating ? 1000 : 0);
    w.app.onFocus?.(w);
    if (narrow()) this.layout();
  },

  toggleFloat(id) {
    const w = this.wins.get(id); if (!w) return;
    if (w.floating) { w.floating = false; w.el.classList.add("tiled"); }
    else {
      const a = this.area(), ww = Math.min(640, a.w - 40), hh = Math.min(460, a.h - 40);
      this.setFloating(w, { x: a.x + (a.w - ww) / 2, y: a.y + (a.h - hh) / 2, w: ww, h: hh });
    }
    this.focus(id); this.layout();
  },

  setFloating(w, r) {
    w.floating = true; w.rect = r; w.el.classList.remove("tiled");
    w.el.style.zIndex = ++this.z + 1000;
  },

  place(w, r) {
    Object.assign(w.el.style, { left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px" });
  },

  layout() {
    const a = this.area(), g = 10;
    const tiled = [];
    for (const id of this.order) {
      const w = this.wins.get(id);
      w.el.classList.toggle("ws-hidden", w.ws !== this.ws);
      if (w.ws !== this.ws) continue;
      if (w.floating && !narrow()) this.place(w, w.rect); else tiled.push(w);
    }
    if (narrow()) {   // phones: one fullscreen window at a time
      tiled.forEach((w) => { this.place(w, a); if (w.id !== this.focused) w.el.classList.add("ws-hidden"); });
      return;
    }
    // dwindle: each window takes half of the remaining space, alternating split direction by aspect
    let r = { ...a };
    tiled.forEach((w, i) => {
      if (i === tiled.length - 1) return this.place(w, r);
      if (r.w >= r.h) {
        const half = (r.w - g) / 2;
        this.place(w, { x: r.x, y: r.y, w: half, h: r.h });
        r = { x: r.x + half + g, y: r.y, w: half, h: r.h };
      } else {
        const half = (r.h - g) / 2;
        this.place(w, { x: r.x, y: r.y, w: r.w, h: half });
        r = { x: r.x, y: r.y + half + g, w: r.w, h: half };
      }
    });
  },

  switchWs(n) {
    this.ws = n;
    const here = this.order.filter((id) => this.wins.get(id).ws === n);
    this.focused = null;
    if (here.length) this.focus(here[here.length - 1]);
    this.layout(); bar.renderWs(); dock.refresh();
  },

  pointer(e) { const p = e.touches ? e.touches[0] : e; return { x: p.clientX, y: p.clientY }; },

  makeDraggable(w) {
    const handle = $(".win-title", w.el);
    const start = (e) => {
      if (e.target.closest("button") || narrow()) return;
      const p0 = this.pointer(e), b = w.el.getBoundingClientRect();
      if (!w.floating) { this.setFloating(w, { x: b.left, y: b.top, w: b.width, h: b.height }); this.layout(); }
      const off = { x: p0.x - w.rect.x, y: p0.y - w.rect.y };
      w.el.classList.add("dragging");
      const move = (ev) => {
        const p = this.pointer(ev);
        w.rect.x = Math.max(-w.rect.w + 80, Math.min(innerWidth - 80, p.x - off.x));
        w.rect.y = Math.max(0, Math.min(innerHeight - 40, p.y - off.y));
        this.place(w, w.rect); ev.preventDefault();
      };
      const up = () => { w.el.classList.remove("dragging"); removeEventListener("mousemove", move); removeEventListener("touchmove", move); removeEventListener("mouseup", up); removeEventListener("touchend", up); };
      addEventListener("mousemove", move); addEventListener("touchmove", move, { passive: false });
      addEventListener("mouseup", up); addEventListener("touchend", up);
      e.preventDefault();
    };
    handle.addEventListener("mousedown", start);
    handle.addEventListener("touchstart", start, { passive: false });
    handle.addEventListener("dblclick", () => this.toggleFloat(w.id));
  },

  makeResizable(w) {
    const h = $(".win-resize", w.el);
    h.addEventListener("mousedown", (e) => {
      const p0 = this.pointer(e), r0 = { ...w.rect };
      w.el.classList.add("resizing");
      const move = (ev) => {
        const p = this.pointer(ev);
        w.rect.w = Math.max(260, r0.w + p.x - p0.x); w.rect.h = Math.max(160, r0.h + p.y - p0.y);
        this.place(w, w.rect);
      };
      const up = () => { w.el.classList.remove("resizing"); removeEventListener("mousemove", move); removeEventListener("mouseup", up); };
      addEventListener("mousemove", move); addEventListener("mouseup", up);
      e.preventDefault(); e.stopPropagation();
    });
  },
};
addEventListener("resize", () => wm.layout());

/* ---------- Apps ---------- */
function socialApp(s) {
  return {
    id: s.id, title: `${s.name.toLowerCase()} — ${s.handle}`, icon: s.icon, name: s.name,
    float: s.id === "discord" && CONFIG.lanyard?.enabled ? { w: 480, h: 640 } : null,   // live card needs room
    render(body) {
      const stats = liveStats.html(s);
      body.innerHTML = `
        <div class="social">
          ${s.id === "discord" ? `<div class="dc-card" data-dc hidden></div>` : ""}
          <i class="${esc(s.icon)} big" style="color:${esc(s.color)}"></i>
          <h2>${esc(s.name)}</h2>
          <div class="handle">${esc(s.handle)}</div>
          <p>${esc(s.text)}</p>
          <div class="stats" data-stats="${esc(s.id)}">${stats}</div>
          <div class="stats-upd" data-upd="${esc(s.id)}">${liveStats.label(s.id)}</div>
          <div class="btn-row">
            <a class="btn" href="${esc(s.url)}" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square"></i> open ${esc(s.name)}</a>
            ${s.copy ? `<button class="btn" data-copy><i class="fa-regular fa-copy"></i> copy username</button>` : ""}
          </div>
        </div>`;
      const c = $("[data-copy]", body);
      if (c) c.onclick = async () => {
        const name = (s.id === "discord" && discord.data?.discord_user?.username) || s.handle;
        try { await navigator.clipboard.writeText(name); c.innerHTML = `<i class="fa-solid fa-check"></i> copied!`; }
        catch { c.textContent = name; }
        setTimeout(() => (c.innerHTML = `<i class="fa-regular fa-copy"></i> copy username`), 1500);
      };
      if (s.id === "discord") discord.render();
    },
  };
}

/* ---------- Uptime since birthdate ---------- */
function parseBirth(str) {
  const [y, mo, d, h = 0, mi = 0] = String(str).match(/\d+/g).map(Number);
  return new Date(y, mo - 1, d, h, mi);   // local time
}
function uptimeParts(now = new Date()) {
  const b = parseBirth(CONFIG.birthdate);
  // whole calendar years + months, then the rest as days/hours/mins/secs
  let months = (now.getFullYear() - b.getFullYear()) * 12 + (now.getMonth() - b.getMonth());
  const shift = (n) => { const t = new Date(b); t.setMonth(b.getMonth() + n); return t; };
  if (shift(months) > now) months--;
  let rest = Math.floor((now - shift(months)) / 1000);
  const days = Math.floor(rest / 86400); rest %= 86400;
  return {
    years: Math.floor(months / 12), months: months % 12, days,
    hours: Math.floor(rest / 3600), mins: Math.floor((rest % 3600) / 60), secs: rest % 60,
  };
}
function uptimeString(withSecs = true) {
  const p = uptimeParts();
  const unit = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const out = [unit(p.years, "year"), unit(p.months, "month"), unit(p.days, "day"), unit(p.hours, "hour"), unit(p.mins, "min")];
  if (withSecs) out.push(unit(p.secs, "sec"));
  return out.join(", ");
}
setInterval(() => document.querySelectorAll("[data-uptime]").forEach((el) => (el.textContent = uptimeString())), 1000);

const aboutApp = {
  id: "about", title: "fastfetch — about me", icon: "fa-brands fa-linux", name: "About Me",
  render(body) {
    body.appendChild($("#tpl-about").content.cloneNode(true));
    const lines = Object.entries(CONFIG.about).map(([k, v]) => k === "Uptime"
      ? `<div><span class="k">Uptime</span>: <span data-uptime>${esc(uptimeString())}</span></div>`
      : `<div><span class="k">${esc(k)}</span>: ${esc(v)}</div>`).join("");
    const colors = ["#000", "#ff5f5f", "#5fff87", "#ffd75f", "#1793d1", "#d75fff", "#00e0fd", "#fff"];
    $("#fetch-info", body).innerHTML = `
      <div><span class="user">${esc(CONFIG.user)}</span>@<span class="user">${esc(CONFIG.host)}</span></div>
      <div class="muted">${"-".repeat(CONFIG.user.length + CONFIG.host.length + 1)}</div>
      ${lines}
      <div class="bio">${esc(CONFIG.bio)}</div>
      <div class="swatches">${colors.map((c) => `<span style="background:${c}"></span>`).join("")}</div>`;
  },
};

const legalApp = {
  id: "legal", title: "legal notice · privacy", icon: "fa-solid fa-section", name: "Legal notice / Privacy",
  float: { w: 760, h: 620 },   // opens as a centered floating window
  render(body) {
    const L = CONFIG.legal;
    const v = (x) => esc(x).replace(/\[[^\]]*\]/g, (m) => `<span class="ph">${m}</span>`);   // highlight [placeholders]
    body.innerHTML = `
      <div class="legal">
        <h2>Legal notice <span class="muted">(Offenlegung gemäß § 25 MedienG)</span></h2>
        <p><b>Media owner:</b> ${v(L.name)}<br>
           <b>Place of residence:</b> ${v(L.city)}<br>
           <b>Contact:</b> ${v(L.email)}</p>
        <p><b>Purpose of this website:</b> private, non-commercial personal page with links to my social media profiles.</p>

        <h2>Privacy policy</h2>
        <h3>No tracking</h3>
        <p>This website uses no cookies, no analytics and no tracking. Fonts, icons and the wallpaper are hosted on this
           server; nothing is loaded from Google or other font/CDN providers.</p>
        ${CONFIG.lanyard?.enabled ? `<h3>Live Discord status</h3>
        <p>To show my current Discord status (avatar, online status, game or song), your browser connects to the
           Lanyard API (api.lanyard.rest) and loads images from Discord (cdn.discordapp.com, media.discordapp.net) and,
           while I listen to music, Spotify (i.scdn.co). These services receive your IP address and browser information
           as with any web request. This is done to display the page as intended (Art. 6(1)(f) GDPR). See the privacy
           policies of <a href="https://discord.com/privacy" target="_blank" rel="noopener">Discord</a>,
           <a href="https://www.spotify.com/legal/privacy-policy/" target="_blank" rel="noopener">Spotify</a> and
           <a href="https://github.com/Phineas/lanyard" target="_blank" rel="noopener">Lanyard</a>.</p>` : ""}
        <h3>Hosting &amp; server logs</h3>
        <p>This website is hosted by ${v(L.host)}. When you visit it, the host automatically processes technical data
           (IP address, date and time, requested page, browser/user agent) in server log files. This is needed to deliver
           the website and keep it secure (Art. 6(1)(f) GDPR). The data is not combined with other sources and is
           deleted by the host after a short period.${L.hostPrivacy ? ` See the host's <a href="${esc(L.hostPrivacy)}" target="_blank" rel="noopener">privacy policy</a>.` : ""}</p>
        <h3>Links to other platforms</h3>
        <p>The social media links (Discord, GitHub, Steam, …) are plain links. Nothing is sent to those platforms
           until you click one; after that, their own privacy policies apply.</p>
        <h3>Local features</h3>
        <p>"Copy username" only writes to your own clipboard. Nothing you type into the terminal is stored or sent anywhere.</p>
        <h3>Your rights</h3>
        <p>You have the right to access, rectification, erasure, restriction of processing, data portability and to object.
           Contact: ${v(L.email)}. You can also lodge a complaint with the Austrian Data Protection Authority
           (Datenschutzbehörde, <a href="https://www.dsb.gv.at" target="_blank" rel="noopener">dsb.gv.at</a>).</p>

        <h2>Credits</h2>
        <p>Wallpaper: "Relaxing on Train" – fan artwork of Persona 3 Reload (© ATLUS / SEGA, artwork © its artist),
           animated version via <a href="https://wallpaperwaifu.com/anime/relaxing-on-train-persona-3-reload-live-wallpaper-2707/" target="_blank" rel="noopener">wallpaperwaifu.com</a>.
           Used as non-commercial fan content without any claim to ownership – rights holders can contact me
           (see above) and it will be removed immediately.<br>
           Font: JetBrains Mono (SIL OFL 1.1). Icons: Font Awesome Free (CC BY 4.0 / SIL OFL 1.1 / MIT).<br>
           Brand icons are trademarks of their owners and only link to my profiles.</p>
      </div>`;
  },
};

const linksApp = {
  id: "links", title: "links", icon: "fa-solid fa-link", name: "All Links",
  render(body) {
    body.innerHTML = `<div class="links">${CONFIG.socials.map((s) => `
      <a href="${esc(s.url)}" target="_blank" rel="noopener" data-id="${esc(s.id)}">
        <i class="${esc(s.icon)}" style="color:${esc(s.color)}"></i>${esc(s.name)}<span class="h">${esc(s.handle)}</span>
      </a>`).join("")}</div>`;
  },
};

const termApp = {
  id: "terminal", title: `kitty — ${CONFIG.termUser}@${CONFIG.host}`, icon: "fa-solid fa-terminal", name: "Terminal",
  render(body, w) {
    const prompt = `<span class="prompt-user">${esc(CONFIG.termUser)}@${esc(CONFIG.host)}</span> <span class="prompt-path">~</span> ❯ `;
    body.innerHTML = `<div class="term"><div class="out"></div><div class="term-input-row"><span>${prompt}</span><input class="term-input" spellcheck="false" autocapitalize="off" aria-label="terminal input"></div></div>`;
    const out = $(".out", body), input = $(".term-input", body), hist = []; let hi = 0;
    const print = (html, cls = "") => { const d = document.createElement("div"); d.className = "line " + cls; d.innerHTML = html; out.appendChild(d); body.scrollTop = body.scrollHeight; };
    w.print = print;
    $(".term", body).addEventListener("click", () => input.focus());

    const cmds = {
      help: () => print(
`available commands:
  <span class="ok">whoami</span>          who you are
  <span class="ok">cat about.txt</span>   about me
  <span class="ok">fastfetch</span>       open the about-me window
  <span class="ok">socials</span>         list my socials
  <span class="ok">open</span> &lt;name&gt;     open a social (${CONFIG.socials.map((x) => x.id).join(", ")})
  <span class="ok">ls</span> / <span class="ok">cat</span> &lt;file&gt;  look around
  <span class="ok">wallpaper</span>       next wallpaper
  <span class="ok">ws</span> &lt;1-${CONFIG.workspaces}&gt;        switch workspace
  <span class="ok">uptime</span>, <span class="ok">date</span>, <span class="ok">echo</span>, <span class="ok">clear</span>, <span class="ok">lock</span>, <span class="ok">exit</span>`),
      whoami: () => print(`${esc(CONFIG.termUser)}\n<span class="muted">you're a guest on ${esc(CONFIG.user)}'s machine. try <span class="ok">cat about.txt</span></span>`),
      about: () => print(`${esc(CONFIG.user)}\n<span class="muted">${esc(CONFIG.bio)}</span>`),
      fastfetch: () => apps.open("about"), neofetch: () => apps.open("about"),
      socials: () => print(CONFIG.socials.map((s) => `<i class="${esc(s.icon)}"></i> ${esc(s.name.padEnd(9))} <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.handle)}</a>`).join("\n")),
      open: (a) => {
        const s = CONFIG.socials.find((x) => x.id === (a[0] || "").toLowerCase());
        if (!s) return print(`open: unknown app '${esc(a[0] || "")}'. try: ${CONFIG.socials.map((x) => x.id).join(", ")}`, "err");
        apps.open(s.id); print(`launching ${esc(s.name)}...`, "muted");
      },
      ls: () => print(`about.txt  socials.txt  legal.txt  <span class="prompt-path">dotfiles/</span>  <span class="prompt-path">wallpapers/</span>`),
      cat: (a) => {
        if (a[0] === "about.txt") return cmds.about();
        if (a[0] === "socials.txt") return cmds.socials();
        if (a[0] === "legal.txt") return cmds.legal();
        print(`cat: ${esc(a[0] || "")}: No such file or directory`, "err");
      },
      cd: () => print("you can't leave home.", "muted"),
      wallpaper: () => {
        if (CONFIG.wallpapers.length < 2) return print("swww: only one wallpaper installed", "muted");
        wall.next(); print("swww img --transition-type fade ...", "muted");
      },
      legal: () => apps.open("legal"),
      ws: (a) => { const n = parseInt(a[0]); if (n >= 1 && n <= CONFIG.workspaces) wm.switchWs(n); else print("usage: ws <1-" + CONFIG.workspaces + ">", "err"); },
      date: () => print(new Date().toString()),
      uptime: () => {
        const d = new Date(), t = [d.getHours(), d.getMinutes(), d.getSeconds()].map(pad).join(":");
        print(` ${t} up ${uptimeString(false)},  1 user,  load average: 0.42, 0.69, 1.33`);
      },
      echo: (a) => print(esc(a.join(" "))),
      clear: () => (out.innerHTML = ""),
      lock: () => lock.show(),
      exit: () => wm.close("terminal"),
      sudo: () => print(`[sudo] password for ${esc(CONFIG.termUser)}: \n${esc(CONFIG.termUser)} is not in the sudoers file. This incident will be reported.`, "err"),
      pacman: () => print("error: you cannot perform this operation unless you are root.", "err"),
      yay: () => print("i use arch btw.", "ok"),
    };

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const raw = input.value; input.value = "";
        print(prompt + esc(raw));
        if (raw.trim()) { hist.push(raw); hi = hist.length; }
        const [c, ...args] = raw.trim().split(/\s+/);
        if (!c) return;
        (cmds[c.toLowerCase()] || (() => print(`zsh: command not found: ${esc(c)}`, "err")))(args);
      } else if (e.key === "ArrowUp") { if (hi > 0) input.value = hist[--hi]; e.preventDefault(); }
      else if (e.key === "ArrowDown") { hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ""; e.preventDefault(); }
      else if (e.key === "l" && e.ctrlKey) { out.innerHTML = ""; e.preventDefault(); }
    });
    print(`<span class="muted">type <span class="ok">help</span> to see what you can do.</span>`);
  },
  onFocus(w) { if (!narrow()) setTimeout(() => $(".term-input", w.el)?.focus(), 0); },
};

const apps = {
  list: [...CONFIG.socials.map(socialApp), aboutApp, termApp, linksApp, legalApp],
  get(id) { return this.list.find((a) => a.id === id); },
  open(id) { const a = this.get(id); if (a) wm.open(a); launcher.hide(); },
};

/* ---------- Dock ---------- */
const dock = {
  el: $("#dock"),
  render() {
    const btn = (a, label) => `<button class="dock-btn" data-app="${a.id}" aria-label="${esc(label)}"><i class="${esc(a.icon)}"></i><span class="tip">${esc(label)}</span></button>`;
    this.el.innerHTML =
      CONFIG.socials.map((s) => btn(apps.get(s.id), s.name)).join("") +
      `<div class="sep"></div>` + btn(aboutApp, "About Me") + btn(termApp, "Terminal") + btn(linksApp, "All Links");
    this.el.addEventListener("click", (e) => { const b = e.target.closest("[data-app]"); if (b) apps.open(b.dataset.app); });
  },
  refresh() { this.el.querySelectorAll("[data-app]").forEach((b) => b.classList.toggle("open", wm.wins.has(b.dataset.app))); },
};

/* ---------- Waybar ---------- */
// same as "format-icons" in ~/.config/waybar/config.jsonc (1 = U+F120 terminal, default = U+F6BE cat)
const WS_ICONS = { 1: "terminal", default: "cat" };
const bar = {
  showTime: false, vol: 65, muted: false,
  renderWs() {
    const used = new Set([...wm.wins.values()].map((w) => w.ws));
    $("#workspaces").innerHTML = Array.from({ length: CONFIG.workspaces }, (_, i) => i + 1)
      .map((n) => `<button data-ws="${n}" class="${n === wm.ws ? "active" : ""} ${used.has(n) ? "has-win" : ""}">${n} <i class="fa-solid fa-${WS_ICONS[n] || WS_ICONS.default}"></i></button>`).join("");
  },
  clock() {
    const d = new Date();
    $("#mod-clock").innerHTML = this.showTime
      ? `<i class="fa-regular fa-clock"></i> ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
      : `<i class="fa-regular fa-calendar"></i> ${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
  },
  volume() {
    const icon = this.muted || this.vol === 0 ? "volume-xmark" : this.vol < 40 ? "volume-low" : "volume-high";
    $("#mod-volume").innerHTML = `<i class="fa-solid fa-${icon}"></i> ${this.muted ? "muted" : this.vol + "%"}`;
  },
  init() {
    this.renderWs(); this.clock(); this.volume();
    setInterval(() => this.clock(), 1000);
    $("#workspaces").addEventListener("click", (e) => { const b = e.target.closest("[data-ws]"); if (b) wm.switchWs(+b.dataset.ws); });
    $("#workspaces").addEventListener("wheel", (e) => { e.preventDefault(); const n = wm.ws + (e.deltaY > 0 ? 1 : -1); if (n >= 1 && n <= CONFIG.workspaces) wm.switchWs(n); }, { passive: false });
    $("#mod-clock").onclick = () => { this.showTime = !this.showTime; this.clock(); };
    $("#mod-volume").onclick = () => { this.muted = !this.muted; this.volume(); };
    $("#mod-volume").addEventListener("wheel", (e) => { e.preventDefault(); this.vol = Math.max(0, Math.min(100, this.vol + (e.deltaY > 0 ? -5 : 5))); this.volume(); }, { passive: false });
    $("#mod-launcher").onclick = () => launcher.toggle();
    $("#mod-legal").onclick = () => apps.open("legal");
    $("#mod-power").onclick = (e) => { e.stopPropagation(); $("#power-menu").hidden = !$("#power-menu").hidden; };
    document.addEventListener("click", () => ($("#power-menu").hidden = true));
    $("#power-menu").addEventListener("click", (e) => {
      const b = e.target.closest("[data-power]"); if (!b) return;
      ({ lock: () => lock.show(), reboot: () => location.reload(), shutdown: () => power.off() })[b.dataset.power]();
    });
  },
};

/* ---------- Launcher (wofi) ---------- */
const launcher = {
  el: $("#launcher"), input: $("#launcher-input"), list: $("#launcher-list"), sel: 0, items: [],
  show() { this.el.hidden = false; this.input.value = ""; this.filter(); this.input.focus(); },
  hide() { this.el.hidden = true; },
  toggle() { this.el.hidden ? this.show() : this.hide(); },
  filter() {
    const q = this.input.value.toLowerCase();
    this.items = apps.list.filter((a) => a.name.toLowerCase().includes(q) || a.id.includes(q));
    this.sel = 0; this.draw();
  },
  draw() {
    this.list.innerHTML = this.items.map((a, i) => `<li data-app="${a.id}" class="${i === this.sel ? "sel" : ""}"><i class="${esc(a.icon)}"></i>${esc(a.name)}</li>`).join("");
  },
  init() {
    this.input.addEventListener("input", () => this.filter());
    this.input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { this.sel = Math.min(this.items.length - 1, this.sel + 1); this.draw(); e.preventDefault(); }
      if (e.key === "ArrowUp") { this.sel = Math.max(0, this.sel - 1); this.draw(); e.preventDefault(); }
      if (e.key === "Enter" && this.items[this.sel]) apps.open(this.items[this.sel].id);
    });
    this.list.addEventListener("click", (e) => { const li = e.target.closest("[data-app]"); if (li) apps.open(li.dataset.app); });
    this.el.addEventListener("click", (e) => { if (e.target === this.el) this.hide(); });
  },
};

/* ---------- Power ---------- */
const power = {
  off() {
    $("#off").hidden = false;
    const log = $("#off-log"); log.textContent = "";
    const lines = ["[  OK  ] Stopped target Graphical Interface.", "[  OK  ] Stopped Hyprland.", "[  OK  ] Stopped User Manager for UID 1000.", "[  OK  ] Reached target System Power Off.", "reboot: Power down"];
    lines.forEach((l, i) => setTimeout(() => (log.textContent += l + "\n"), 200 * i));
  },
};
$("#boot-btn").onclick = () => { $("#off").hidden = true; wm.order.slice().forEach((id) => wm.close(id)); desktop.booted = false; lock.show(); };

/* ---------- Global keys (Hyprland-ish, using Alt instead of Super) ---------- */
addEventListener("keydown", (e) => {
  if (document.body.classList.contains("locked")) return;
  if (e.key === "Escape") { launcher.hide(); $("#power-menu").hidden = true; return; }
  if (!e.altKey) return;
  if (/^[1-9]$/.test(e.key) && +e.key <= CONFIG.workspaces) { wm.switchWs(+e.key); e.preventDefault(); }
  else if (e.key === "Enter") { apps.open("terminal"); e.preventDefault(); }
  else if (e.key.toLowerCase() === "d" || e.key === " ") { launcher.toggle(); e.preventDefault(); }
  else if (e.key.toLowerCase() === "q" && wm.focused) { wm.close(wm.focused); e.preventDefault(); }
  else if (e.key.toLowerCase() === "f" && wm.focused) { wm.toggleFloat(wm.focused); e.preventDefault(); }
});

/* ---------- Boot ---------- */
const desktop = {
  booted: false,
  onUnlock() {
    if (this.booted) return wm.layout();
    this.booted = true;
    requestAnimationFrame(() => { apps.open("about"); apps.open("links"); if (!narrow()) apps.open("terminal"); else wm.focus("about"); });
  },
};

document.title = `${CONFIG.user}@${CONFIG.host}`;
/* ---------- Live social stats (stats.json, generated by the GitHub Actions workflow) ---------- */
const liveStats = {
  data: null,
  async load() {
    try {
      const r = await fetch("stats.json", { cache: "no-store" });
      if (!r.ok) return;            // no stats.json (e.g. local preview) → manual stats from CONFIG
      this.data = await r.json();
      this.apply();
    } catch { /* offline / invalid → keep manual stats */ }
  },
  stats(s) { return this.data?.[s.id] || s.stats || {}; },
  html(s) { return Object.entries(this.stats(s)).map(([k, v]) => `<div><b>${esc(v)}</b>${esc(k)}</div>`).join(""); },
  label(id) {
    if (!this.data?.[id] || !this.data.updated) return "";
    const min = Math.round((Date.now() - new Date(this.data.updated)) / 60000);
    return `<i class="fa-solid fa-circle"></i> live · updated ${min < 1 ? "just now" : min < 60 ? min + " min ago" : Math.round(min / 60) + " h ago"}`;
  },
  apply() {
    for (const s of CONFIG.socials) {
      document.querySelectorAll(`[data-stats="${s.id}"]`).forEach((el) => (el.innerHTML = this.html(s)));
      document.querySelectorAll(`[data-upd="${s.id}"]`).forEach((el) => (el.innerHTML = this.label(s.id)));
    }
  },
  init() { this.load(); setInterval(() => this.load(), 10 * 60 * 1000); setInterval(() => this.apply(), 60 * 1000); },
};

/* ---------- Live Discord presence (Lanyard) ---------- */
const discord = {
  data: null, retry: 1000,
  STATUS: { online: "online", idle: "idle", dnd: "do not disturb", offline: "offline" },

  init() {
    if (!CONFIG.lanyard?.enabled || !CONFIG.lanyard.userId) return;
    this.connect();
    setInterval(() => this.tick(), 1000);
  },

  connect() {
    let ws, hb;
    try { ws = new WebSocket("wss://api.lanyard.rest/socket"); } catch { return; }
    ws.onmessage = (e) => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.op === 1) {   // hello → start heartbeat + subscribe
        hb = setInterval(() => ws.readyState === 1 && ws.send(JSON.stringify({ op: 3 })), m.d.heartbeat_interval);
        ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: CONFIG.lanyard.userId } }));
      } else if (m.op === 0 && (m.t === "INIT_STATE" || m.t === "PRESENCE_UPDATE")) {
        this.retry = 1000;
        if (m.d?.discord_user) { this.data = m.d; this.render(); }
        else console.info("[lanyard] no data – join https://discord.gg/lanyard so your presence is available");
      }
    };
    ws.onclose = () => {
      clearInterval(hb);
      setTimeout(() => this.connect(), this.retry);
      this.retry = Math.min(this.retry * 2, 60000);
    };
  },

  avatar(u, size = 256) {
    if (!u.avatar) return `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(u.id) >> 22n) % 6n)}.png`;
    return `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${u.avatar.startsWith("a_") ? "gif" : "png"}?size=${size}`;
  },
  asset(appId, img) {
    if (!img) return null;
    if (img.startsWith("mp:external/")) return "https://media.discordapp.net/external/" + img.slice(12);
    if (img.startsWith("spotify:")) return "https://i.scdn.co/image/" + img.slice(8);
    if (appId) return `https://cdn.discordapp.com/app-assets/${appId}/${img}.png`;
    return null;
  },
  emoji(e) {
    if (!e) return "";
    if (e.id) return `<img src="https://cdn.discordapp.com/emojis/${e.id}.${e.animated ? "gif" : "png"}" alt="${esc(e.name)}"> `;
    return esc(e.name) + " ";
  },
  customStatus(d) {
    const cs = (d.activities || []).find((a) => a.type === 4);
    return cs ? this.emoji(cs.emoji) + esc(cs.state || "") : "";
  },
  fmt(ms) { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return (h ? h + ":" + pad(m) : m) + ":" + pad(s % 60); },

  // compact activity line for the enter screen: Spotify song or current game
  lockActivity(d) {
    if (d.listening_to_spotify && d.spotify) {
      const sp = d.spotify, t = sp.timestamps || {};
      return `<div class="la">
        ${sp.album_art_url ? `<img src="${esc(sp.album_art_url)}" alt="">` : `<i class="fa-brands fa-spotify"></i>`}
        <div class="t"><div><i class="fa-brands fa-spotify"></i> <b>${esc(sp.song)}</b></div><div>${esc(sp.artist)}</div>
          ${t.start && t.end ? `<div class="dc-bar"><span data-start="${t.start}" data-end="${t.end}"></span></div>` : ""}
        </div></div>`;
    }
    const verb = { 0: "playing", 1: "streaming", 3: "watching", 5: "competing in" };
    const a = (d.activities || []).find((x) => x.type in verb);
    if (!a) return "";
    const img = this.asset(a.application_id, a.assets?.large_image);
    return `<div class="la">
      ${img ? `<img src="${esc(img)}" alt="">` : `<i class="fa-solid fa-gamepad"></i>`}
      <div class="t"><div>${verb[a.type]} <b>${esc(a.name)}</b></div>
        ${a.details ? `<div>${esc(a.details)}</div>` : ""}
        ${a.timestamps?.start ? `<div><span data-since="${a.timestamps.start}"></span> elapsed</div>` : ""}
      </div></div>`;
  },

  activities(d) {
    const out = [];
    if (d.listening_to_spotify && d.spotify) {
      const sp = d.spotify, t = sp.timestamps || {};
      out.push(`<div class="dc-act">
        ${sp.album_art_url ? `<img src="${esc(sp.album_art_url)}" alt="">` : `<div class="ph-img"><i class="fa-brands fa-spotify"></i></div>`}
        <div class="t"><span class="l">listening to spotify</span>
          <div><b>${esc(sp.song)}</b></div><div>by ${esc(sp.artist)}</div>
          ${t.start && t.end ? `<div class="dc-bar"><span data-start="${t.start}" data-end="${t.end}"></span></div>
          <div class="dc-times"><span data-pos="${t.start}"></span><span>${this.fmt(t.end - t.start)}</span></div>` : ""}
        </div></div>`);
    }
    const verb = { 0: "playing", 1: "streaming", 3: "watching", 5: "competing in" };
    for (const a of d.activities || []) {
      if (!(a.type in verb)) continue;
      const img = this.asset(a.application_id, a.assets?.large_image);
      out.push(`<div class="dc-act">
        ${img ? `<img src="${esc(img)}" alt="">` : `<div class="ph-img"><i class="fa-solid fa-gamepad"></i></div>`}
        <div class="t"><span class="l">${verb[a.type]}</span>
          <div><b>${esc(a.name)}</b></div>
          ${a.details ? `<div>${esc(a.details)}</div>` : ""}${a.state ? `<div>${esc(a.state)}</div>` : ""}
          ${a.timestamps?.start ? `<div><span data-since="${a.timestamps.start}"></span> elapsed</div>` : ""}
        </div></div>`);
    }
    return out.join("");
  },

  render() {
    const d = this.data; if (!d) return;
    const u = d.discord_user, st = d.discord_status || "offline", name = u.global_name || u.username;
    // enter screen
    $("#lock-avatar").innerHTML = `<img src="${esc(this.avatar(u))}" alt="">`;
    const dot = $("#lock-status"); dot.hidden = false; dot.className = "status-dot " + st; dot.title = this.STATUS[st] || st;
    const cs = this.customStatus(d);
    $("#lock-dc").innerHTML = `<div class="n">${esc(name)}</div>${cs ? `<div class="cs">${cs}</div>` : ""}${this.lockActivity(d)}`;
    // discord window(s)
    document.querySelectorAll("[data-dc]").forEach((el) => {
      el.hidden = false; el.closest(".social")?.classList.add("has-dc");
      el.innerHTML = `
        <div class="dc-av"><img src="${esc(this.avatar(u))}" alt=""><span class="status-dot ${esc(st)}"></span></div>
        <div class="dc-name">${esc(name)}</div>
        <div class="dc-user">@${esc(u.username)} <span class="dc-state">· ${esc(this.STATUS[st] || st)}</span></div>
        ${cs ? `<div class="dc-cs">${cs}</div>` : ""}
        ${this.activities(d)}`;
    });
    this.tick();
  },

  tick() {   // live progress bars + elapsed timers
    const now = Date.now();
    document.querySelectorAll(".dc-bar span[data-start]").forEach((b) => {
      const s = +b.dataset.start, e = +b.dataset.end;
      b.style.width = Math.min(100, ((now - s) / (e - s)) * 100) + "%";
    });
    document.querySelectorAll("[data-pos]").forEach((x) => (x.textContent = this.fmt(Math.min(now, +x.closest(".t").querySelector("[data-end]")?.dataset.end || now) - +x.dataset.pos)));
    document.querySelectorAll("[data-since]").forEach((x) => (x.textContent = this.fmt(now - +x.dataset.since)));
  },
};

dock.render(); bar.init(); launcher.init(); discord.init(); liveStats.init();
lock.tick(); setInterval(() => lock.tick(), 1000);
wall.start();
// direct links: #desktop skips the enter screen, #legal also opens the legal notice
if (location.hash === "#desktop" || location.hash === "#legal") {
  lock.show(); lock.unlock(); lock.el.hidden = true;
  if (location.hash === "#legal") setTimeout(() => apps.open("legal"), 60);
} else lock.show();
