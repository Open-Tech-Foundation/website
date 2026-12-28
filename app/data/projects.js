// Curated project index, hand-maintained on purpose: the GitHub API would give us star
// counts and one-line blurbs, but not the framing — which projects are ready to use,
// what each one is *for*, and how they group. Star counts are deliberately absent.
//
// ── Adding or promoting a project ──────────────────────────────────────────────
//   featured: true   → shows on the home page, inside its division's tab
//   banner: "/img/banners/<name>.svg"
//                    → optional artwork on the home-page card. Omit it and the card
//                      draws a generated monogram panel instead, so a project never
//                      looks unfinished for want of an image.
//   division:        → "software" | "hardware" (which home/index tab it lives under)
//   category:        → must match a `categories` id belonging to that same division
//   license:         → SPDX id as published on the repository — verify it there rather
//                      than assuming; the projects are not on a single licence
//   status:          → "draft"             specified on paper, not yet implemented
//                      "under-development" actively being built, nothing released yet
//                      "experimental"      exploratory work; direction can change at any time
//                      "alpha"             early; the API can still change without notice
//                      "beta"              published and usable, API still settling
//                      "stable"            API committed, safe to depend on
//   internalDependencies: → optional Foundation project ids this project directly uses;
//                           omit tooling-only relationships
//   externalDependencies: → optional { name, href, description? } third-party packages
//                           or services this project directly uses
//   screenshots:      → optional { src, alt, caption? } project-page screenshots;
//                      distinct from `banner`, which is card artwork only

const GH = "https://github.com/Open-Tech-Foundation";

// Top-level split shown as tabs on the home page and the project index. Software leads
// because it is where nearly all the work currently is; hardware is a newer strand that
// so far exists as proposals rather than repositories.
export const divisions = [
  {
    id: "software",
    name: "Software",
    icon: "code",
    blurb:
      "Runtimes, frameworks, libraries, and tools — open source, developed in public.",
  },
  {
    id: "hardware",
    name: "Hardware",
    icon: "chip",
    blurb:
      "Open standards for the physical devices we all use, starting with the ones nobody has revisited in decades.",
  },
];

export const categories = [
  {
    id: "artificial-intelligence",
    division: "software",
    name: "Artificial Intelligence",
    blurb:
      "Open tools and research for transparent, understandable machine intelligence.",
  },
  {
    id: "data",
    division: "software",
    name: "Data",
    blurb: "Storage, query, and compression engines.",
  },
  {
    id: "documents",
    division: "software",
    name: "Documents",
    blurb: "Reading, editing, and typesetting documents — PDFs and the fonts inside them.",
  },
  {
    id: "developer-tools",
    division: "software",
    name: "Developer Tools",
    blurb: "Command-line tools for building, releasing, and maintaining code.",
  },
  {
    id: "media",
    division: "software",
    name: "Media",
    blurb: "Image and media processing.",
  },
  {
    id: "web",
    division: "software",
    name: "Web",
    blurb: "The browser and what runs inside it — software people use directly.",
  },
  {
    id: "web-development",
    division: "software",
    name: "Web Development",
    blurb: "Frameworks, runtimes, and libraries for building on the web.",
  },
];

