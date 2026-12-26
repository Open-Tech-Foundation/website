import { Link } from "@opentf/afw";
import { VisuallyHidden } from "@opentf/afw-ui";
import Icon from "../components/Icon.jsx";

export const metadata = {
  title: "Support",
  description:
    "Get help with Open Tech Foundation projects. This page is being built — in the meantime, email project support or open a GitHub Discussion.",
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
            We're building this page. It will bring together the best ways to get
            help with the Foundation's projects — who to contact, where to ask
            questions, and how to report a problem — all in one place.
          </p>
        </div>
      </section>

      <section class="px-6 py-16">
        <div class="max-w-3xl mx-auto space-y-10">
          <img
            src="/img/support-wip.svg"
            alt="Illustration of a help page under construction: a browser window with a hard hat on its corner, a traffic cone and a toolbox beside it, and a lifebuoy badge"
            width="800"
            height="450"
            loading="eager"
            decoding="async"
            class="w-full h-auto rounded-2xl border border-[var(--afw-border)]"
          />

          <div class="space-y-4 text-center">
            <p class="text-[var(--afw-text)]/85 leading-relaxed max-w-2xl mx-auto">
              In the meantime, project support is already open — email us or
              start a GitHub Discussion and we'll point you to the right project.
              For everything else, the contact page has every address in one place.
            </p>
            <div class="flex flex-wrap justify-center gap-3">
              <a
                href="mailto:support@opentechf.org"
                class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold bg-[var(--btn-bg)] text-[var(--btn-fg)] hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--afw-accent)]"
              >
                <Icon name="mail" size={16} />
                Email project support
              </a>
              <a
                href="https://github.com/orgs/Open-Tech-Foundation/discussions"
                target="_blank"
                rel="noreferrer noopener"
                class={OUTLINE_LINK}
              >
                <Icon name="chat" size={16} />
                GitHub Discussions
                <VisuallyHidden>(opens in new tab)</VisuallyHidden>
              </a>
              <Link href="/projects" class={OUTLINE_LINK}>
                <Icon name="code" size={16} />
                Browse projects
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
