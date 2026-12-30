import PolicyHero from "../../components/PolicyHero.jsx";
import PolicySection from "../../components/PolicySection.jsx";

export const metadata = {
  title: "Code Policy",
  description:
    "Technical requirements for code in Open Tech Foundation projects — supported processors, no processor checks at run time, and no unsafe code for SIMD.",
  canonical: "/policies/code-policy",
};

const SECTIONS = [
  {
    title: "Purpose",
    paras: [
      "This policy sets the technical requirements that code in every Open Tech Foundation (OTF) project follows. OTF puts correctness and safety before speed, and supports modern systems only.",
      "Developers and AI agents must read it before they start work on an OTF project. A project's own rules add to it and do not override it.",
    ],
  },
  {
    title: "Supported Processors",
    paras: ["OTF native code supports:"],
    items: [
      "x86: x86-64-v3, which includes AVX2. That is Intel Core from 2013 (Haswell), and AMD from 2015 (Excavator, and every Ryzen). Many Pentium, Celeron and Atom processors made since do not have it.",
      "ARM: any 64-bit ARM processor.",
      "Older processors are not supported.",
    ],
  },
  {
    title: "No Processor Checks",
    paras: [
      "The supported processors are a documented requirement. Code does not check for them.",
    ],
    items: [
      "Code must not detect processor features at run time to choose between versions of a function, such as with is_x86_feature_detected! in Rust.",
      "Programs need no launcher, startup check or special error message for unsupported processors.",
    ],
  },
  {
    title: "No Unsafe Code for SIMD",
    items: [
      "Code must not use unsafe for SIMD: no processor intrinsics (core::arch) and no #[target_feature] functions.",
      "Write plain loops that the compiler can vectorise.",
      "Removing existing SIMD code must not change a project's output. Its tests and reference files must pass unchanged, and the speed before and after must be measured and reported.",
      "A Rust crate with no unsafe code left must declare #![forbid(unsafe_code)].",
      "Unsafe code for other purposes, and code inside third-party dependencies, is outside this section.",
    ],
  },
  {
    title: "Libraries",
    items: [
      "A library with native code must state the supported processors in its README and in its packages' documentation.",
      "A library must not try to set the processor for its users. Whoever builds the final program chooses it.",
    ],
  },
  {
    title: "Programs",
    items: [
      "x86-64 releases of Rust programs must be built with -C target-cpu=x86-64-v3. 64-bit ARM builds need no such option.",
      "Where RUSTFLAGS is already set, for example in tasks.toml or in CI, the option must be added there, because that variable overrides build.rustflags in Cargo's configuration.",
      "Release notes and download pages must state the supported processors. On an older processor the program stops with an illegal instruction error.",
      "Virtual machines can hide AVX2 from the systems they run. Documentation for servers should say to use the host's processor type.",
    ],
  },
  {
    title: "Exceptions",
    paras: [
      "An exception needs the approval of a human maintainer, and must be recorded with its reason in the project's decisions file.",
    ],
  },
  {
    title: "Scope and Updates",
    paras: [
      "This policy applies to all current and future OTF projects. The sections on processors and SIMD apply to projects that build native code.",
      "OTF may update this policy as its projects and the systems they run on change. The version published on the official OTF website is the authoritative version.",
    ],
  },
];

export default function CodePolicyPage() {
  return (
    <div class="w-full flex-1 flex flex-col">
      <PolicyHero title="Code Policy" updated="2026-12-30" />

      <div class="px-6 py-16 md:py-20">
        <div class="max-w-3xl mx-auto">
          {SECTIONS.map((s, i) => (
            <PolicySection key={s.title} index={String(i + 1).padStart(2, "0")} title={s.title}>
              {s.paras
                ? s.paras.map((p) => (
                    <p key={p} class="text-[var(--afw-text-muted)]">
                      {p}
                    </p>
                  ))
                : null}
              {s.items ? (
                <ul class="list-disc pl-6 space-y-1.5 text-[var(--afw-text-muted)]">
                  {s.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </PolicySection>
          ))}
        </div>
      </div>
    </div>
  );
}
