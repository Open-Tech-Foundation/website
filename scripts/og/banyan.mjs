// The Open Tech Foundation card's backdrop: a banyan tree — fused trunk, limbs
// under a broad canopy, and aerial roots dropping from the limbs, some grown into
// pillar trunks.
import { W, H, f, bez, tools } from "./lib.mjs";

export function banyan() {
  const { rnd, taper } = tools(20261203);
  const cx = W / 2;
  const ground = 592;
  const trunkTop = 330;

  // ---- Trunk: several fused, twisting strands that flare into buttress roots --
  const trunk = [];
  const grooves = [];
  const strands = 7;
  for (let i = 0; i < strands; i++) {
    const s = i / (strands - 1) - 0.5; // -0.5..0.5
    const baseX = cx + s * 230 + (rnd() - 0.5) * 20;
    const topX = cx + s * 95;
    const topY = trunkTop - 25 + rnd() * 30;
    const twist = (rnd() - 0.5) * 50;
    const P = [
      [baseX, ground + 2],
      [baseX - s * 60 + twist, ground - 90],
      [topX - twist, trunkTop + 120],
      [topX + s * 40, topY],
    ];
    trunk.push(taper(P, 46 - Math.abs(s) * 30, 26, 0.2));
    if (i > 0) {
      // the seams between strands, drawn darker
      grooves.push(
        `<path d="M${f(baseX - 14)} ${ground - 4} C${f(baseX - s * 60 + twist - 10)} ${ground - 100} ${f(topX - twist - 6)} ${trunkTop + 120} ${f(topX - 6)} ${trunkTop + 10}" stroke-width="${f(2 + rnd() * 2)}"/>`,
      );
    }
  }
  // Buttress roots spreading along the ground.
  for (const side of [-1, 1]) {
    for (let k = 0; k < 2; k++) {
      const x0 = cx + side * (60 + k * 40);
      const x1 = cx + side * (170 + k * 70 + rnd() * 30);
      trunk.push(taper([[x0, ground - 70 + k * 30], [x0 + side * 30, ground - 20], [x1 - side * 50, ground - 4], [x1, ground + 1]], 34 - k * 10, 4, 0.1));
    }
  }

  // ---- Limbs: grow out of the trunk top, run under the canopy -----------------
  const limbs = [];
  const limbDefs = [
    // [side, end x offset, end y, start width, end width]
    [-1, 470, 236, 44, 8],
    [1, 478, 240, 44, 8],
    [-1, 330, 205, 28, 7],
    [1, 340, 200, 28, 7],
    [-1, 140, 140, 22, 6],
    [1, 150, 135, 22, 6],
    [0, 20, 110, 26, 7],
  ];
  const limbCurves = [];
  for (const [side, dx, ey, w0, w1] of limbDefs) {
    const sx = cx + side * 26;
    const ex = cx + side * dx + (side === 0 ? dx : 0);
    const P = [
      [sx, trunkTop + 30],
      [sx + side * dx * 0.25, trunkTop - 40 - (trunkTop - ey) * 0.2],
      [cx + side * dx * 0.62, ey - 45 + rnd() * 20],
      [ex, ey],
    ];
    limbs.push(taper(P, w0, w1, 0.15, 40));
    limbCurves.push({ P, side, w0, w1 });
    // twigs off each limb, up into the leaves
    for (let k = 0; k < 4; k++) {
      const t = 0.35 + k * 0.17;
      const [x, y] = bez(P, t);
      const up = 50 + rnd() * 50;
      limbs.push(taper([[x, y], [x + side * 10, y - up * 0.4], [x + side * 25 + (rnd() - 0.5) * 30, y - up * 0.8], [x + side * 35 + (rnd() - 0.5) * 40, y - up]], 9, 2, 0.1, 12));
    }
  }

  // ---- Aerial roots: drop from points on the two long limbs ------------------
  const roots = [];
  for (const L of limbCurves.slice(0, 4)) {
    const long = L.w0 >= 40;
    const ts = long ? [0.38, 0.5, 0.6, 0.7, 0.79, 0.87, 0.94] : [0.55, 0.72, 0.88];
    for (const t0 of ts) {
      const t = t0 + (rnd() - 0.5) * 0.04;
      const [x, y] = bez(L.P, t);
      const kind = rnd();
      const sway = (rnd() - 0.5) * 18;
      if (long && kind < 0.55) {
        // a pillar root: reached the ground and thickened into a second trunk
        const w = 5 + rnd() * rnd() * 22;
        const lean = (rnd() - 0.5) * 30;
        roots.push(taper([[x, y], [x + sway, y + 120], [x - sway * 0.6 + lean * 0.5, ground - 120], [x + sway * 0.3 + lean, ground + 1]], w * 0.45, w, 0.2, 30));
        // small flare where it meets the ground
        const gx = x + sway * 0.3 + lean;
        roots.push(taper([[gx - w * 1.1, ground + 1], [gx - w * 0.4, ground - 12], [gx + w * 0.4, ground - 12], [gx + w * 1.1, ground + 1]], 6, 6, 0, 8));
      }
      // thin hanging roots that have not reached the ground yet
      const n = 1 + Math.floor(rnd() * 3);
      for (let k = 0; k < n; k++) {
        const ox = (rnd() - 0.5) * 22;
        const len = 60 + rnd() * (long ? 230 : 150);
        const s2 = (rnd() - 0.5) * 10;
        roots.push(
          `<path d="M${f(x + ox)} ${f(y)} C${f(x + ox + s2)} ${f(y + len * 0.35)} ${f(x + ox - s2)} ${f(y + len * 0.7)} ${f(x + ox + s2 * 0.5)} ${f(y + len)}" stroke-width="${f(1 + rnd() * 1.6)}"/>`,
        );
      }
    }
  }

  // ---- Canopy: a broad, low dome of leaf clusters over the limbs --------------
  const blobs = [];
  for (let i = 0; i < 190; i++) {
    const t = rnd() * 2 - 1;
    const x = cx + t * 555;
    const top = 55 + Math.pow(Math.abs(t), 2.4) * 150;
    const bottom = 175 + Math.pow(Math.abs(t), 2) * 60; // underside rises toward the middle
    const y = top + rnd() * Math.max(10, bottom - top - 30);
    const r = 22 + rnd() * 30 - Math.abs(t) * 6;
    blobs.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`);
  }
  const shade = [], light = [];
  for (let i = 0; i < 90; i++) {
    const t = rnd() * 2 - 1;
    const x = cx + t * 540;
    const bottom = 190 + Math.pow(Math.abs(t), 2) * 60;
    shade.push(`<circle cx="${f(x)}" cy="${f(bottom - rnd() * 25)}" r="${f(10 + rnd() * 18)}"/>`);
    const top = 70 + Math.pow(Math.abs(t), 2.4) * 150;
    light.push(`<circle cx="${f(x)}" cy="${f(top + rnd() * 40)}" r="${f(8 + rnd() * 16)}"/>`);
  }

  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <g fill="#3b2f25">${limbs.join("")}</g>
    <g fill="#3f6b3a">${blobs.join("")}</g>
    <g fill="#2c4f29">${shade.join("")}</g>
    <g fill="#5d8a52">${light.join("")}</g>
    <g fill="#3b2f25" stroke="#3b2f25" stroke-linecap="round">
      <g fill="none">${roots.filter((r) => r.includes("stroke-width")).join("")}</g>
      ${roots.filter((r) => !r.includes("stroke-width")).join("")}
      ${trunk.join("")}
      <rect x="${cx - 580}" y="${ground}" width="1160" height="3" rx="1.5"/>
    </g>
    <g fill="none" stroke="#1d1712" stroke-linecap="round" opacity="0.6">${grooves.join("")}</g>
  </svg>`;
}