export const projects = [
  // ── Web ─────────────────────────────────────────────────────────────────────
  {
    id: "web-browser",
    name: "Web Browser",
    division: "software",
    category: "web",
    status: "under-development",
    lang: "Rust",
    license: "AGPL-3.0",
    featured: true,
    banner: "/img/banners/web-browser.svg",
    tagline: "A fast, privacy-focused browser powered by our own rendering engine.",
    detail:
      "A browser built around an in-house rendering engine, designed from first principles — privacy protection and resource frugality are starting requirements, not extensions bolted on later. No Chromium base, no inherited code the foundation does not control.",
    href: `${GH}/Web-Browser`,
    site: "https://browser.opentechf.org",
    internalDependencies: ["2d-engine", "edb"],
  },
  {
    id: "es-runtime",
    name: "ES Runtime",
    division: "software",
    category: "web-development",
    status: "alpha",
    lang: "Rust",
    license: "Apache-2.0",
    featured: true,
    banner: "/img/banners/es-runtime.svg",
    tagline: "A secure, standards-based JavaScript runtime for the server — V8-based, WinterTC-compliant, deny-by-default.",
    detail:
      "A server-side JavaScript runtime whose I/O layer is supplied by the embedder rather than baked in, so the same code can run against different host capabilities.",
    href: `${GH}/ES-Runtime`,
    site: "https://esrun.opentechf.org",
  },
  {
    id: "workeros",
    name: "WorkerOS",
    division: "software",
    category: "web",
    status: "under-development",
    lang: "JavaScript",
    license: "Apache-2.0",
    featured: false,
    banner: "/img/banners/workeros-v2.svg",
    tagline: "A real kernel that boots in a Web Worker — where JS and WASM are the native executable format.",
    detail:
      "Processes, scheduling, and isolation in the browser — treating JavaScript and WebAssembly modules the way an operating system treats binaries.",
    href: `${GH}/WorkerOS`,
    internalDependencies: ["afw"],
  },
  {
    id: "office-docs-viewer",
    name: "Office Docs Viewer",
    division: "software",
    category: "web",
    status: "under-development",
    lang: "Rust",
    license: "AGPL-3.0",
    featured: false,
    banner: "/img/banners/office-docs-viewer.svg",
    tagline: "A high-fidelity office document viewer — text documents, spreadsheets, and presentations.",
    detail:
      "Renders office formats faithfully without a proprietary runtime, so archived documents stay readable independently of the software that produced them.",
    href: `${GH}/office-docs-viewer`,
  },

  // ── Web Development ─────────────────────────────────────────────────────────
  {
    id: "afw",
    name: "AFW",
    division: "software",
    category: "web-development",
    status: "alpha",
    lang: "Rust",
    license: "MIT",
    featured: true,
    banner: "/img/banners/afw.svg",
    tagline: "App Framework for the Web: JSX compiled to native DOM, no virtual DOM.",
    detail:
      "A Rust compiler reads your JSX once and emits the exact DOM operations it needs. Every component is a standard Custom Element, and every expression is one binding to one signal, so a state change touches only the nodes that read it. File-based routing, SSR, static generation, and MDX included. This site is built with it.",
    href: `${GH}/AFW`,
    site: "https://afw.opentechf.org",
    npm: "@opentf/afw",
    internalDependencies: ["js-std"],
  },
  {
    id: "typeset",
    name: "Typeset",
    division: "software",
    category: "documents",
    status: "alpha",
    lang: "Rust",
    license: "Apache-2.0",
    featured: true,
    banner: "/img/banners/typeset.svg",
    tagline: "Lay out JSX with Tailwind classes into PDFs, SVGs and images: pure Rust, built for untrusted input.",
    detail:
      "You describe a page as a tree of elements with the Tailwind classes you would write for a browser — as JSON, or built in Rust — and Typeset lays it out the way the browser would, breaks it into pages, and draws it: a paginated PDF, or a single-page SVG or image. Block, inline, flex, grid and table layout with real pagination, no browser and no unsafe code; an unsupported class is an error that names the node, and input limits and fuzzing keep hostile input safe.",
    href: `${GH}/Typeset`,
    crates: "otf-typeset",
    internalDependencies: ["treeframe", "fonts", "pdf", "pixels", "2d-engine"],
  },
  {
    id: "js-std",
    name: "JS Standard Library",
    division: "software",
    category: "web-development",
    status: "beta",
    lang: "TypeScript",
    license: "MIT",
    featured: true,
    banner: "/img/banners/js-std.svg",
    tagline: "The modern JavaScript standard library.",
    detail:
      "A lightweight, high-accuracy, runtime-agnostic collection of the utilities JavaScript never shipped with — strings, arrays, objects, dates, types, and async helpers.",
    href: `${GH}/js-std`,
    site: "https://js-std.opentechf.org/",
    npm: "@opentf/std",
  },
  {
    id: "obj-diff",
    name: "obj-diff",
    division: "software",
    category: "web-development",
    status: "beta",
    lang: "TypeScript",
    license: "MIT",
    featured: false,
    banner: "/img/banners/obj-diff.svg",
    tagline: "Fast, accurate, and modern JavaScript object diffing and patching.",
    detail:
      "Computes a minimal diff between two object graphs and applies it back as a patch — handling circular references, Maps, Sets, and typed arrays correctly.",
    href: `${GH}/obj-diff`,
    site: "https://obj-diff.opentechf.org/",
    npm: "@opentf/obj-diff",
    internalDependencies: ["js-std"],
  },
  {
    id: "syntax-highlighter",
    name: "Syntax Highlighter",
    division: "software",
    category: "web-development",
    status: "alpha",
    lang: "TypeScript",
    license: "MIT",
    featured: false,
    banner: "/img/banners/syntax-highlighter.svg",
    tagline: "Fast, renderer-agnostic syntax highlighting with semantic tokenization — CSS Custom Highlights, SSR, JSON, and ANSI.",
    detail:
      "One semantic tokenizer powers CSS Custom Highlights in the browser, escaped HTML for SSR, JSON token streams, and ANSI terminal output. It keeps rendering separate from tokenization, with extensible languages, shared themes, and precise UTF-16 ranges.",
    href: `${GH}/Syntax-Highlighter`,
    site: "https://syntax-highlighter.opentechf.org",
    npm: "@opentf/syntax-highlighter",
    internalDependencies: ["js-std"],
  },

  // ── Developer Tools ─────────────────────────────────────────────────────────
  {
    id: "tsr",
    name: "tsr",
    division: "software",
    category: "developer-tools",
    status: "alpha",
    lang: "Rust",
    license: "MIT",
    featured: true,
    banner: "/img/banners/tsr.svg",
    tagline: "A lightweight, polyglot, repo-aware task runner.",
    detail:
      "One task runner across languages and package managers — it reads what the repository already declares instead of asking you to restate it.",
    href: `${GH}/tsr`,
    site: "https://tsr.opentechf.org",
  },
  {
    id: "release",
    name: "release",
    division: "software",
    category: "developer-tools",
    status: "alpha",
    lang: "Rust",
    license: "MIT",
    featured: true,
    banner: "/img/banners/release.svg",
    tagline: "A manual-bump, changelog-aware release CLI — single projects and monorepos, including polyglot setups.",
    detail:
      "Versioning stays an explicit decision, not a side effect of commit-message parsing. Generates changelogs and coordinates releases across a workspace.",
    href: `${GH}/release`,
    site: "https://release.opentechf.org",
  },
  {
    id: "win-runner",
    name: "Win-Runner",
    division: "software",
    category: "developer-tools",
    status: "alpha",
    lang: "Rust",
    license: "Apache-2.0",
    featured: false,
    banner: "/img/banners/win-runner.svg",
    tagline: "Run Windows command-line programs outside Windows.",
    detail:
      "Runs Windows x86-64 CLI programs on Linux through native Windows API shims — no Wine or VM — with a disposable in-memory C: drive, snapshots, a scriptable shell, and a WebSocket control API built for CI pipelines and coding agents.",
    href: `${GH}/Win-Runner`,
  },

  // ── Data ────────────────────────────────────────────────────────────────────
  {
    id: "edb",
    name: "edb",
    division: "software",
    category: "data",
    status: "under-development",
    lang: "Rust",
    license: "Apache-2.0",
    featured: false,
    banner: "/img/banners/edb.svg",
    tagline: "An embedded, single-file relational database written in Rust, with a structured (non-SQL) binary query interface.",
    detail:
      "Relational storage in one file, queried through a structured (non-SQL) interface rather than string parsing — removing a whole class of injection and parsing overhead.",
    href: `${GH}/edb`,
  },
  {
    id: "sqldb",
    name: "SQLDB",
    division: "software",
    category: "data",
    status: "under-development",
    lang: "Rust",
    license: "Apache-2.0",
    featured: false,
    banner: "/img/banners/sqldb.svg",
    tagline: "Embedded SQL database for Rust, compatible with SQLite files: pure Rust, no unsafe, built for untrusted input.",
    detail:
      "Runs inside your Rust program and keeps everything in one ordinary SQLite file, so existing SQLite tools can open, inspect and back it up. The engine cannot open files or load libraries itself — the host program hands it only the files it may use — unsafe code is forbidden in every crate, and hostile SQL or a damaged file is an error, never a crash. Tables, queries, transactions, foreign keys, triggers and ALTER TABLE work today (window functions do not yet), checked against SQLite itself with random queries, damaged files and simulated power cuts; nothing is published yet.",
    href: `${GH}/SQLDB`,
  },
  {
    id: "compress",
    name: "Compress",
    division: "software",
    category: "data",
    status: "alpha",
    lang: "Rust",
    license: "Apache-2.0",
    featured: false,
    banner: "/img/banners/compress.svg",
    tagline: "Compression for Rust: deflate, gzip, LZW, Brotli, Zstandard, Snappy, LZ4 and more, built for untrusted input.",
    detail:
      "One crate and one API for every common lossless format. Every decoder takes an output limit, so a decompression bomb is an error rather than an out-of-memory, and malformed input is an error, never a panic. No unsafe code, no_std, no I/O, and each format is cross-checked against its C reference.",
    href: `${GH}/Compress`,
    crates: "otf-compress",
  },

  // ── Media ───────────────────────────────────────────────────────────────────
  {
    id: "pixels",
    name: "Pixels",
    division: "software",
    category: "media",
    status: "alpha",
    lang: "Rust",
    license: "Apache-2.0",
    featured: false,
    banner: "/img/banners/pixels.svg",
    tagline: "Streaming image processing for Rust: lazy, tiled, and demand-driven.",
    detail:
      "Processes images as a pull-based stream, so only the pixels actually needed are decoded and transformed — bounded memory regardless of source size.",
    href: `${GH}/Pixels`,
    crates: "otf-pixels",
  },
  {
    id: "2d-engine",
    name: "2D Engine",
    division: "software",
    category: "media",
    status: "under-development",
    lang: "Rust",
    license: "Apache-2.0",
    featured: false,
    banner: "/img/banners/2d-engine.svg",
    tagline: "A 2D vector graphics engine with immutable scenes, rendering to raster or vector targets.",
    detail:
      "Scenes are immutable values that render to raster or vector targets — build once, draw many times, and never mutate a scene graph that is already on screen.",
    href: `${GH}/2D-Engine`,
  },
  {
    id: "treeframe",
    name: "TreeFrame",
    division: "software",
    category: "media",
    status: "under-development",
    lang: "Rust",
    license: "Apache-2.0",
    featured: false,
    banner: "/img/banners/treeframe.svg",
    tagline: "Lay out a tree of elements with a CSS subset and optional Tailwind classes, and paint it into a 2D scene for screen, image, SVG or PDF.",
    detail:
      "You describe what to draw as a tree of HTML tags — built in Rust or arriving as JSON from a JSX runtime — styled with CSS properties or optional Tailwind classes. TreeFrame lays it out the way a browser would and paints it into a 2D-Engine scene for screen, image or SVG, with hit-testing and an accessibility tree from the same walk; Typeset turns the same tree into PDF pages. Pure Rust with no unsafe code, bounded and fuzzed inputs, and unsupported styling is an error that names the node. Being set up now: the code is moving here from Typeset, where it already runs, and the API can still change before 0.1.0.",
    href: `${GH}/TreeFrame`,
    internalDependencies: ["fonts", "2d-engine", "pixels"],
  },

  // ── Documents ───────────────────────────────────────────────────────────────
  {
    id: "pdf",
    name: "PDF",
    division: "software",
    category: "documents",
    status: "alpha",
    lang: "Rust",
    license: "Apache-2.0",
    featured: false,
    banner: "/img/banners/pdf.svg",
    tagline: "Read, edit, encrypt, sanitize and extract text from PDFs: pure Rust, built for untrusted input.",
    detail:
      "Opens PDFs lazily, repairs damaged files and reports every repair, and keeps edits in a copy-on-write overlay so a save can rewrite the file cleanly or append only the changes. Merge, split, encrypt with AES-256, strip active content, and extract positioned text across Latin, CJK, and Indic scripts. Checked against 3,842 real-world files, qpdf, and poppler.",
    href: `${GH}/PDF`,
    crates: "otf-pdf",
    internalDependencies: ["pixels"],
  },
  {
    id: "fonts",
    name: "Fonts",
    division: "software",
    category: "documents",
    status: "alpha",
    lang: "Rust",
    license: "Apache-2.0",
    featured: false,
    banner: "/img/banners/fonts.svg",
    tagline: "Load, shape, lay out and subset fonts: pure Rust, built for untrusted input.",
    detail:
      "Takes font bytes and returns plain values: names, metrics, glyph outlines, shaped runs, laid-out paragraphs, subsets, and decoded WOFF/WOFF2. Shaping matches HarfBuzz, paragraphs wrap with bidi reordering, and subsets carry what a PDF needs to embed them. Built to be the one font stack for the Foundation's PDF, 2D Engine, Pixels, and ES Runtime.",
    href: `${GH}/Fonts`,
    crates: "otf-fonts",
    internalDependencies: ["compress"],
  },

  // ── New Projects ───────────────────────────────────────────────────────────
  {
    id: "aci",
    name: "ACI",
    division: "software",
    category: "artificial-intelligence",
    status: "experimental",
    lang: "JavaScript",
    license: "MIT",
    featured: true,
    banner: "/img/banners/aci.svg",
    tagline: "A deterministic brain that perceives signals, reasons over explicit knowledge, and replies.",
    detail:
      "ACI perceives signals, reasons over a defined knowledge model, and replies with a deterministic result. It is an experimental research preview whose engine, data shapes, and public API are still changing.",
    href: `${GH}/ACI`,
    internalDependencies: ["js-std"],
  },
  {
    id: "micro-ui",
    name: "Micro-UI",
    division: "software",
    category: "web-development",
    status: "beta",
    lang: "JavaScript",
    license: "MIT",
    featured: true,
    banner: "/img/banners/micro-ui.svg",
    tagline: "A small functional JavaScript UI library for AI-generated micro-apps.",
    detail:
      "A dependency-free JavaScript runtime for lightweight interactive micro-apps, with simple state management, batched updates, stable lists, and a minimal API that AI agents can generate without a toolchain.",
    href: `${GH}/Micro-UI`,
    site: "https://micro-ui.opentechf.org/",
    npm: "@opentf/micro-ui",
  },
];

