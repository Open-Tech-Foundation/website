import Icon from "./Icon.jsx";

// "31 October 2026" from an ISO date, formatted in UTC so the pre-rendered
// server text and the hydrated client text can never disagree on the day.
export function formatUpdated(iso) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function PolicyHero({ title, updated }) {
  return (
    <section class="hero-glow px-6 border-b border-[var(--afw-border)]">
      <div class="max-w-3xl mx-auto py-20 text-center space-y-5">
        <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
          Policy
        </p>
        <h1 class="text-4xl md:text-5xl font-black tracking-tight text-[var(--afw-text)]">
          {title}
        </h1>
        {updated ? (
          <p class="inline-flex items-center gap-1.5 text-sm text-[var(--afw-text-muted)]">
            <Icon name="clock" size={14} />
            Last updated{" "}
            <time datetime={updated} class="font-semibold">
              {formatUpdated(updated)}
            </time>
          </p>
        ) : null}
      </div>
    </section>
  );
}
