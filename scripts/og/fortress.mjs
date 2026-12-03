// The ES Runtime card's backdrop: a fortress gatehouse with a half-raised
// portcullis and a server rack inside the gate — nothing reaches the server unless
// the gate lets it in (the runtime's deny-by-default model).
import { W, H, f, tools } from "./lib.mjs";

export function fortress() {
  const { rnd } = tools(20261204);
  const cx = W / 2;
  const ground = 592;

  const STONE = "#5c544b";
  const JOINT = "#2a2420";
  const DARK = "#1c1815";
  const IRON = "#2b2622";

  // Merlons (the teeth of a battlement) along [x0, x1] standing on y.
  const merlons = (x0, x1, y, w, gap, h) => {
    const out = [];
    const n = Math.floor((x1 - x0 + gap) / (w + gap));
    const pad = (x1 - x0 - (n * w + (n - 1) * gap)) / 2;
    for (let i = 0; i < n; i++) out.push(`<rect x="${f(x0 + pad + i * (w + gap))}" y="${y - h}" width="${w}" height="${h + 1}"/>`);
    return out.join("");
  };

  // Masonry: staggered courses of stone joints inside a box.
  const masonry = (x0, x1, y0, y1, course = 22) => {
    const out = [];
    let row = 0;
    for (let y = y0 + course; y < y1 - 4; y += course, row++) {
      out.push(`<path d="M${x0} ${y}H${x1}"/>`);
      let x = x0 + (row % 2 ? 18 : 0) + rnd() * 14;
      while (x < x1 - 10) {
        out.push(`<path d="M${f(x)} ${y - course}V${y}"/>`);
        x += 34 + rnd() * 26;
      }
    }
    return out.join("");
  };

  // Arrow slit: a narrow opening with a short cross-slot.
  const slit = (x, y) =>
    `<rect x="${x - 4}" y="${y - 24}" width="8" height="48" rx="3"/><rect x="${x - 12}" y="${y - 3}" width="24" height="6" rx="3"/>`;

  // ---- Curtain walls running off both edges ------------------------------
  const wallTop = 300;
  const walls = [
    `<rect x="-10" y="${wallTop}" width="${300 + 10}" height="${ground - wallTop}"/>`,
    `<rect x="900" y="${wallTop}" width="${W - 900 + 10}" height="${ground - wallTop}"/>`,
    merlons(-10, 225, wallTop, 24, 16, 22),
    merlons(975, W + 10, wallTop, 24, 16, 22),
  ].join("");
  const wallJoints = masonry(-10, 225, wallTop, ground) + masonry(975, W + 10, wallTop, ground);

  // ---- Two round flanking towers ------------------------------------------
  const towers = [];
  const towerJoints = [];
  const towerSlits = [];
  const flags = [];
  for (const tx of [300, 900]) {
    const top = 150;
    towers.push(
      // drum, flaring slightly toward the base
      `<path d="M${tx - 75} 172 L${tx + 75} 172 L${tx + 86} ${ground} L${tx - 86} ${ground} Z" fill="url(#drum)"/>`,
      // corbelled parapet
      `<rect x="${tx - 88}" y="${top}" width="176" height="24" rx="2" fill="url(#drum)"/>`,
      ...Array.from({ length: 6 }, (_, i) => `<path d="M${tx - 78 + i * 26} 174 q8 14 16 0Z" fill="${STONE}"/>`),
      `<g fill="${STONE}">${merlons(tx - 88, tx + 88, top, 22, 14, 24)}</g>`,
    );
    towerJoints.push(masonry(tx - 72, tx + 72, 186, ground, 24));
    towerSlits.push(slit(tx, 260), slit(tx, 400));
    // flagpole and pennant
    flags.push(
      `<path d="M${tx} ${top - 24}V${top - 92}" stroke="${IRON}" stroke-width="4"/>`,
      `<path d="M${tx + 2} ${top - 92} C${tx + 30} ${top - 96} ${tx + 44} ${top - 80} ${tx + 74} ${top - 84} C${tx + 52} ${top - 72} ${tx + 34} ${top - 64} ${tx + 2} ${top - 66} Z" fill="#ff851b"/>`,
    );
  }

  // ---- Gatehouse ----------------------------------------------------------
  const gx0 = 360, gx1 = 840, gTop = 200;
  const archL = 505, archR = 695, archSpring = 420; // the arch springs from here
  const archR0 = (archR - archL) / 2;
  const archTop = archSpring - archR0;
  const archPath = `M${archL} ${ground} V${archSpring} A${archR0} ${archR0} 0 0 1 ${archR} ${archSpring} V${ground} Z`;

  const gate = [
    `<rect x="${gx0}" y="${gTop}" width="${gx1 - gx0}" height="${ground - gTop}" fill="${STONE}"/>`,
    `<rect x="${gx0 - 12}" y="${gTop - 4}" width="${gx1 - gx0 + 24}" height="26" rx="2" fill="${STONE}"/>`,
    ...Array.from({ length: 16 }, (_, i) => `<path d="M${gx0 + 4 + i * 30} 222 q11 16 22 0Z" fill="${STONE}"/>`),
    `<g fill="${STONE}">${merlons(gx0 - 12, gx1 + 12, gTop - 4, 30, 18, 28)}</g>`,
  ].join("");
  const gateJoints = masonry(gx0, gx1, 236, ground, 22);

  // Two arched windows above the gate.
  const windows = [470, 730]
    .map((x) => `<path d="M${x - 16} 330 V300 A16 16 0 0 1 ${x + 16} 300 V330 Z"/>`)
    .join("");

  // Voussoirs: the ring of wedge stones around the arch.
  const ring = [];
  const ringW = 24;
  ring.push(`<path d="M${archL - ringW} ${ground} V${archSpring} A${archR0 + ringW} ${archR0 + ringW} 0 0 1 ${archR + ringW} ${archSpring} V${ground} Z" fill="#6a6157"/>`);
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI - (i / 12) * Math.PI;
    const c = Math.cos(a), s = Math.sin(a);
    ring.push(`<path d="M${f(cx + c * archR0)} ${f(archSpring - s * archR0)} L${f(cx + c * (archR0 + ringW))} ${f(archSpring - s * (archR0 + ringW))}"/>`);
  }

  // The server inside the gate: a rack of units with status lights.
  const rack = [];
  const rx0 = 548, rx1 = 652, ry0 = 372;
  rack.push(`<rect x="${rx0}" y="${ry0}" width="${rx1 - rx0}" height="${ground - ry0}" rx="6" fill="#4a443e"/>`);
  for (let y = ry0 + 10, i = 0; y + 22 < ground - 6; y += 28, i++) {
    rack.push(
      `<rect x="${rx0 + 8}" y="${y}" width="${rx1 - rx0 - 16}" height="22" rx="3" fill="#8a8177"/>`,
      `<circle cx="${rx0 + 20}" cy="${y + 11}" r="3.5" fill="${i % 3 === 1 ? "#ff851b" : "#3c8a4a"}"/>`,
      `<rect x="${rx0 + 32}" y="${y + 8}" width="34" height="6" rx="3" fill="#5b544d"/>`,
      ...[0, 1, 2].map((k) => `<rect x="${rx1 - 34 + k * 8}" y="${y + 5}" width="4" height="12" rx="1.5" fill="#5b544d"/>`),
    );
  }

  // Portcullis, raised halfway: an iron grid with spiked feet, clipped to the arch.
  const pcBottom = 470;
  const portcullis = [];
  for (let x = archL + 10; x < archR; x += 24) {
    portcullis.push(`<rect x="${x - 3.5}" y="${archTop}" width="7" height="${pcBottom - archTop}"/>`);
    portcullis.push(`<path d="M${x - 5} ${pcBottom} L${x + 5} ${pcBottom} L${x} ${pcBottom + 16} Z"/>`);
  }
  for (let y = archTop + 30; y < pcBottom; y += 30) portcullis.push(`<rect x="${archL}" y="${y - 3}" width="${archR - archL}" height="6"/>`);

  // Stone path up to the gate, below the ground line.
  const path = `<path d="M${archL - 6} ${ground} L${archR + 6} ${ground} L${archR + 80} ${H + 2} L${archL - 80} ${H + 2} Z" fill="#6a6157"/>`;

  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>
      <linearGradient id="drum" x1="0" x2="1">
        <stop offset="0" stop-color="#3e3832"/>
        <stop offset="0.45" stop-color="#6e655b"/>
        <stop offset="1" stop-color="#3a342f"/>
      </linearGradient>
      <clipPath id="arch"><path d="${archPath}"/></clipPath>
    </defs>
    <g fill="${STONE}">${walls}</g>
    <g fill="none" stroke="${JOINT}" stroke-width="1.4" opacity="0.55">${wallJoints}</g>
    ${gate}
    <g fill="none" stroke="${JOINT}" stroke-width="1.4" opacity="0.55">${gateJoints}</g>
    <g fill="${DARK}">${windows}</g>
    ${towers.join("")}
    <g fill="none" stroke="${JOINT}" stroke-width="1.4" opacity="0.5">${towerJoints.join("")}</g>
    <g fill="${DARK}">${towerSlits.join("")}</g>
    ${flags.join("")}
    ${ring[0]}
    <g stroke="${JOINT}" stroke-width="2" opacity="0.7">${ring.slice(1).join("")}</g>
    <path d="${archPath}" fill="${DARK}"/>
    <g clip-path="url(#arch)">
      ${rack.join("")}
      <g fill="${IRON}">${portcullis.join("")}</g>
    </g>
    ${path}
    <rect x="0" y="${ground}" width="${W}" height="3" fill="${JOINT}"/>
  </svg>`;
}