export const STATUS = {
  draft: {
    label: "Draft",
    hint: "Specified on paper, not yet implemented",
    cls: "bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/25",
  },
  "under-development": {
    label: "Under Development",
    hint: "Actively being built, nothing released yet",
    cls: "bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/25",
    icon: "wrench",
  },
  experimental: {
    label: "Experimental",
    hint: "Exploratory work; direction and interfaces can change at any time",
    cls: "bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/25",
    icon: "flask",
  },
  alpha: {
    label: "Alpha",
    hint: "Early — the API can still change without notice",
    cls: "bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/25",
  },
  beta: {
    label: "Beta",
    hint: "Published and usable, API still settling",
    cls: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25",
  },
  stable: {
    label: "Stable",
    hint: "API committed, safe to depend on",
    cls: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  },
};

// The scale in progression order — the index legend renders straight from this, so the
// badge styling and its explanation can never drift apart.
export const STATUS_ORDER = [
  "draft",
  "under-development",
  "experimental",
  "alpha",
  "beta",
  "stable",
];

// Category lookup by id — the cards use it to show a category tag where there is no
// category heading above them (the home page grid).
export const categoryById = Object.fromEntries(categories.map((c) => [c.id, c]));

export const projectById = (id) => projects.find((p) => p.id === id);

