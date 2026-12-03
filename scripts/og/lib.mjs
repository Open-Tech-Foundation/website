// Shared drawing helpers for the Open Graph cards.

export const W = 1200;
export const H = 630;

/** One decimal place: keeps the generated SVG short. */
export const f = (n) => n.toFixed(1);

/** Point on a cubic Bézier `P` (four [x, y] points) at `t`. */
export const bez = (P, t) => {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0], a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1]];
};

/**
 * Drawing tools around a seeded PRNG, so each illustration is identical on every run.
 * `taper` draws a filled stroke along a curve whose width goes w0 → w1, with edges that
 * wobble a little so nothing looks machine-smooth.
 */
export function tools(seed) {
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);

  function taper(P, w0, w1, wobble = 0.12, steps = 28) {
    const L = [], R = [];
    const phase = rnd() * 10;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const [x, y] = bez(P, t);
      const [x2, y2] = bez(P, Math.min(1, t + 0.01));
      const [x1, y1] = bez(P, Math.max(0, t - 0.01));
      let nx = -(y2 - y1), ny = x2 - x1;
      const len = Math.hypot(nx, ny) || 1;
      nx /= len; ny /= len;
      const w = (w0 + (w1 - w0) * t) / 2;
      const wl = w * (1 + wobble * Math.sin(phase + t * 17));
      const wr = w * (1 + wobble * Math.sin(phase * 1.7 + t * 13));
      L.push([x + nx * wl, y + ny * wl]);
      R.push([x - nx * wr, y - ny * wr]);
    }
    const pts = [...L, ...R.reverse()];
    return `<path d="M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}Z"/>`;
  }

  return { rnd, taper };
}
