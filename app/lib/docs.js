import { markdownToHtml } from "./markdown.js";

// Derive raw.githubusercontent.com URL(s) from a GitHub href.
// Blob URLs (with /blob/BRANCH/PATH) resolve to exactly one URL.
// Repo-root URLs (no blob segment) try main then master.
export function rawUrlsFor(href) {
  const blob = href.match(
    /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/(.+)$/,
  );
  if (blob)
    return [`https://raw.githubusercontent.com/${blob[1]}/${blob[2]}/${blob[3]}/${blob[4]}`];

  const repo = href.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)$/);
  if (repo) {
    const [, org, name] = repo;
    return [
      `https://raw.githubusercontent.com/${org}/${name}/main/README.md`,
      `https://raw.githubusercontent.com/${org}/${name}/master/README.md`,
    ];
  }
  return [];
}

// Fetch the raw markdown source for a document, trying each candidate URL.
// Resolves to `{ text, url }` where `url` is the raw source that was read, so
// relative links inside the document can be based on it.
export async function fetchDocSource(href, opts) {
  const urls = rawUrlsFor(href);
  if (!urls.length) throw new Error("Invalid source URL");
  let lastErr;
  for (const url of urls) {
    try {
      const res = await fetch(url, opts);
      if (res.ok) return { text: await res.text(), url };
      lastErr = new Error(`HTTP ${res.status}`);
    } catch (e) {
      if (e.name === "AbortError") throw e;
      lastErr = e;
    }
  }
  throw lastErr;
}

// Parse inline bold metadata from the header of a proposals/specs README.
// The header runs from the top of the file down to the first standalone `---`.
export function parseDoc(src) {
  const idx = src.search(/^---\s*$/m);
  const header = idx >= 0 ? src.slice(0, idx) : "";
  let body = idx >= 0 ? src.slice(idx + 3) : src;
  body = body.replace(/^\s+/, "");

  // Lines look like `**Status:** Draft` — the closing `**` follows the colon.
  const meta = {};
  for (const line of header.split("\n")) {
    const m = line.match(/^\*\*([^*]+):\*\*\s*(.+)$/);
    if (m) meta[m[1].trim().toLowerCase()] = m[2].trim();
  }
  return { meta, body };
}

// Strip a project README's masthead so the rendered body starts at real content
// instead of repeating the page's own heading. Before the first `##` section it
// drops centred header blocks that carry a title, badge, or H1, right-aligned
// foundation-credit blocks, leading H1 elements/ATX titles, and stray rules.
// Content blocks that merely sit in a centred div (demos, embeds) are kept.
export function stripReadmeHeader(md) {
  let s = String(md).replace(/^\uFEFF/, "");
  const firstSection = s.search(/^##\s/m);
  let head = firstSection >= 0 ? s.slice(0, firstSection) : s;
  const rest = firstSection >= 0 ? s.slice(firstSection) : "";
  head = head.replace(
    /<div\b[^>]*align=["'](?:center|right)["'][^>]*>[\s\S]*?<\/div>\s*/gi,
    (block) =>
      /align=["']right["']/i.test(block) || /<h1\b|^#\s|img\.shields\.io/m.test(block)
        ? ""
        : block,
  );
  s = head + rest;
  s = s.replace(/^\s*<h1\b[^>]*>[\s\S]*?<\/h1>\s*/i, "");
  s = s.replace(/^\s*#\s+[^\n]*\n(?:=+\s*\n)?/, "");
  s = s.replace(/^\s*(?:(?:-{3,}|\*{3,}|_{3,})\s*\n)+/, "");
  return s.replace(/^\s+/, "");
}

// Strip dangerous markup from rendered HTML: script elements (with their
// content), then event-handler attributes — but only inside real tags, so
// code samples showing `onclick="…"` survive as text.
function sanitize(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<\/?script\b[^>]*>/gi, "")
    .replace(/<[^>]+>/g, (tag) =>
      tag.replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s"'`=<>]+)/gi, ""),
    );
}

const EXTERNAL_SCHEME = /^[a-z][a-z0-9+.-]*:/i;
const RAW_HOST = "raw.githubusercontent.com";

function escapeAttr(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Resolve a relative href against the raw URL the source was fetched from.
// Anchor links (`#section`) resolve too, so they point at the same section on
// the GitHub blob page. Absolute URLs (http, https, mailto, data, //) pass
// through untouched.
function resolveRelative(href, baseUrl) {
  if (!href) return href;
  if (href.startsWith("//")) return href;
  if (EXTERNAL_SCHEME.test(href)) return href;
  try {
    return new URL(href, baseUrl).href;
  } catch {
    return href;
  }
}

// Convert a `raw.githubusercontent.com` URL back into a `github.com/blob` URL
// so navigation links open on GitHub instead of downloading raw content.
function toGithubBlob(url) {
  const m = url.match(
    /^https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/([^/]+)\/(.+)$/,
  );
  return m
    ? `https://github.com/${m[1]}/${m[2]}/blob/${m[3]}/${m[4]}`
    : url;
}

// Raw HTML `<img src="...">` tags bypass the markdown image renderer, so
// their relative paths never get rebased. Rebase them here — only relative
// paths, and only when the source URL is known.
function rebaseRawImgSrcs(html, baseUrl) {
  return html.replace(
    /(<img\b[^>]*?\ssrc=")([^"]+)(")/gi,
    (match, pre, src, post) =>
      src.startsWith("#") || EXTERNAL_SCHEME.test(src) || src.startsWith("//")
        ? match
        : `${pre}${escapeAttr(resolveRelative(src, baseUrl))}${post}`,
  );
}

// Render markdown → sanitized HTML (async: fence highlighting loads
// languages on demand). Relative links are rebased to absolute GitHub URLs
// when `baseUrl` (the raw source URL) is provided, and h1s are downgraded
// to h2 because the page already provides its own <h1>.
export async function renderMarkdown(src, { baseUrl } = {}) {
  let html = await markdownToHtml(src, {
    headingLevel: (level) => (level === 1 ? 2 : level),
    resolveLink: baseUrl
      ? (href) =>
          href && !href.startsWith("//") && !EXTERNAL_SCHEME.test(href)
            ? toGithubBlob(resolveRelative(href, baseUrl))
            : href
      : undefined,
    resolveImage: baseUrl
      ? (href) => (href && !href.startsWith("#") && !EXTERNAL_SCHEME.test(href) ? resolveRelative(href, baseUrl) : href)
      : undefined,
  });
  // Wrap tables so a wide one scrolls inside its own box (see .table-scroll
  // in global.css) instead of forcing the whole page sideways on a phone.
  // Our tables never nest, so a flat open/close wrap is exact.
  html = html
    .replace(/<table(\s[^>]*)?>/gi, '<div class="table-scroll"><table$1>')
    .replace(/<\/table>/gi, "</table></div>");
  if (baseUrl) html = rebaseRawImgSrcs(html, baseUrl);
  return sanitize(html);
}