export const projectsIn = (division) =>
  projects.filter((p) => p.division === division);

export const featuredIn = (division) =>
  projects.filter((p) => p.division === division && p.featured);

export const categoriesIn = (division) =>
  categories
    .filter((c) => c.division === division)
    .map((c) => ({ ...c, items: projects.filter((p) => p.category === c.id) }));

// ── Proposals ─────────────────────────────────────────────────────────────────
// Mirrored by hand from the Open-Tech-Foundation/Proposals repository (it has no API
// surface beyond its file tree) so the site can show a count per division and a
// readable index without a build-time fetch. Add a proposal here with the same id and
// status it has upstream.
//
// Statuses are the Proposals repository's own scale, shared with specifications below:
// Draft · Review · Accepted · Rejected · Superseded.

export const PROPOSALS_REPO = "https://github.com/Open-Tech-Foundation/Proposals";

export const DOC_STATUS = {
  Draft: {
    label: "Draft",
    hint: "Initial proposal open for discussion",
    cls: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25",
  },
  Review: {
    label: "Review",
    hint: "Under active feedback and revision",
    cls: "bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/25",
  },
  Accepted: {
    label: "Accepted",
    hint: "Considered stable by maintainers",
    cls: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  },
  Rejected: {
    label: "Rejected",
    hint: "Not currently recommended",
    cls: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25",
  },
  Superseded: {
    label: "Superseded",
    hint: "Replaced by a newer proposal",
    cls: "bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/25",
  },
};

