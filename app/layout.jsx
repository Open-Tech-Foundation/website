import { Link } from "@opentf/afw";
import { Navbar } from "@opentf/afw-docs";
import { VisuallyHidden } from "@opentf/afw-ui";
import Icon from "./components/Icon.jsx";
import MobileNav from "./components/MobileNav.jsx";
import config from "../afw.config.js";

const GITHUB = "https://github.com/Open-Tech-Foundation";
const YEAR = new Date().getFullYear();

const FOOTER_NAV = [
  {
    title: "Foundation",
    links: [
      { label: "About", href: "/about" },
      { label: "Get Involved", href: "/get-involved" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Projects",
    links: [
      { label: "Security", href: "/security" },
      { label: "Source hosting - GitHub", href: GITHUB, external: true, icon: "github" },
    ],
  },
  {
    title: "Policies",
    links: [
      { label: "AI Policy", href: "/policies/ai-policy" },
      { label: "Code Policy", href: "/policies/code-policy" },
      { label: "Open Source Policy", href: "/policies/open-source" },
      { label: "Privacy Policy", href: "/policies/privacy" },
      { label: "Security Policy", href: "/policies/security-policy" },
    ],
  },
];

// Site-wide SEO defaults — least-specific in the metadata merge, so every route
// inherits these and overrides only what it needs. `titleTemplate` brands child pages
// ("Projects — Open Tech Foundation"); the home page opts out with an absolute title.
// Canonical and og:url come from each page's path. The share image (public/og.png,
// 1200x630) is built by scripts/og/make-og.mjs; edit and rerun that to change it.
export const metadata = {
  titleTemplate: "%s — Open Tech Foundation",
  description:
    "We are a community-driven, non-profit initiative advancing open technologies — including open source, open data, and open standards — for everyone, from the general public to enterprises.",
  openGraph: {
    siteName: "Open Tech Foundation",
    type: "website",
    image: "/og.png",
  },
  twitter: {
    card: "summary_large_image",
  },
  meta: [{ property: "og:locale", content: "en_US" }],
  links: [
    { rel: "icon", href: "/img/Logo.svg" },
    { rel: "apple-touch-icon", href: "/img/Logo.svg" },
  ],
  jsonLd: {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Open Tech Foundation",
    url: "https://opentechf.org/",
    logo: "https://opentechf.org/img/Logo.svg",
    description:
      "We are a community-driven, non-profit initiative advancing open technologies — including open source, open data, and open standards — for everyone, from the general public to enterprises.",
    slogan: "Advocacy • Collaboration • Open Innovation",
    email: "contact@opentechf.org",
    sameAs: [GITHUB],
  },
};

export default function RootLayout(props) {
  return (
    <div class="min-h-screen flex flex-col bg-[var(--afw-bg)] text-[var(--afw-text)]">
      <a href="#main" class="skip-link">
        Skip to content
      </a>

      <Navbar config={config.docs} />
      <MobileNav links={config.docs.nav} />

      <main id="main" class="flex-1 flex flex-col">
        {props.children}
      </main>

      <footer class="site-footer mt-auto">
        <div class="max-w-6xl mx-auto w-full px-6 py-14 grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div class="space-y-3">
            <Link href="/" class="inline-flex items-center gap-2.5">
              <img
                src="/img/Logo.svg"
                alt=""
                width="28"
                height="28"
                loading="lazy"
              />
              <span class="font-bold text-[var(--footer-text)]">
                Open Tech Foundation
              </span>
            </Link>
            <p class="text-sm text-[var(--footer-muted)] leading-relaxed max-w-xs">
              Advocacy • Collaboration • Open Innovation
            </p>
          </div>

          {FOOTER_NAV.map((group) => (
            <nav key={group.title} aria-label={group.title} class="space-y-3">
              <h2 class="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--footer-text)]">
                {group.title}
              </h2>
              <ul class="space-y-2">
                {group.links.map((l) => (
                  <li key={l.label}>
                    {l.external ? (
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noreferrer noopener"
                        class="inline-flex items-center justify-center gap-1.5 text-sm text-[var(--footer-muted)] hover:text-[var(--footer-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--footer-accent)] rounded transition-colors"
                      >
                        {l.label}
                        {l.icon ? <Icon name={l.icon} size={14} /> : null}
                        <VisuallyHidden>(opens in new tab)</VisuallyHidden>
                      </a>
                    ) : (
                      <Link
                        href={l.href}
                        class="text-sm text-[var(--footer-muted)] hover:text-[var(--footer-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--footer-accent)] rounded transition-colors"
                      >
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div class="border-t border-[var(--footer-border)]">
          <div class="max-w-6xl mx-auto w-full px-6 py-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--footer-muted)]">
            <span>© {YEAR} Open Tech Foundation</span>
            <span>
              Built with{" "}
              <a
                href="https://afw.opentechf.org"
                target="_blank"
                rel="noreferrer noopener"
                class="font-semibold text-[var(--footer-accent)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--footer-accent)] rounded"
              >
                AFW
                <VisuallyHidden>(opens in new tab)</VisuallyHidden>
              </a>
              {" "}· No trackers, no analytics.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
