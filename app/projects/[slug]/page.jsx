import { Link, router, RawHtml } from "@opentf/afw";
import { VisuallyHidden } from "@opentf/afw-ui";
import Icon from "../../components/Icon.jsx";
import LangIcon from "../../components/LangIcon.jsx";
import NpmMark from "../../components/NpmMark.jsx";
import {
  categoryById,
  divisions,
  projectById,
  projects,
  STATUS,
} from "../../data/projects.js";
import { fetchDocSource, renderMarkdown, stripReadmeHeader } from "../../lib/docs.js";

// README bodies fetched from the upstream repos, keyed by repo URL. Navigating
// between project pages re-fetches nothing on the second visit, and the content
// stays identical for the lifetime of the tab — the repos are the source of
// truth, not a live mirror.
const README_CACHE = new Map();

// One page per project at /projects/<id>. `getStaticPaths` enumerates them so
// `esdev build` pre-renders each with its own <head>; without it a dynamic route
// produces no static HTML.
export function getStaticPaths() {
  return projects.map((p) => ({ params: { slug: p.id } }));
}

export function generateMetadata({ params }) {
  const p = projectById(params.slug);
  if (!p) return { title: "Project not found", robots: "noindex" };

  return {
    title: p.name,
    description: p.tagline,
    canonical: `/projects/${p.id}`,
    openGraph: { title: p.name, description: p.tagline },
  };
}

const META_LINK =
  "inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold border border-[var(--afw-border)] text-[var(--afw-text)] hover:border-[var(--afw-accent)] transition-colors";