export const DOC_STATUS_ORDER = ["Draft", "Review", "Accepted", "Rejected", "Superseded"];

export const proposals = [
  {
    id: "0001",
    division: "hardware",
    title: "Modernizing the Standard PC Keyboard Utility Cluster",
    status: "Draft",
    summary:
      "Repurposes two keys almost nobody uses — Scroll Lock and Pause/Break — as dedicated microphone-mute and media play/pause controls. No keys are added or removed, and the physical layout is unchanged; the proposal specifies conformance requirements so the behaviour is identical across vendors.",
    href: `${PROPOSALS_REPO}/blob/main/proposals/Hardware/0001-Modern-Media-and-Communication-Controls-for-Standard-PC-Keyboards/README.md`,
  },
  {
    id: "0002",
    division: "software",
    title: "Fair Domain Name Registration and Transfer Policy",
    status: "Draft",
    summary:
      "Defines the Domain Registration Abuse Lifecycle and proposes structural safeguards — acquisition limits, domain-only resale price caps, minimum holding periods, and public re-release of expired domains — to reduce large-scale speculative domain warehousing while preserving legitimate registration and transfer.",
    href: `${PROPOSALS_REPO}/blob/main/proposals/Software/0002-Fair-Domain-Name-Registration-and-Transfer-Policy/README.md`,
  },
];

