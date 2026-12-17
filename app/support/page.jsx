import { Link } from "@opentf/afw";
import Icon from "../components/Icon.jsx";

export const metadata = {
  title: "Support",
  description:
    "Support the Open Tech Foundation and get help with its projects. This page is being built — in the meantime, reach us through the contact page or GitHub Discussions.",
  canonical: "/support",
};

const OUTLINE_LINK =
  "inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold border border-[var(--afw-border)] text-[var(--afw-text)] hover:border-[var(--afw-accent)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--afw-accent)]";

// Placeholder for the support page: it says so plainly, shows the worksite, and
// points at the places that already work today so nobody leaves empty-handed.
export default function SupportPage() {
  return (
    <div class="w-full">
      <section class="hero-glow px-6 border-b border-[var(--afw-border)]">
        <div class="max-w-3xl mx-auto py-20 text-center space-y-5">
          <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
            Help &amp; resources
          </p>
          <h1 class="text-4xl md:text-5xl font-black tracking-tight text-[var(--afw-text)]">
            Support
          </h1>
          <div>
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[var(--afw-border)] bg-[var(--afw-bg-elevated)] text-[11px] font-bold uppercase tracking-wider text-[var(--afw-text-muted)]">
              <Icon name="wrench" size={12} />
              Work in progress
            </span>
          </div>
          <p class="text-lg text-[var(--afw-text-muted)] leading-relaxed max-w-2xl mx-auto">
            We're building this page. It will bring together the ways to support
            the Foundation's work and to get help with its projects — sponsorship,
            contributions, and community support for the people using them.
          </p>
        </div>
      </section>

      <section class="px-6 py-16">
        <div class="max-w-3xl mx-auto space-y-10">
          <img
            src="/img/support-wip.svg"
            alt="Illustration of a support page under construction: a browser window with a hard hat on its corner, a traffic cone and a toolbox beside it, and a heart badge"
            width="800"
            height="450"
            loading="eager"
            decoding="async"
            class="w-full h-auto rounded-2xl border border-[var(--afw-border)]"
          />

          <div class="space-y-4 text-center">
            <p class="text-[var(--afw-text)]/85 leading-relaxed max-w-2xl mx-auto">
              In the meantime, everything here is open — the fastest way to reach
              the right project today is through the contact page or the
              Foundation's GitHub Discussions.
            </p>
            <div class="flex flex-wrap justify-center gap-3">
              <Link
                href="/contact"
                class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold bg-[var(--btn-bg)] text-[var(--btn-fg)] hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--afw-accent)]"
              >
                <Icon name="mail" size={16} />
                Contact us
              </Link>
              <a
                href="https://github.com/orgs/Open-Tech-Foundation/discussions"
                target="_blank"
                rel="noreferrer noopener"
                class={OUTLINE_LINK}
              >
                <Icon name="chat" size={16} />
                GitHub Discussions
                <span class="sr-only">(opens in new tab)</span>
              </a>
              <a
                href="https://github.com/sponsors/Open-Tech-Foundation"
                target="_blank"
                rel="noreferrer noopener"
                class={OUTLINE_LINK}
              >
                <Icon name="heart" size={16} />
                Sponsor on GitHub
                <span class="sr-only">(opens in new tab)</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
