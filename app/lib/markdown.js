// Our own Markdown -> HTML renderer (GFM subset), replacing `marked`.
//
// Scope is the constructs the documents this site fetches actually use:
// ATX/setext headings, paragraphs, blockquotes, nested/tight/loose and task
// lists, GFM tables, fenced (and indented) code, HTML blocks, reference and
// autolinks, emphasis, inline code, images and raw inline HTML. Anything
// outside that subset degrades to literal text rather than throwing.
//
// Fenced code is highlighted with the foundation's own
// @opentf/syntax-highlighter (`highlightCode`, escaped semantic spans),
// tokenised here as placeholders and swapped in once each language loads.
//
// Site-specific concerns stay with the caller: pass `resolveLink` /
// `resolveImage` to rebase relative targets, and `headingLevel` to remap
// depths (docs.js downgrades h1 -> h2). Sanitising the result is likewise
// the caller's job (docs.js strips scripts/event handlers).

import { highlightCode } from "@opentf/syntax-highlighter";

const ENTITY_RE = /^&(?:#\d{1,7}|#x[0-9a-fA-F]{1,6}|[A-Za-z][A-Za-z0-9]{1,31});/;
const ESCAPABLE_RE = /[!\"#$%&'()*+,\-.\/:;<=>?@[\\\]^_`{|}~]/;
const TAG_NAME_RE = /^[A-Za-z][A-Za-z0-9-]*/;
const BLOCK_TAGS = new Set(
  "address article aside base basefont blockquote body caption center col colgroup dd details dialog dir div dl dt fieldset figcaption figure footer form frame frameset h1 h2 h3 h4 h5 h6 head header hr html iframe legend li link main menu menuitem nav noframes ol optgroup option p param section source summary table tbody td tfoot th thead title tr track ul script pre style textarea".split(" "),
);

function escapeText(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function escapeAttr(s) {
  return escapeText(s).replace(/"/g, "&quot;");
}

function expandTabs(line) {
  let out = "";
  let col = 0;
  for (const ch of line) {
    if (ch === "\t") {
      const n = 4 - (col % 4);
      out += " ".repeat(n);
      col += n;
    } else {
      out += ch;
      col += 1;
    }
  }
  return out;
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

// Plain text of an inline fragment (headings slugs, link labels, alt text):
// markup removed, entities in the handful of forms upstream docs use decoded.
function inlineText(src) {
  let s = src
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\[[^\]]*\]/g, "$1")
    .replace(/\[([^\]]+)\]/g, "$1")
    .replace(/(`{1,}|~~|\*\*\*|\*\*|__|\*|_)/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => {
      const c = Number(n);
      return c > 0 && c <= 0x10ffff ? String.fromCodePoint(c) : _;
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => {
      const c = parseInt(h, 16);
      return c > 0 && c <= 0x10ffff ? String.fromCodePoint(c) : _;
    });
  return s;
}

function normalizeLabel(label) {
  return label.trim().replace(/\s+/g, " ").toLowerCase();
}

// ── Inline parsing ──────────────────────────────────────────────────────────

// Find the `]` matching the `[` at `open`, skipping escapes, code spans and
// nested brackets. Returns its index or -1.
function findCloseBracket(src, open) {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    const ch = src[i];
    if (ch === "\\") { i++; continue; }
    if (ch === "`") {
      let run = 1;
      while (src[i + run] === "`") run++;
      const close = src.indexOf("`".repeat(run), i + run);
      if (close >= 0) { i = close + run - 1; continue; }
    }
    if (ch === "[") depth++;
    else if (ch === "]") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

// Parse `(dest "title")` starting at `open` (index of `(`).
// Returns { href, title, end } (end = index past `)`) or null.
function parseLinkDest(src, open) {
  let i = open + 1;
  const skipWs = () => { while (i < src.length && /[ \t\n]/.test(src[i])) i++; };
  skipWs();
  let href = "";
  if (src[i] === "<") {
    const close = src.indexOf(">", i + 1);
    if (close < 0) return null;
    href = src.slice(i + 1, close).replace(/\n/g, "");
    i = close + 1;
  } else {
    let depth = 0;
    while (i < src.length) {
      const ch = src[i];
      if (ch === "\\" && ESCAPABLE_RE.test(src[i + 1] || "")) { href += src[i + 1]; i += 2; continue; }
      if (ch === "(") depth++;
      else if (ch === ")") {
        if (depth === 0) break;
        depth--;
      } else if (depth === 0 && /[ \t\n]/.test(ch)) break;
      href += ch;
      i++;
    }
  }
  skipWs();
  let title = null;
  if (src[i] === '"' || src[i] === "'" || src[i] === "(") {
    const closer = src[i] === "(" ? ")" : src[i];
    let j = i + 1;
    let t = "";
    while (j < src.length && src[j] !== closer) {
      if (src[j] === "\\" && ESCAPABLE_RE.test(src[j + 1] || "")) { t += src[j + 1]; j += 2; continue; }
      if (closer === ")" && src[j] === "(") return null;
      t += src[j];
      j++;
    }
    if (j >= src.length) return null;
    title = t;
    i = j + 1;
    skipWs();
  }
  if (src[i] !== ")") return null;
  return { href, title, end: i + 1 };
}

const AUTOLINK_RE = /^<([A-Za-z][A-Za-z0-9+.-]{1,31}:[^<>\s]*)>/;
const EMAIL_AUTOLINK_RE = /^<([A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*)>/;
const HTML_TAG_RE = /^<\/?[A-Za-z][A-Za-z0-9-]*(?:\s+[A-Za-z_:][A-Za-z0-9_:.\-]*(?:\s*=\s*(?:[^ \t\n<>"'=]+|'[^']*'|"[^"]*"))?)*\s*\/?>/;
const BARE_URL_RE = /^(?:https?:\/\/|www\.)[^\s<>]+/i;

function trimBareUrl(url) {
  // Trailing punctuation is not part of the URL (GFM autolink extension);
  // a closing bracket counts only when unbalanced inside the URL.
  let u = url;
  for (;;) {
    const last = u[u.length - 1];
    if (/[?!.,:*_~'"\]]/.test(last) || last === ";") {
      if (last === ";" && /&[A-Za-z0-9]+;$/.test(u)) break;
      u = u.slice(0, -1);
      continue;
    }
    if (last === ")" && (u.match(/\(/g) || []).length < (u.match(/\)/g) || []).length) { u = u.slice(0, -1); continue; }
    if (last === "]" && (u.match(/\[/g) || []).length < (u.match(/\]/g) || []).length) { u = u.slice(0, -1); continue; }
    break;
  }
  return u;
}

function findEmphasisClose(src, from, ch, len) {
  for (let i = from; i < src.length; i++) {
    const c = src[i];
    if (c === "\\") { i++; continue; }
    if (c === "`") {
      let run = 1;
      while (src[i + run] === "`") run++;
      const close = src.indexOf("`".repeat(run), i + run);
      if (close >= 0) { i = close + run - 1; continue; }
    }
    if (c !== ch) continue;
    let run = 1;
    while (src[i + run] === ch) run++;
    if (run < len) { i += run - 1; continue; }
    const prev = src[i - 1] || "";
    const next = src[i + len] || "";
    if (/\s/.test(prev)) { i += run - 1; continue; }
    // `_` flanking: cannot close intraword emphasis.
    if (ch === "_" && /[\p{L}\p{N}]/u.test(next)) { i += run - 1; continue; }
    return i;
  }
  return -1;
}

function parseInline(src, ctx, noLinks = false) {
  let out = "";
  let text = "";
  const flush = () => { if (text) { out += escapeText(text); text = ""; } };
  let i = 0;
  while (i < src.length) {
    const ch = src[i];

    if (ch === "\\") {
      const next = src[i + 1] || "";
      if (next === "\n") { flush(); out += "<br>\n"; i += 2; continue; }
      if (ESCAPABLE_RE.test(next)) { text += next; i += 2; continue; }
      text += ch; i++; continue;
    }

    if (ch === "`") {
      let run = 1;
      while (src[i + run] === "`") run++;
      const fence = "`".repeat(run);
      const close = src.indexOf(fence, i + run);
      if (close >= 0) {
        // The closing run must not be part of a longer run.
        let end = close + run;
        if (src[end] !== "`") {
          let code = src.slice(i + run, close).replace(/\n/g, " ");
          if (code.length > 1 && code.startsWith(" ") && code.endsWith(" ") && /\S/.test(code)) code = code.slice(1, -1);
          flush();
          out += `<code>${escapeText(code)}</code>`;
          i = end;
          continue;
        }
      }
      text += fence; i += run; continue;
    }

    if (ch === "<") {
      const rest = src.slice(i);
      let m = rest.match(AUTOLINK_RE);
      if (m) {
        flush();
        out += renderLink(m[1], null, escapeText(m[1]), ctx);
        i += m[0].length; continue;
      }
      m = rest.match(EMAIL_AUTOLINK_RE);
      if (m) {
        flush();
        out += renderLink(`mailto:${m[1]}`, null, escapeText(m[1]), ctx);
        i += m[0].length; continue;
      }
      if (rest.startsWith("<!--")) {
        const close = rest.indexOf("-->");
        if (close >= 0) { flush(); out += rest.slice(0, close + 3); i += close + 3; continue; }
      }
      m = rest.match(HTML_TAG_RE) || rest.match(/^<![A-Za-z][^>]*>/) || rest.match(/^<\?[\s\S]*?\?>/);
      if (m) { flush(); out += m[0]; i += m[0].length; continue; }
      text += ch; i++; continue;
    }

    if (ch === "&") {
      const m = src.slice(i).match(ENTITY_RE);
      if (m) { flush(); out += m[0]; i += m[0].length; continue; }
      text += ch; i++; continue;
    }

    if (ch === "\n") {
      // Two+ trailing spaces in the text buffer = hard break.
      if (/ {2,}$/.test(text)) {
        text = text.replace(/ +$/, "");
        flush();
        out += "<br>\n";
      } else {
        text += "\n";
      }
      i++; continue;
    }

    const isImg = ch === "!" && src[i + 1] === "[";
    if (isImg || (!noLinks && ch === "[")) {
      const open = isImg ? i + 1 : i;
      const close = findCloseBracket(src, open);
      if (close > open) {
        const inner = src.slice(open + 1, close);
        let dest = null;
        let end = -1;
        if (src[close + 1] === "(") {
          const d = parseLinkDest(src, close + 1);
          if (d) { dest = d; end = d.end; }
        } else if (src[close + 1] === "[") {
          const close2 = findCloseBracket(src, close + 1);
          if (close2 >= 0) {
            const label = src.slice(close + 2, close2) || inner;
            const ref = ctx.refs.get(normalizeLabel(inlineText(label)));
            if (ref) { dest = { href: ref.href, title: ref.title }; end = close2 + 1; }
          }
        } else {
          const ref = ctx.refs.get(normalizeLabel(inlineText(inner)));
          if (ref) { dest = { href: ref.href, title: ref.title }; end = close + 1; }
        }
        if (dest) {
          flush();
          out += isImg
            ? renderImage(dest.href, dest.title, inlineText(inner), ctx)
            : renderLink(dest.href, dest.title, parseInline(inner, ctx, true), ctx);
          i = end;
          continue;
        }
      }
      text += ch; i++; continue;
    }

    if (ch === "~" && src[i + 1] === "~") {
      const close = src.indexOf("~~", i + 2);
      if (close > i + 2 && !/\s/.test(src[i + 2]) && !/\s/.test(src[close - 1])) {
        flush();
        out += `<del>${parseInline(src.slice(i + 2, close), ctx, noLinks)}</del>`;
        i = close + 2; continue;
      }
      text += ch; i++; continue;
    }

    if (ch === "*" || ch === "_") {
      let run = 1;
      while (src[i + run] === ch) run++;
      const prev = src[i - 1] || "";
      const next = src[i + run] || "";
      const canOpen = next && !/\s/.test(next) && (ch === "*" || !/[\p{L}\p{N}]/u.test(prev));
      let handled = false;
      if (canOpen) {
        for (const len of [3, 2, 1].filter((l) => l <= run)) {
          if (len === 1 && run === 2) continue;
          const close = findEmphasisClose(src, i + len, ch, len);
          if (close < 0) continue;
          const inner = src.slice(i + len, close);
          if (!inner) continue;
          flush();
          const html = parseInline(inner, ctx, noLinks);
          out += len === 3 ? `<strong><em>${html}</em></strong>` : len === 2 ? `<strong>${html}</strong>` : `<em>${html}</em>`;
          i = close + len;
          handled = true;
          break;
        }
      }
      if (handled) continue;
      text += ch; i++; continue;
    }

    // GFM bare autolinks (http/https homes and www.), never inside link text.
    if (!noLinks && (ch === "h" || ch === "H" || ch === "w" || ch === "W") && (i === 0 || /[\s(\[{'"_~]/.test(src[i - 1]))) {
      const m = src.slice(i).match(BARE_URL_RE);
      if (m) {
        const url = trimBareUrl(m[0]);
        if (url && (!/^www\./i.test(url) || /^www\.\S+\.\S+/.test(url))) {
          flush();
          const href = /^www\./i.test(url) ? `https://${url}` : url;
          out += renderLink(href, null, escapeText(url), ctx);
          i += url.length;
          continue;
        }
      }
    }

    text += ch;
    i++;
  }
  flush();
  return out;
}

function renderLink(href, title, textHtml, ctx) {
  // Never emit scriptable schemes from document links.
  if (/^\s*(?:javascript|vbscript|data):/i.test(href)) href = "#";
  const finalHref = ctx.resolveLink ? ctx.resolveLink(href) : href;
  const attrs = [`href="${escapeAttr(finalHref)}"`];
  if (title) attrs.push(`title="${escapeAttr(title)}"`);
  if (/^https?:\/\//i.test(finalHref)) attrs.push(`target="_blank" rel="noreferrer noopener"`);
  return `<a ${attrs.join(" ")}>${textHtml}</a>`;
}

function renderImage(href, title, alt, ctx) {
  const finalHref = ctx.resolveImage ? ctx.resolveImage(href) : href;
  const attrs = [`src="${escapeAttr(finalHref)}"`, `alt="${escapeAttr(alt)}"`];
  if (title) attrs.push(`title="${escapeAttr(title)}"`);
  return `<img ${attrs.join(" ")}>`;
}

// ── Block parsing ───────────────────────────────────────────────────────────

const BLANK_RE = /^\s*$/;
const ATX_RE = /^ {0,3}(#{1,6})(?:[ \t]+(.*?)|[ \t]*)$/;
const FENCE_RE = /^ {0,3}(`{3,}|~{3,})(.*)$/;
const HR_RE = /^ {0,3}(?:(?:-[ \t]*){3,}|(?:\*[ \t]*){3,}|(?:_[ \t]*){3,})$/;
const SETEXT_RE = /^ {0,3}(=+|-+)[ \t]*$/;
const QUOTE_RE = /^ {0,3}>[ \t]?/;
const REF_DEF_RE = /^ {0,3}\[([^\]]+)\]:[ \t]*(<[^>\n]*>|\S+)(?:[ \t]+("[^"\n]*"|'[^'\n]*'|\([^)\n]*\)))?[ \t]*$/;

function matchListMarker(line) {
  const m = line.match(/^(\s*)([-*+]|\d{1,9}[.)])(\s+|$)/);
  if (!m) return null;
  const indent = m[1].length;
  const marker = m[2];
  const ordered = /\d/.test(marker[0]);
  const after = line.slice(indent + marker.length);
  const afterSpaces = after.length - after.replace(/^ +/, "").length;
  const blank = after.trim() === "";
  let contentCol;
  if (blank || afterSpaces > 4) contentCol = indent + marker.length + 1;
  else contentCol = indent + marker.length + afterSpaces;
  return {
    indent, marker, ordered,
    bulletChar: ordered ? null : marker,
    delim: ordered ? marker[marker.length - 1] : null,
    start: ordered ? parseInt(marker, 10) : null,
    contentCol,
    content: line.slice(contentCol),
    blank,
  };
}

function sameListType(a, b) {
  if (a.ordered !== b.ordered) return false;
  return a.ordered ? a.delim === b.delim : a.bulletChar === b.bulletChar;
}

function parseList(lines, start, ctx) {
  const first = matchListMarker(lines[start]);
  const baseIndent = first.indent;
  const firstContentCol = first.contentCol;
  const items = [];
  let loose = false;
  let i = start;

  outer: while (i < lines.length) {
    const m = matchListMarker(lines[i]);
    if (!m || !sameListType(m, first) || m.indent >= firstContentCol || m.indent < baseIndent) break;
    const itemLines = [m.content];
    i++;
    let sawBlank = false;
    itemDone: while (i < lines.length) {
      const line = lines[i];
      if (BLANK_RE.test(line)) {
        // Look ahead to the next non-blank line to decide what the blank means.
        let j = i + 1;
        while (j < lines.length && BLANK_RE.test(lines[j])) j++;
        if (j >= lines.length) { i = j; break itemDone; }
        const next = lines[j];
        const nm = matchListMarker(next);
        const isSibling = nm && sameListType(nm, first) && nm.indent < firstContentCol && nm.indent >= baseIndent;
        const nextIndent = next.length - next.replace(/^ +/, "").length;
        if (isSibling) { loose = true; i = j; break itemDone; }
        if (nextIndent >= m.contentCol) { loose = true; sawBlank = true; itemLines.push(""); i++; continue; }
        // Blank then unindented non-item content: the list ends after this item.
        i = j;
        break itemDone;
      }
      const nm = matchListMarker(line);
      if (nm && sameListType(nm, first) && nm.indent < firstContentCol && nm.indent >= baseIndent) break itemDone;
      const indent = line.length - line.replace(/^ +/, "").length;
      if (indent >= m.contentCol) {
        itemLines.push(line.slice(m.contentCol));
        i++;
        continue;
      }
      // Lazy continuation: a paragraph line belonging to the current item.
      const lastNonBlank = [...itemLines].reverse().find((l) => !BLANK_RE.test(l));
      const startsBlock =
        ATX_RE.test(line) || FENCE_RE.test(line) || HR_RE.test(line) || QUOTE_RE.test(line) ||
        matchListMarker(line) || htmlBlockStart(line);
      if (lastNonBlank !== undefined && !sawBlank && !startsBlock) {
        itemLines.push(line.replace(/^ {0,3}/, ""));
        i++;
        continue;
      }
      break itemDone;
    }
    items.push(itemLines);
    if (i >= lines.length) break;
    // Loop back: either a sibling item follows or the list is over.
    const nextM = matchListMarker(lines[i]);
    if (!nextM || !sameListType(nextM, first) || nextM.indent >= firstContentCol || nextM.indent < baseIndent) break;
  }

  const tag = first.ordered ? "ol" : "ul";
  const startAttr = first.ordered && first.start !== 1 ? ` start="${first.start}"` : "";
  const rendered = items.map((itemLines) => {
    let lines2 = itemLines;
    const task = itemLines[0].match(/^\[([ xX])\][ \t]+/);
    if (task) {
      const checked = task[1].toLowerCase() === "x" ? " checked" : "";
      const box = `<input${checked} disabled type="checkbox"> `;
      lines2 = [box + itemLines[0].slice(task[0].length), ...itemLines.slice(1)];
    }
    let html = parseBlocks(lines2, ctx).join("\n");
    if (!loose) {
      // Tight list: unwrap the first paragraph, keeping any nested blocks.
      html = html.replace(/^<p>/, "").replace(/<\/p>(?=\n|$)/, "");
    }
    return `<li>${html}</li>`;
  });
  return { html: `<${tag}${startAttr}>\n${rendered.join("\n")}\n</${tag}>`, next: i };
}

function htmlBlockStart(line) {
  const t = line.trimStart();
  if (!t.startsWith("<")) return null;
  if (t.startsWith("<!--")) return { rawUntilBlank: true };
  if (/^<\?/.test(t) || /^<![A-Z]/.test(t) || /^<!\[CDATA\[/.test(t)) return { rawUntilBlank: true };
  const m = t.match(/^<\/?([A-Za-z][A-Za-z0-9-]*)/);
  if (!m) return null;
  const tag = m[1].toLowerCase();
  if (["pre", "script", "style", "textarea"].includes(tag) && !t.startsWith("</")) return { closeTag: tag };
  if (BLOCK_TAGS.has(tag)) return { rawUntilBlank: true };
  // Type 7: a complete open/close tag alone on the line.
  if (/^<\/?[A-Za-z][A-Za-z0-9-]*(?:\s[^<>]*)?\/?>[ \t]*$/.test(t)) return { rawUntilBlank: true };
  return null;
}

function splitTableRow(line) {
  const cells = [];
  let cur = "";
  let inCode = 0; // backtick run length currently open, 0 = none
  const t = line.trim();
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (ch === "\\" && t[i + 1] === "|") { cur += "|"; i++; continue; }
    if (ch === "`") {
      let run = 1;
      while (t[i + run] === "`") run++;
      cur += "`".repeat(run);
      inCode = inCode === run ? 0 : inCode === 0 ? run : inCode;
      i += run - 1;
      continue;
    }
    if (ch === "|" && inCode === 0) { cells.push(cur); cur = ""; continue; }
    cur += ch;
  }
  cells.push(cur);
  // Drop the empty cells from leading/trailing pipes.
  if (cells.length && cells[0].trim() === "" && t.startsWith("|")) cells.shift();
  if (cells.length && cells[cells.length - 1].trim() === "" && t.endsWith("|") && !t.endsWith("\\|")) cells.pop();
  return cells.map((c) => c.trim());
}

function parseTable(lines, start, ctx) {
  const header = splitTableRow(lines[start]);
  const delim = splitTableRow(lines[start + 1]);
  if (delim.length !== header.length || !delim.every((c) => /^:?-+:?$/.test(c))) return null;
  const aligns = delim.map((c) => {
    const l = c.startsWith(":"), r = c.endsWith(":");
    return l && r ? "center" : r ? "right" : l ? "left" : null;
  });
  const rows = [];
  let i = start + 2;
  while (i < lines.length && !BLANK_RE.test(lines[i]) && !ATX_RE.test(lines[i]) && !FENCE_RE.test(lines[i]) && !QUOTE_RE.test(lines[i]) && !HR_RE.test(lines[i])) {
    rows.push(splitTableRow(lines[i]));
    i++;
  }
  const cell = (tag, content, align) =>
    `<${tag}${align ? ` align="${align}"` : ""}>${parseInline(content, ctx)}</${tag}>`;
  let html = `<table>\n<thead>\n<tr>\n${header.map((c, k) => cell("th", c, aligns[k])).join("\n")}\n</tr>\n</thead>`;
  if (rows.length) {
    html += `\n<tbody>\n${rows.map((r) => `<tr>\n${header.map((_, k) => cell("td", r[k] ?? "", aligns[k])).join("\n")}\n</tr>`).join("\n")}\n</tbody>`;
  }
  html += "\n</table>";
  return { html, next: i };
}

function parseBlocks(lines, ctx) {
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (BLANK_RE.test(line)) { i++; continue; }

    // Link reference definitions (consume, produce no output).
    const refMatch = line.match(REF_DEF_RE);
    if (refMatch && line.includes("]:")) {
      let consumed = 1;
      let title = refMatch[3] || null;
      if (!title && i + 1 < lines.length) {
        const tm = lines[i + 1].match(/^ {0,3}("[^"\n]*"|'[^'\n]*'|\([^)\n]*\))[ \t]*$/);
        if (tm) { title = tm[1]; consumed = 2; }
      }
      let dest = refMatch[2] || "";
      if (dest.startsWith("<")) dest = dest.slice(1, -1);
      const key = normalizeLabel(refMatch[1]);
      if (dest && !ctx.refs.has(key)) {
        ctx.refs.set(key, { href: dest, title: title ? title.slice(1, -1) : null });
      }
      i += consumed;
      continue;
    }

    // Fenced code.
    const fence = line.match(FENCE_RE);
    if (fence && !(fence[1][0] === "`" && fence[2].includes("`"))) {
      const marker = fence[1];
      const info = fence[2].trim();
      const langMatch = info.match(/^[A-Za-z0-9_+.-]+/);
      const lang = langMatch ? langMatch[0] : "";
      const body = [];
      i++;
      while (i < lines.length) {
        const close = lines[i].match(/^ {0,3}(`{3,}|~{3,})[ \t]*$/);
        if (close && close[1][0] === marker[0] && close[1].length >= marker.length) { i++; break; }
        body.push(lines[i]);
        i++;
      }
      const idx = ctx.fences.length;
      ctx.fences.push({ code: body.join("\n") + (body.length ? "\n" : ""), lang });
      blocks.push(`\u0001${idx}\u0002`);
      continue;
    }

    // ATX heading.
    const atx = line.match(ATX_RE);
    if (atx) {
      const level = ctx.headingLevel ? ctx.headingLevel(atx[1].length) : atx[1].length;
      const raw = (atx[2] || "").replace(/[ \t]+#+[ \t]*$/, "");
      blocks.push(renderHeading(level, raw, ctx));
      i++;
      continue;
    }

    // Thematic break.
    if (HR_RE.test(line)) { blocks.push("<hr>"); i++; continue; }

    // Blockquote.
    if (QUOTE_RE.test(line)) {
      const inner = [];
      while (i < lines.length) {
        const l = lines[i];
        if (QUOTE_RE.test(l)) { inner.push(l.replace(QUOTE_RE, "")); i++; continue; }
        if (!BLANK_RE.test(l)) {
          const last = inner[inner.length - 1];
          const lazyBlock = ATX_RE.test(l) || FENCE_RE.test(l) || HR_RE.test(l) || matchListMarker(l) || htmlBlockStart(l);
          if (last !== undefined && !BLANK_RE.test(last) && !lazyBlock) { inner.push(l); i++; continue; }
        }
        break;
      }
      blocks.push(`<blockquote>\n${parseBlocks(inner, ctx).join("\n")}\n</blockquote>`);
      continue;
    }

    // HTML block.
    const htmlStart = htmlBlockStart(line);
    if (htmlStart) {
      const raw = [];
      if (htmlStart.closeTag) {
        while (i < lines.length) {
          raw.push(lines[i]);
          const done = lines[i].includes(`</${htmlStart.closeTag}>`);
          i++;
          if (done) break;
        }
      } else {
        while (i < lines.length && !BLANK_RE.test(lines[i])) { raw.push(lines[i]); i++; }
      }
      blocks.push(raw.join("\n"));
      continue;
    }

    // List.
    if (matchListMarker(line) && line.length - line.replace(/^ +/, "").length <= 3) {
      const { html, next } = parseList(lines, i, ctx);
      blocks.push(html);
      i = next;
      continue;
    }

    // Indented code block.
    if (/^ {4}/.test(line)) {
      const body = [];
      while (i < lines.length && (/^ {4}/.test(lines[i]) || BLANK_RE.test(lines[i]))) {
        body.push(BLANK_RE.test(lines[i]) ? "" : lines[i].slice(4));
        i++;
      }
      while (body.length && body[body.length - 1] === "") body.pop();
      const idx = ctx.fences.length;
      ctx.fences.push({ code: body.join("\n") + "\n", lang: "" });
      blocks.push(`\u0001${idx}\u0002`);
      continue;
    }

    // Table: a single-line paragraph header followed by a delimiter row.
    if (line.includes("|") && i + 1 < lines.length) {
      const headerCells = splitTableRow(line);
      const delimCells = splitTableRow(lines[i + 1]);
      const isDelim = delimCells.length === headerCells.length && delimCells.every((c) => /^:?-+:?$/.test(c));
      if (isDelim && headerCells.length > 0) {
        const t = parseTable(lines, i, ctx);
        if (t) { blocks.push(t.html); i = t.next; continue; }
      }
    }

    // Paragraph (or setext heading).
    const para = [line];
    i++;
    let setextLevel = 0;
    while (i < lines.length) {
      const l = lines[i];
      if (BLANK_RE.test(l)) break;
      const s = l.match(SETEXT_RE);
      if (s) { setextLevel = s[1][0] === "=" ? 1 : 2; i++; break; }
      if (ATX_RE.test(l) || FENCE_RE.test(l) || QUOTE_RE.test(l) || HR_RE.test(l)) break;
      if (htmlBlockStart(l)) break;
      const lm = matchListMarker(l);
      if (lm && !(lm.ordered && lm.start !== 1) && !lm.blank) break;
      para.push(l);
      i++;
    }
    const text = para.join("\n");
    if (setextLevel) {
      blocks.push(renderHeading(ctx.headingLevel ? ctx.headingLevel(setextLevel) : setextLevel, text.replace(/\n/g, " "), ctx));
    } else {
      blocks.push(`<p>${parseInline(text, ctx)}</p>`);
    }
  }
  return blocks;
}

function renderHeading(level, rawText, ctx) {
  const plain = inlineText(rawText);
  const base = slugify(plain);
  let id = "";
  if (base) {
    const n = (ctx.headingCounts.get(base) || 0) + 1;
    ctx.headingCounts.set(base, n);
    id = ` id="${n > 1 ? `${base}-${n - 1}` : base}"`;
  }
  return `<h${level}${id}>${parseInline(rawText, ctx)}</h${level}>`;
}

// ── Entry point ─────────────────────────────────────────────────────────────

// Render Markdown to an HTML string. Async because fence highlighting loads
// languages on demand. Options:
//   resolveLink(href) / resolveImage(href): rewrite a target before render.
//   headingLevel(level): remap a heading depth (e.g. clamp h1 to h2).
//   highlight(code, language): custom fence renderer returning full
//     `<pre>…</pre>` HTML or a Promise of it; defaults to
//     @opentf/syntax-highlighter's highlightCode.
export async function markdownToHtml(src, options = {}) {
  const ctx = {
    refs: new Map(),
    headingCounts: new Map(),
    fences: [],
    resolveLink: options.resolveLink || null,
    resolveImage: options.resolveImage || null,
    headingLevel: options.headingLevel || null,
  };
  const lines = String(src).replace(/\r\n?/g, "\n").split("\n").map(expandTabs);
  // Second pass so reference definitions anywhere in the document resolve
  // links above them: parse once to collect refs + fences, then render for
  // real. Fences from the throwaway pass are discarded with their ctx.
  const pre = { ...ctx, refs: new Map(), headingCounts: new Map(), fences: [] };
  parseBlocks(lines, pre);
  ctx.refs = pre.refs;

  let html = parseBlocks(lines, ctx).join("\n");
  if (ctx.fences.length) {
    const highlight = options.highlight || defaultHighlight;
    const rendered = await Promise.all(ctx.fences.map((f) => highlight(f.code, f.lang)));
    html = html.replace(/\u0001(\d+)\u0002/g, (_, n) => rendered[Number(n)]);
  }
  return html;
}

async function defaultHighlight(code, lang) {
  const { html, language } = await highlightCode(code, { language: lang || undefined });
  const cls = language || lang ? ` class="language-${escapeAttr(language || lang)}"` : "";
  return `<pre><code${cls}>${html}</code></pre>`;
}

