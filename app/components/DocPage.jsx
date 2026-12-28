import { Link, router, RawHtml } from "@opentf/afw";
import { Alert, Badge, Skeleton, VisuallyHidden } from "@opentf/afw-ui";
import Icon from "./Icon.jsx";
import {
  DOC_KINDS,
  DOC_STATUS,
  proposalsIn,
  specificationsIn,
} from "../data/projects.js";
import { fetchDocSource, parseDoc, renderMarkdown } from "../lib/docs.js";

// The detail page for a single proposal or specification. The route is dynamic
// (`/proposals/[division]/[id]`), but `getStaticPaths` on each page enumerates the
// documents, so the shell — breadcrumb, title, status and summary from the manifest —
// is pre-rendered with its own metadata. The markdown body is fetched from the
// upstream repository on mount.
export default function DocPage() {
  const kindId = () =>
    router.pathname.startsWith("/proposals") ? "proposals" : "specifications";
  const kind = () => DOC_KINDS[kindId()];
  const doc = () => {
    const { division, id } = router.params;
    const list = kindId() === "proposals" ? proposalsIn(division) : specificationsIn(division);
    return list.find((p) => p.id === id) || null;
  };

  let bodyHtml = $state("");
  let loading = $state(true);
  let error = $state("");
  let hashScrolled = $state("");

  $effect(() => {
    const d = doc();
    if (!d) {
      loading = false;
      bodyHtml = "";
      return;
    }

    const controller = new AbortController();
    loading = true;
    error = "";
    bodyHtml = "";

    (async () => {
      try {
        const { text, url } = await fetchDocSource(d.href, { signal: controller.signal });
        const { body } = parseDoc(text);
        bodyHtml = await renderMarkdown(body, { baseUrl: url });
        const key = location.pathname + location.hash;
        if (location.hash && hashScrolled !== key) {
          requestAnimationFrame(() => {
            document.getElementById(location.hash.slice(1))?.scrollIntoView();
            hashScrolled = key;
          });
        }
      } catch (e) {
        if (e.name !== "AbortError") error = e?.message || "Failed to load";
      } finally {
        if (!controller.signal.aborted) loading = false;
      }
    })();

    return () => controller.abort();
  });

  return (
    <div class="w-full">
      {() =>
        doc() ? (
          <div>
            <section class="hero-glow px-6 border-b border-[var(--afw-border)]">
              <div class="max-w-3xl mx-auto py-16 space-y-6">
                <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-2 text-xs text-[var(--afw-text-muted)]">
                  <Link
                    href="/"
                    class="font-semibold hover:text-[var(--accent-text)] transition-colors"
                  >
                    Home
                  </Link>
                  <span aria-hidden="true">/</span>
                  <Link
                    href={`${kind().route}/${doc().division}`}
                    class="font-semibold hover:text-[var(--accent-text)] transition-colors"
                  >
                    {kind().label}
                  </Link>
                  <span aria-hidden="true">/</span>
                  <span>{doc().division}</span>
                </nav>

                <div class="flex flex-wrap items-center gap-3">
                  <h1 class="text-3xl md:text-4xl font-black tracking-tight text-[var(--afw-text)]">
                    {doc().title}
                  </h1>
                  <Badge
                    class={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${DOC_STATUS[doc().status]?.cls || ""}`}
                    title={DOC_STATUS[doc().status]?.hint}
                  >
                    {doc().status}
                  </Badge>
                </div>

                <p class="text-lg text-[var(--afw-text-muted)] leading-relaxed">
                  {doc().summary}
                </p>

                <div class="flex flex-wrap items-center gap-3 text-sm">
                  <a
                    href={doc().href}
                    target="_blank"
                    rel="noreferrer noopener"
                    class="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-text)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--afw-accent)] rounded"
                  >
                    <Icon name="github" size={15} />
                    Source on GitHub
                    <VisuallyHidden>(opens in new tab)</VisuallyHidden>
                  </a>

                  {doc().site ? (
                    <a
                      href={doc().site}
                      target="_blank"
                      rel="noreferrer noopener"
                      class="inline-flex items-center gap-1.5 font-semibold text-[var(--afw-text-muted)] hover:text-[var(--accent-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--afw-accent)] rounded transition-colors"
                    >
                      <Icon name="globe" size={15} />
                      Website
                      <VisuallyHidden>(opens in new tab)</VisuallyHidden>
                    </a>
                  ) : null}
                </div>
              </div>
            </section>

            <section class="px-6 py-14">
              <div class="max-w-3xl mx-auto">
                {() =>
                  loading ? (
                    <div class="py-10" role="status" aria-live="polite">
                      <VisuallyHidden>Loading…</VisuallyHidden>
                      <Skeleton lines={4} class="doc-skeleton" />
                    </div>
                  ) : error ? (
                    <Alert tone="danger" title="Failed to load content" class="doc-error p-10 rounded-2xl border border-dashed border-red-300 dark:border-red-500/30 text-center">
                      <p class="text-sm text-[var(--afw-text-muted)]">{error}</p>
                      <p class="text-sm text-[var(--afw-text-muted)]">
                        You can{" "}
                        <a
                          href={doc().href}
                          target="_blank"
                          rel="noreferrer noopener"
                          class="text-[var(--accent-text)] hover:underline"
                        >
                          read it on GitHub
                        </a>{" "}
                        instead.
                      </p>
                    </Alert>
                  ) : (
                    <article class="afwd-prose">
                      <RawHtml html={bodyHtml} />
                    </article>
                  )
                }
              </div>
            </section>
          </div>
        ) : (
          <section class="px-6 py-32 text-center space-y-5">
            <h1 class="text-2xl font-bold text-[var(--afw-text)]">
              {kind().itemLabel} not found
            </h1>
            <Link
              href={kind().route}
              class="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-text)] hover:underline mt-6"
            >
              All {kind().plural.toLowerCase()}
            </Link>
          </section>
        )
      }
    </div>
  );
}