// Builds the site's share cards (1200x630 PNGs): a plain background with a faded
// illustration in the centre, and an icon or diagram, a title and three motto words
// on top.
//
//   node scripts/og/make-og.mjs            # every card
//   node scripts/og/make-og.mjs es-runtime # just the named ones
//
// Each card is written as scripts/og/<name>.html, then screenshotted with headless
// Chromium. Set CHROME=/path/to/chrome if neither chromium nor google-chrome is on PATH.
// The illustrations live in banyan.mjs and fortress.mjs; shared helpers in lib.mjs.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { W, H } from "./lib.mjs";
import { banyan } from "./banyan.mjs";
import { fortress } from "./fortress.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");

const logo = readFileSync(join(root, "public/img/Logo.svg"), "utf8")
  .replace(/<\?xml[^>]*>/, "")
  .replace(/<!DOCTYPE[^>]*>/, "");

// Plain line icons (not a logo): ink strokes with orange accents.
const INK = "#1f2937";
const ORANGE = "#ff851b";
const GREEN = "#16a34a";
const BLUE = "#2563eb";
const icon24 = (color, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

// The official Rust logo, unmodified, from github.com/rust-lang/rust-artwork
// (CC-BY 4.0, © the Rust project developers), used to say the runtime is written in Rust.
const rustLogo = readFileSync(join(here, "assets/rust-logo.svg"), "utf8")
  .replace(/<\?xml[^>]*>/, "")
  .replace(/\s(width|height)="[^"]*"/g, "");

const ICONS = {
  shield: icon24(GREEN, `<path d="M12 2.5l8 3v6c0 5-3.5 8.6-8 10-4.5-1.4-8-5-8-10v-6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>`),
  seal: icon24(BLUE, `<circle cx="12" cy="9" r="6.2"/><path d="M8.6 14.3L7.2 21.5l4.8-2.4 4.8 2.4-1.4-7.2"/><path d="M9.4 9.1l1.8 1.8 3.4-3.6"/>`),
  rust: rustLogo,
};

// Request/response: a client sends GET to a secured server and gets 200 back.
const reqRes = `
<svg class="diagram" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 100" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <g stroke="${INK}" stroke-width="3.5">
    <rect x="16" y="14" width="80" height="52" rx="6"/>
    <path d="M4 76H108L102 86H10Z"/>
  </g>
  <path d="M30 32h28M30 44h44M30 56h20" stroke="${ORANGE}" stroke-width="3.5"/>
  <g font-family="ui-monospace, 'Noto Sans Mono', monospace" font-size="14" font-weight="700" stroke="none">
    <text x="190" y="27" text-anchor="middle" fill="${ORANGE}">GET /api</text>
    <text x="190" y="88" text-anchor="middle" fill="#6b7280">200 OK</text>
  </g>
  <path d="M128 38H250M238 29l13 9-13 9" stroke="${ORANGE}" stroke-width="3.5"/>
  <path d="M252 64H130M142 55l-13 9 13 9" stroke="#6b7280" stroke-width="3.5"/>
  <g stroke="${INK}" stroke-width="3.5">
    ${[8, 37, 66].map((y) => `<rect x="282" y="${y}" width="80" height="24" rx="5"/><path d="M322 ${y + 12}h26"/>`).join("")}
  </g>
  ${[8, 37, 66].map((y) => `<circle cx="296" cy="${y + 12}" r="3.6" fill="${ORANGE}"/>`).join("")}
  <path d="M370 52l20 7.5v15c0 13-9 21-20 25-11-4-20-12-20-25v-15z" fill="${ORANGE}" stroke="#fbf8f3" stroke-width="4"/>
  <path d="M361 76l6.5 6.5 12-13" stroke="#fff" stroke-width="3.6"/>
</svg>`;

const CARDS = [
  {
    name: "og",
    out: "public/og.png",
    art: banyan,
    icon: logo,
    title: "Open Tech Foundation",
    words: ["Advocacy", "Collaboration", "Open Innovation"],
  },
  {
    name: "es-runtime",
    out: "public/img/og/es-runtime.png",
    art: fortress,
    artOpacity: 0.1,
    icon: reqRes,
    title: "ES Runtime",
    words: [
      { text: "Secure", icon: ICONS.shield },
      { text: "Standards-based", icon: ICONS.seal },
      { text: "Rust-powered", icon: ICONS.rust },
    ],
    byline: true,
  },
];

const page = (card) => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
  html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; }
  body {
    background: #fbf8f3;
    font-family: "Noto Sans Display", "Noto Sans", system-ui, sans-serif;
    color: #111;
    position: relative;
  }
  .art { position: absolute; inset: 0; opacity: ${card.artOpacity ?? 0.11}; }
  .content {
    position: absolute; inset: 0;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 18px; text-align: center;
  }
  .icon svg { width: 132px; height: 132px; display: block; }
  .icon svg.diagram { width: 400px; height: 100px; }
  h1 { margin: 6px 0 0; font-size: 72px; font-weight: 800; letter-spacing: -1.5px; }
  .motto {
    font-size: 30px; font-weight: 600; color: #374151; letter-spacing: 0.5px;
  }
  .motto b { color: #ff851b; margin: 0 14px; }
  .motto.iconed { display: flex; gap: 40px; }
  .motto.iconed span { display: inline-flex; align-items: center; gap: 10px; }
  .motto.iconed svg { width: 30px; height: 30px; display: block; }
  .byline {
    position: absolute; left: 0; right: 0; bottom: 30px;
    display: flex; align-items: center; justify-content: center; gap: 10px;
    font-size: 22px; font-weight: 700; color: #374151;
  }
  .byline svg { width: 34px; height: 34px; display: block; }
</style></head><body>
  <div class="art">${card.art()}</div>
  <div class="content">
    <div class="icon">${card.icon}</div>
    <h1>${card.title}</h1>
    ${
      typeof card.words[0] === "string"
        ? `<div class="motto">${card.words.join("<b>•</b>")}</div>`
        : `<div class="motto iconed">${card.words.map((w) => `<span>${w.icon}${w.text}</span>`).join("")}</div>`
    }
  </div>
  ${card.byline ? `<div class="byline">${logo}<span>Open Tech Foundation</span></div>` : ""}
</body></html>`;

const chrome =
  process.env.CHROME ||
  ["chromium", "google-chrome", "chrome"].find((c) => {
    try {
      execFileSync("which", [c], { stdio: "ignore" });
      return true;
    } catch {
      return false;
    }
  });
if (!chrome) throw new Error("No Chromium found; set CHROME=/path/to/chrome");

const only = process.argv.slice(2);
for (const card of CARDS) {
  if (only.length && !only.includes(card.name)) continue;
  const htmlPath = join(here, `${card.name}.html`);
  writeFileSync(htmlPath, page(card));
  const outPath = join(root, card.out);
  mkdirSync(dirname(outPath), { recursive: true });
  execFileSync(chrome, [
    "--headless",
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    `--window-size=${W},${H}`,
    `--screenshot=${outPath}`,
    `file://${htmlPath}`,
  ], { stdio: ["ignore", "ignore", "ignore"] });
  console.log(`wrote ${card.out}`);
}