export default function ProjectPage() {
  // Read through functions rather than a const: navigating between two project pages
  // re-uses this same component, so the lookup has to re-run when the param changes.
  //
  // Two lookups on purpose. The guard (`found`) wants the raw answer, including "no such
  // project". Everything inside the guarded branch reads `project()`, which pins the last
  // resolved project: on client-side navigation the param flips before this page unmounts,
  // and nested effects re-run against the in-between value — pinning re-renders the same
  // content for that frame instead of throwing on `undefined`.
  let current;
  const found = () => Boolean(projectById(router.params.slug));
  const project = () => {
    const p = projectById(router.params.slug);
    if (p) current = p;
    return current;
  };
  const category = () => categoryById[project()?.category];
  const division = () => divisions.find((d) => d.id === project()?.division);
  const internalDependencies = () =>
    (project()?.internalDependencies || []).map(projectById).filter(Boolean);
  const externalDependencies = () => project()?.externalDependencies || [];
  const screenshots = () => project()?.screenshots || [];
  const hasDependencies = () =>
    internalDependencies().length > 0 || externalDependencies().length > 0;
  const sectionLinks = () => [
    { href: "#overview", label: "Overview" },
    { href: "#description", label: "Description" },
    { href: "#project-details", label: "Details" },
    { href: "#readme", label: "Readme" },
    { href: "#screenshots", label: "Screenshots" },
    ...(hasDependencies()
      ? [{ href: "#project-dependencies", label: "Dependencies" }]
      : []),
  ];

  const links = () => [
    {
      key: "source",
      href: project().href,
      icon: "github",
      label: "Source",
      primary: true,
    },
    ...(project().site
      ? [
          {
            key: "website",
            href: project().site,
            icon: "globe",
            label: "Website",
          },
        ]
      : []),
    ...(project().npm
      ? [
          {
            key: "npm",
            href: `https://www.npmjs.com/package/${project().npm}`,
            icon: "npm",
            label: <span class="font-mono text-sm">{project().npm}</span>,
          },
        ]
      : []),
    ...(project().crates
      ? [
          {
            key: "crates",
            href: `https://crates.io/crates/${project().crates}`,
            icon: "package",
            label: <span class="font-mono text-sm">{project().crates}</span>,
          },
        ]
      : []),
  ];

  // The README is the repository's own full description — fetched from the same
  // upstream URL the Source button opens, masthead stripped so it doesn't repeat
  // the page's h1/tagline. Cached per repo for the tab's lifetime; AbortController
  // cancels in-flight fetches when navigating between project pages.
  let readmeHtml = $state("");
  let readmeLoading = $state(true);
  let readmeError = $state("");

  $effect(() => {
    const p = project();
    if (!p) {
      readmeLoading = false;
      readmeHtml = "";
      return;
    }

    const cached = README_CACHE.get(p.href);
    if (cached !== undefined) {
      readmeHtml = cached;
      readmeLoading = false;
      readmeError = "";
      return;
    }

    const controller = new AbortController();
    readmeLoading = true;
    readmeError = "";
    readmeHtml = "";

    (async () => {
      try {
        const { text, url } = await fetchDocSource(p.href, {
          signal: controller.signal,
        });
        const html = await renderMarkdown(stripReadmeHeader(text), { baseUrl: url });
        README_CACHE.set(p.href, html);
        readmeHtml = html;
      } catch (e) {
        if (e.name !== "AbortError") {
          readmeError = e?.message || "Failed to load";
        }
      } finally {
        if (!controller.signal.aborted) readmeLoading = false;
      }
    })();

    return () => controller.abort();
  });

  return (
    <div class="w-full">
      {() =>
        found() ? (
          <div>
            <aside
              class="fixed right-6 top-28 z-20 hidden w-52 2xl:block"
              aria-label="Project sections"
            >
              <nav class="rounded-2xl border border-[var(--afw-border)] bg-[var(--afw-bg-surface)] p-4 shadow-sm">
                <p class="px-3 pb-3 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--afw-text-muted)]">
                  On this page
                </p>
                <div class="space-y-1 border-l border-[var(--afw-border)]">
                  {sectionLinks().map((section) => (
                    <a
                      key={section.href}
                      href={section.href}
                      class="block border-l-2 border-transparent -ml-px px-3 py-2 text-sm font-medium text-[var(--afw-text-muted)] transition-colors hover:border-[var(--afw-accent)] hover:text-[var(--accent-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--afw-accent)]"
                    >
                      {section.label}
                    </a>
                  ))}
                </div>
              </nav>
            </aside>

            <section class="hero-glow px-6 border-b border-[var(--afw-border)]">
              <div id="overview" class="max-w-7xl mx-auto py-16 space-y-6 scroll-mt-28 2xl:mr-[17rem]">
                <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-2 text-xs text-[var(--afw-text-muted)]">
                  <Link
                    href="/projects"
                    class="font-semibold hover:text-[var(--accent-text)] transition-colors"
                  >
                    Projects
                  </Link>
                  <span aria-hidden="true">/</span>
                  <span>{division()?.name}</span>
                  <span aria-hidden="true">/</span>
                  <span>{category()?.name}</span>
                </nav>

                <div class="flex flex-wrap items-center gap-3">
                  <h1 class="text-4xl md:text-5xl font-black tracking-tight text-[var(--afw-text)]">
                    {project().name}
                  </h1>
                  <span
                    class={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${STATUS[project().status].cls}`}
                    title={STATUS[project().status].hint}
                  >
                    {STATUS[project().status].icon ? (
                      <Icon name={STATUS[project().status].icon} size={12} />
                    ) : null}
                    {STATUS[project().status].label}
                  </span>
                </div>

                <p class="text-lg text-[var(--afw-text-muted)] leading-relaxed">
                  {project().tagline}
                </p>

                <div class="flex flex-wrap gap-3">
                  {links().map((link) => (
                    <a
                      key={link.key}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      class={
                        link.primary
                          ? "inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold bg-[var(--btn-bg)] text-[var(--btn-fg)] hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--afw-accent)]"
                          : `${META_LINK} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--afw-accent)]`
                      }
                    >
                      {link.icon === "npm" ? (
                        <NpmMark size={16} />
                      ) : (
                        <Icon name={link.icon} size={16} />
                      )}
                      {link.label}
                      <VisuallyHidden>(opens in new tab)</VisuallyHidden>
                    </a>
                  ))}
                </div>
              </div>
            </section>

            <section class="px-6 py-14">
              <div class="max-w-7xl mx-auto space-y-10 2xl:mr-[17rem]">
                <p id="description" class="scroll-mt-28 text-[var(--afw-text)]/85 leading-relaxed text-lg">
                  {project().detail}
                </p>

                <dl id="project-details" class="scroll-mt-28 grid gap-px sm:grid-cols-2 lg:grid-cols-4 rounded-2xl overflow-hidden border border-[var(--afw-border)] bg-[var(--afw-border)]">
                  <div class="bg-[var(--afw-bg-surface)] p-5">
                    <dt class="text-[10px] font-bold uppercase tracking-wider text-[var(--afw-text-muted)]">
                      Status
                    </dt>
                    <dd class="mt-1 font-semibold text-[var(--afw-text)] inline-flex items-center gap-1.5">
                      {STATUS[project().status].icon ? (
                        <Icon name={STATUS[project().status].icon} size={16} />
                      ) : null}
                      {STATUS[project().status].label}
                    </dd>
                  </div>
                  <div class="bg-[var(--afw-bg-surface)] p-5">
                    <dt class="text-[10px] font-bold uppercase tracking-wider text-[var(--afw-text-muted)]">
                      Category
                    </dt>
                    <dd class="mt-1 font-semibold text-[var(--afw-text)]">
                      {category()?.name}
                    </dd>
                  </div>
                  <div class="bg-[var(--afw-bg-surface)] p-5">
                    <dt class="text-[10px] font-bold uppercase tracking-wider text-[var(--afw-text-muted)]">
                      Language
                    </dt>
                    <dd class="mt-1 font-semibold text-[var(--afw-text)] inline-flex items-center gap-2">
                      <LangIcon lang={project().lang} size={16} />
                      {project().lang || "—"}
                    </dd>
                  </div>
                  <div class="bg-[var(--afw-bg-surface)] p-5">
                    <dt class="text-[10px] font-bold uppercase tracking-wider text-[var(--afw-text-muted)]">
                      Licence
                    </dt>
                    <dd class="mt-1 font-semibold text-[var(--afw-text)]">
                      {project().license || "—"}
                    </dd>
                  </div>
                </dl>

                <section
                  id="readme"
                  class="scroll-mt-28 space-y-5"
                  aria-labelledby="readme-heading"
                >
                  <div class="space-y-1.5">
                    <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
                      From the repository
                    </p>
                    <h2
                      id="readme-heading"
                      class="text-2xl font-bold tracking-tight text-[var(--afw-text)]"
                    >
                      README
                    </h2>
                  </div>

                  {() =>
                    readmeLoading ? (
                      <div
                        class="animate-pulse space-y-4 py-6"
                        role="status"
                        aria-live="polite"
                      >
                        <div class="h-4 rounded bg-[var(--afw-border)] w-3/4"></div>
                        <div class="h-4 rounded bg-[var(--afw-border)] w-full"></div>
                        <div class="h-4 rounded bg-[var(--afw-border)] w-5/6"></div>
                        <div class="h-4 rounded bg-[var(--afw-border)] w-2/3"></div>
                      </div>
                    ) : readmeError ? (
                      <div
                        role="alert"
                        class="p-10 rounded-2xl border border-dashed border-red-300 dark:border-red-500/30 text-center space-y-3"
                      >
                        <p class="font-bold text-red-600 dark:text-red-400">
                          Failed to load the README
                        </p>
                        <p class="text-sm text-[var(--afw-text-muted)]">
                          {readmeError}
                        </p>
                        <p class="text-sm text-[var(--afw-text-muted)]">
                          You can{" "}
                          <a
                            href={project().href}
                            target="_blank"
                            rel="noreferrer noopener"
                            class="text-[var(--accent-text)] hover:underline"
                          >
                            read it on GitHub
                          </a>{" "}
                          instead.
                        </p>
                      </div>
                    ) : (
                      <article class="afwd-prose">
                        <RawHtml html={readmeHtml} />
                      </article>
                    )
                  }
                </section>

                <section id="screenshots" class="scroll-mt-28 space-y-5" aria-labelledby="screenshots-heading">
                  <div class="space-y-1.5">
                    <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
                      Product preview
                    </p>
                    <h2 id="screenshots-heading" class="text-2xl font-bold tracking-tight text-[var(--afw-text)]">
                      Screenshots
                    </h2>
                  </div>

                  {screenshots().length > 0 ? (
                    <div class="grid gap-5 md:grid-cols-2">
                      {screenshots().map((screenshot) => (
                        <figure key={screenshot.src} class="overflow-hidden rounded-2xl border border-[var(--afw-border)] bg-[var(--afw-bg-surface)]">
                          <img
                            src={screenshot.src}
                            alt={screenshot.alt || `${project().name} screenshot`}
                            loading="lazy"
                            decoding="async"
                            class="aspect-video w-full object-cover"
                          />
                          {screenshot.caption ? (
                            <figcaption class="px-5 py-4 text-sm text-[var(--afw-text-muted)]">
                              {screenshot.caption}
                            </figcaption>
                          ) : null}
                        </figure>
                      ))}
                    </div>
                  ) : (
                    <div class="rounded-2xl border border-dashed border-[var(--afw-border)] px-6 py-10 text-sm text-[var(--afw-text-muted)]">
                      Screenshots will be published here as they become available.
                    </div>
                  )}
                </section>

              </div>
            </section>

            {hasDependencies() ? (
              <section
                id="project-dependencies"
                class="border-t border-[var(--afw-border)] bg-[var(--afw-bg-surface)] px-6 py-14 scroll-mt-28"
              >
                <div class="max-w-7xl mx-auto space-y-6 2xl:mr-[17rem]">
                  <div class="space-y-1.5">
                    <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
                      Foundation projects
                    </p>
                    <h2 class="text-2xl font-bold tracking-tight text-[var(--afw-text)]">
                      Dependencies
                    </h2>
                    <p class="text-sm text-[var(--afw-text-muted)]">
                      This project is built with these Open Tech Foundation projects.
                    </p>
                  </div>

                  {internalDependencies().length > 0 ? (
                    <div class="space-y-4">
                      <h3 class="text-sm font-bold text-[var(--afw-text)]">
                        Internal dependencies
                      </h3>
                      <div class="grid gap-4 sm:grid-cols-2">
                        {internalDependencies().map((dependency) => (
                          <Link
                            key={dependency.id}
                            href={`/projects/${dependency.id}`}
                            class="group flex flex-col gap-3 rounded-2xl border border-[var(--afw-border)] bg-[var(--afw-bg-surface)] p-5 transition-colors hover:border-[var(--afw-accent)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--afw-accent)]"
                          >
                            <div class="flex items-start justify-between gap-3">
                              <h4 class="font-bold text-[var(--afw-text)] group-hover:text-[var(--accent-text)] transition-colors">
                                {dependency.name}
                              </h4>
                              <span class="shrink-0 text-[10px] font-bold uppercase tracking-wider text-[var(--afw-text-muted)]">
                                {dependency.lang}
                              </span>
                            </div>
                            <p class="text-sm leading-relaxed text-[var(--afw-text-muted)]">
                              {dependency.tagline}
                            </p>
                            <span class="mt-auto inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-text)]">
                              View project
                              <Icon name="arrow" size={14} weight={2.2} />
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {externalDependencies().length > 0 ? (
                    <div class="space-y-4">
                      <h3 class="text-sm font-bold text-[var(--afw-text)]">
                        External dependencies
                      </h3>
                      <div class="grid gap-4 sm:grid-cols-2">
                        {externalDependencies().map((dependency) => (
                          <a
                            key={dependency.href}
                            href={dependency.href}
                            target="_blank"
                            rel="noreferrer noopener"
                            class="group flex flex-col gap-3 rounded-2xl border border-[var(--afw-border)] bg-[var(--afw-bg-surface)] p-5 transition-colors hover:border-[var(--afw-accent)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--afw-accent)]"
                          >
                            <h4 class="font-bold text-[var(--afw-text)] group-hover:text-[var(--accent-text)] transition-colors">
                              {dependency.name}
                            </h4>
                            {dependency.description ? (
                              <p class="text-sm leading-relaxed text-[var(--afw-text-muted)]">
                                {dependency.description}
                              </p>
                            ) : null}
                            <span class="mt-auto inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-text)]">
                              Visit dependency
                              <Icon name="arrow" size={14} weight={2.2} />
                            </span>
                          </a>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              </section>
            ) : null}
          </div>
        ) : (
          <section class="px-6 py-32 text-center space-y-5">
            <h1 class="text-2xl font-bold text-[var(--afw-text)]">
              Project not found
            </h1>
            <Link
              href="/projects"
              class="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-text)] hover:underline"
            >
              All projects
            </Link>
          </section>
        )
      }
    </div>
  );
}
