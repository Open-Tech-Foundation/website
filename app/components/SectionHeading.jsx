// Centred section header: eyebrow, title, and an optional lead paragraph.
import { Heading } from "@opentf/afw-ui";
export default function SectionHeading(props) {
  return (
    <div class="text-center space-y-3 max-w-2xl mx-auto">
      {props.eyebrow ? (
        <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
          {props.eyebrow}
        </p>
      ) : null}
      <Heading level={2} class="text-3xl md:text-4xl font-bold tracking-tight text-[var(--afw-text)]">
        {props.title}
      </Heading>
      {props.lead ? (
        <p class="text-[var(--afw-text-muted)] leading-relaxed">{props.lead}</p>
      ) : null}
    </div>
  );
}