export const proposalsIn = (division) =>
  proposals.filter((p) => p.division === division);

export const proposalCount = (division) => proposalsIn(division).length;

// ── Open specifications ───────────────────────────────────────────────────────
// Formats and standards the foundation specifies in public. Listed per division and
// surfaced beside proposals on the home page and the project index. A specification is
// a document with its own repository, not a project entry — it graduates into
// `projects` if and when it grows an implementation worth listing on its own.

export const specifications = [
  {
    id: "stf",
    division: "software",
    title: "STF — Structured Text Format",
    status: "Draft",
    summary:
      "A human-readable, structured data format for configuration: unambiguous to parse, forgiving to edit, and readable in a diff. Designed to be written and reviewed by people rather than generated and regretted.",
    license: "CC0-1.0",
    href: "https://github.com/Open-Tech-Foundation/STF",
    site: "https://stf.opentechf.org/",
  },
  {
    id: "uidf",
    division: "software",
    title: "UIDF — User Interface Description Format",
    status: "Draft",
    summary:
      "An open format for describing user interfaces — structure, appearance, behavior, motion and accessibility — as plain data that different tools, people and AI agents can all write, read and pass on. A UIDF file records a design but never runs anything: how to draw, preview or turn it into code belongs to the tools that consume it.",
    href: "https://github.com/Open-Tech-Foundation/UIDF/blob/main/docs/SPEC.md",
  },
];

export const specificationsIn = (division) =>
  specifications.filter((s) => s.division === division);

export const specificationCount = (division) => specificationsIn(division).length;

// ── Document kinds ────────────────────────────────────────────────────────────
// Proposals and specifications are the same thing structurally — a numbered document
// with a status, summarised and linked. This table holds everything that differs
// between them, so both get identical cards, routes, and index pages from one
// implementation.

export const DOC_KINDS = {
  proposals: {
    id: "proposals",
    label: "Proposals",
    heading: "proposals",
    plural: "proposals",
    itemLabel: "Proposal",
    icon: "doc",
    route: "/proposals",
    repo: PROPOSALS_REPO,
    noun: "open proposal",
    nounPlural: "open proposals",
    cta: "Read the proposals",
    emptyCta: "Read how to propose",
    readCta: "Read the proposal",
    submitCta: "Submit a proposal",
    blurb:
      "Practical, implementation-oriented proposals written in standards-style language — compatible with existing systems where possible, and open to discussion, revision, and community feedback.",
    emptyBody:
      "This is where proposals for this division will appear. If you have one, the repository takes submissions — a numbered folder and a clear README is the whole process.",
    items: proposalsIn,
  },
  specifications: {
    id: "specifications",
    label: "Open Specification",
    heading: "specifications",
    plural: "specifications",
    itemLabel: "Specification",
    icon: "spec",
    route: "/specifications",
    repo: "https://github.com/Open-Tech-Foundation",
    noun: "open specification",
    nounPlural: "open specifications",
    cta: "Read the specifications",
    emptyCta: "How specifications work",
    readCta: "Read the specification",
    submitCta: "Propose a specification",
    blurb:
      "Formats and standards specified in public, for anyone to implement. Each one is versioned in its own repository and open to revision through the same public review as everything else we publish.",
    emptyBody:
      "This is where specifications for this division will appear. Specifications start life as proposals — once one is accepted and stable enough to implement against, it graduates here.",
    items: specificationsIn,
  },
};

// Count for a kind within a division — what the lead cards display.
export const docCount = (kindId, division) =>
  DOC_KINDS[kindId].items(division).length;
