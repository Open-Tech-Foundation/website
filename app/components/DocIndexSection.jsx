import { Link } from "@opentf/afw";
import { Badge, Card, EmptyState, VisuallyHidden } from "@opentf/afw-ui";
import Icon from "./Icon.jsx";
import { DOC_STATUS } from "../data/projects.js";

// Index body shared by the proposals and specifications routes: same document shape
// (id, title, status, summary, href), same layout. The caller supplies the division and
// the wording.
export default function DocIndexSection(props) {
  const items = props.items || [];
  const division = props.division;
  const kind = props.kind;

  return (
    <div class="w-full">
      <section class="hero-glow px-6 border-b border-[var(--afw-border)]">
        <div class="max-w-3xl mx-auto py-20 text-center space-y-5">
          <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
            {division.name} · {kind.label}
          </p>
          <h1 class="text-4xl md:text-5xl font-black tracking-tight text-[var(--afw-text)]">
            {division.name} {kind.heading}
          </h1>
          <p class="text-lg text-[var(--afw-text-muted)] leading-relaxed">
{kind.blurb}
          </p>
        </div>
      </section>

      <section class="px-6 py-16">
        <div class="max-w-3xl mx-auto space-y-4">
          {items.map((p) => (
            <Card key={p.id} class="relative group p-6 rounded-2xl border border-[var(--afw-border)] bg-[var(--afw-bg-surface)] transition-colors hover:border-[var(--afw-accent)]/40 focus-within:border-[var(--afw-accent)]/40 focus-within:ring-2 focus-within:ring-[var(--afw-accent)]/20">
              <div class="flex items-start justify-between gap-4">
                <div class="space-y-2">
                  <p class="font-mono text-xs text-[var(--afw-text-muted)]">
                    {kind.itemLabel} {p.id}
                  </p>

                  <h2 class="text-lg font-bold text-[var(--afw-text)]">
                    {/* Reading the document is the point, so the card leads to the
                        document rendered on this site. The overlay makes the whole
                        card that link, and the repository stays reachable via Source. */}
                    <Link
                      href={`${kind.route}/${p.division}/${p.id}`}
                      class="card-link group-hover:text-[var(--accent-text)] focus-visible:outline-none focus-visible:text-[var(--accent-text)] transition-colors"
                    >
                      {p.title}
                    </Link>
                  </h2>
                </div>
                <Badge
                  class={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${DOC_STATUS[p.status].cls}`}
                  title={DOC_STATUS[p.status].hint}
                >
                  {p.status}
                </Badge>
              </div>

              <p class="mt-3 text-sm text-[var(--afw-text-muted)] leading-relaxed">
                {p.summary}
              </p>

              <div class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                <span class="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-text)]">
                  {kind.readCta}
                  <Icon name="arrow" size={14} weight={2.4} />
                </span>

                {/* Raised above the overlay so the repository stays reachable. */}
                <a
                  href={p.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  class="relative z-10 inline-flex items-center gap-1.5 font-semibold text-[var(--afw-text-muted)] hover:text-[var(--accent-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--afw-accent)] rounded transition-colors"
                >
                  <Icon name="github" size={14} />
                  Source
                  <VisuallyHidden>(opens in new tab)</VisuallyHidden>
                </a>

                {p.license ? (
                  <span class="ml-auto text-[var(--afw-text-muted)]">{p.license}</span>
                ) : null}
              </div>
            </Card>
          ))}

          {items.length === 0 ? (
            <EmptyState
              title={`No ${division.name.toLowerCase()} ${kind.plural} yet`}
              description={kind.emptyBody}
              class="p-10 rounded-2xl border border-dashed border-[var(--afw-border)] text-center space-y-3"
            />
          ) : null}

          <div class="flex flex-wrap justify-center gap-3 pt-6">
            <a
              href={kind.repo}
              target="_blank"
              rel="noreferrer noopener"
              class="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold bg-[var(--btn-bg)] text-[var(--btn-fg)] hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--afw-accent)]"
            >
              <Icon name="github" size={16} />
              {kind.submitCta}
              <VisuallyHidden>(opens in new tab)</VisuallyHidden>
            </a>
            <Link
              href="/projects"
              class="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold border border-[var(--afw-border)] text-[var(--afw-text)] hover:border-[var(--afw-accent)] transition-colors"
            >
              Back to projects
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
