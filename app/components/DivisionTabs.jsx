import { Link, onMount } from "@opentf/afw";
import {
  Badge,
  Button,
  Card,
  Checkbox,
  CheckboxGroup,
  EmptyState,
  Field,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  TextField,
  ToggleGroup,
  ToggleItem,
} from "@opentf/afw-ui";
import Icon from "./Icon.jsx";
import ProjectCard from "./ProjectCard.jsx";
import {
  categories,
  categoriesIn,
  categoryById,
  divisions,
  DOC_KINDS,
  DOC_STATUS,
  DOC_STATUS_ORDER,
  docCount,
  proposalsIn,
  specificationsIn,
  projects,
  STATUS,
  STATUS_ORDER,
} from "../data/projects.js";

const DOC_KIND_LIST = Object.values(DOC_KINDS);
const PROJECT_LANGUAGES = [...new Set(projects.map((p) => p.lang).filter(Boolean))].sort();
const PROJECT_LICENSES = [...new Set(projects.map((p) => p.license).filter(Boolean))].sort();
const PROJECT_STATUSES = STATUS_ORDER.map((key) => ({ value: key, label: STATUS[key].label }));
const DOC_STATUSES = DOC_STATUS_ORDER.map((key) => ({ value: key, label: DOC_STATUS[key].label }));

function FilterPanel(props) {
  return (
    <div class="filter-panel flex flex-col gap-6">
      <div class="flex items-center justify-between gap-3">
        <div>
          <p class="text-sm font-bold text-[var(--afw-text)]">Filter</p>
          <p class="mt-1 text-xs text-[var(--afw-text-muted)]">Narrow the list.</p>
        </div>
        <Button
          variant="link"
          onclick={() => props.onClear()}
          disabled={!props.hasActiveFilters}
          class="shrink-0 text-xs font-semibold text-[var(--accent-text)] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--afw-accent)] rounded"
        >
          Clear
        </Button>
      </div>

      <Field label="Search" class="flex flex-col gap-2">
        <TextField
          type="search"
          value={props.search}
          placeholder="Search"
          aria-label="Search"
          onValueChange={(v) => props.onSearchValue(v)}
          class="w-full px-3 py-2 rounded-lg border border-[var(--afw-border)] bg-[var(--afw-bg)] text-sm text-[var(--afw-text)] placeholder:text-[var(--afw-text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--afw-accent)]"
        />
      </Field>

      {props.sections.map((section) => (
        <CheckboxGroup
          key={section.key}
          label={section.label}
          value={props.filters[section.key] ?? []}
          onValueChange={(v) => props.onSectionChange(section.key, v)}
        >
          {section.options.map((option) => (
            <Checkbox
              key={option.value}
              id={`f-${props.idPrefix}-${section.key}-${option.value}`}
              value={option.value}
            >
              {option.label}
            </Checkbox>
          ))}
        </CheckboxGroup>
      ))}
    </div>
  );
}

function DocCard(props) {
  const p = props.item;
  const kind = props.kind;

  return (
    <Card class="relative group p-4 rounded-2xl border border-[var(--afw-border)] bg-[var(--afw-bg-surface)] transition-colors hover:border-[var(--afw-accent)]/40 focus-within:border-[var(--afw-accent)]/40 focus-within:ring-2 focus-within:ring-[var(--afw-accent)]/20">
      <div class="flex items-start justify-between gap-2">
        <p class="font-mono text-[10px] text-[var(--afw-text-muted)]">
          {kind.itemLabel} {p.id}
        </p>
        <Badge
          class={`shrink-0 inline-flex items-center px-1.5 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-wider ${DOC_STATUS[p.status].cls}`}
          title={DOC_STATUS[p.status].hint}
        >
          {p.status}
        </Badge>
      </div>

      <h3 class="mt-1.5 text-sm font-bold text-[var(--afw-text)] leading-snug">
        <Link
          href={`${kind.route}/${p.division}/${p.id}`}
          class="card-link group-hover:text-[var(--accent-text)] focus-visible:outline-none focus-visible:text-[var(--accent-text)] transition-colors"
        >
          {p.title}
        </Link>
      </h3>

      <p class="mt-1.5 text-xs text-[var(--afw-text-muted)] leading-relaxed line-clamp-2">
        {p.summary}
      </p>

      <div class="mt-2.5 flex items-center gap-3 text-[11px]">
        <span class="inline-flex items-center gap-1 font-semibold text-[var(--accent-text)]">
          {kind.readCta}
          <Icon name="arrow" size={11} weight={2.4} />
        </span>

        <a
          href={p.href}
          target="_blank"
          rel="noreferrer noopener"
          class="relative z-10 inline-flex items-center gap-1 font-semibold text-[var(--afw-text-muted)] hover:text-[var(--accent-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--afw-accent)] rounded transition-colors"
        >
          <Icon name="github" size={11} />
          Source
        </a>
      </div>
    </Card>
  );
}

export default function DivisionTabs(props) {
  const groups = props.groups || [];
  let active = $state(0);
  let contentTab = $state("projects");
  let search = $state("");
  let filters = $state({ status: [], category: [], lang: [], license: [], docStatus: [] });
  let filterBottom = $state(24);

  onMount(() => {
    function keepFilterAboveFooter() {
      const footer = document.querySelector("footer");
      if (!footer) return;
      const overlap = Math.max(0, window.innerHeight - footer.getBoundingClientRect().top);
      filterBottom = 24 + overlap;
    }

    keepFilterAboveFooter();
    window.addEventListener("scroll", keepFilterAboveFooter, { passive: true });
    window.addEventListener("resize", keepFilterAboveFooter);

    return () => {
      window.removeEventListener("scroll", keepFilterAboveFooter);
      window.removeEventListener("resize", keepFilterAboveFooter);
    };
  });

  function setFilterSection(key, values) {
    filters = { ...filters, [key]: values };
  }

  // afw-ui Tabs owns the arrow/Home/End keyboard behaviour (focusgroup) and
  // selection-follows-focus; switching division also returns the content
  // switch to the projects list, as the hand-rolled tabs did.
  function selectDivision(id) {
    const i = divisions.findIndex((d) => d.id === id);
    if (i >= 0) {
      active = i;
      contentTab = "projects";
    }
  }

  function clearFilters() {
    search = "";
    filters = { status: [], category: [], lang: [], license: [], docStatus: [] };
  }

  function hasActiveFilters() {
    return Boolean(search.trim()) || Object.values(filters).some((values) => values.length > 0);
  }

  function scrollFilter(e) {
    const panel = e.currentTarget;
    if (panel.scrollHeight <= panel.clientHeight) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    panel.scrollTop += e.deltaY;
    e.preventDefault();
  }

  function matchesProject(p) {
    const q = search.trim().toLowerCase();
    if (q) {
      const text = [p.name, p.tagline, p.detail, p.lang, p.license, categoryById[p.category]?.name]
        .filter(Boolean).join(" ").toLowerCase();
      if (!text.includes(q)) return false;
    }
    return ["status", "category", "lang", "license"].every((key) =>
      filters[key].length === 0 || filters[key].includes(p[key]),
    );
  }

  function matchesDocument(p) {
    const q = search.trim().toLowerCase();
    if (q) {
      const text = [p.id, p.title, p.summary, p.status]
        .filter(Boolean).join(" ").toLowerCase();
      if (!text.includes(q)) return false;
    }
    if (filters.docStatus.length > 0 && !filters.docStatus.includes(p.status)) return false;
    return true;
  }

  // Reactive per-division lists and counts — called inside the JSX so the compiler
  // wraps them in effects that track the $state reads (contentTab, search, filters)
  // and rebuild the lists when any of them change.
  function categorySectionsFor(did) {
    return props.grouped && contentTab === "projects"
      ? categoriesIn(did)
          .map((c) => ({ ...c, items: c.items.filter(matchesProject) }))
          .filter((c) => c.items.length > 0)
      : [];
  }

  function docItemsFor(did) {
    return contentTab !== "projects"
      ? (contentTab === "proposals" ? proposalsIn(did) : specificationsIn(did)).filter(matchesDocument)
      : [];
  }

  function projectMatchCount(g) {
    return contentTab === "projects" ? g.items.filter(matchesProject).length : 0;
  }

  // Reactive getters: calling them inside the JSX lets the compiler track the
  // $state reads (contentTab, active, search, filters) so these re-compute on demand.
  function currentFilterSections() {
    if (contentTab !== "projects") {
      return [{ key: "docStatus", label: "Status", options: DOC_STATUSES }];
    }
    return [
      { key: "status", label: "Status", options: PROJECT_STATUSES },
      {
        key: "category",
        label: "Category",
        options: categories
          .filter((c) => c.division === divisions[active]?.id)
          .map((c) => ({ value: c.id, label: c.name })),
      },
      { key: "lang", label: "Language", options: PROJECT_LANGUAGES.map((v) => ({ value: v, label: v })) },
      { key: "license", label: "License", options: PROJECT_LICENSES.map((v) => ({ value: v, label: v })) },
    ].filter((s) => s.options.length > 0);
  }

  return (
    <div
      class={
        props.grouped
          ? "space-y-8 xl:grid xl:grid-cols-[14rem_minmax(0,1fr)] xl:gap-10 xl:space-y-0"
          : "space-y-8"
      }
    >
      {props.grouped ? (
        <aside aria-label="Filters" class="hidden xl:block">
          <div
            onwheel={scrollFilter}
            style={`bottom: ${filterBottom}px;`}
            class="fixed left-6 top-24 z-20 w-56 overflow-y-auto overscroll-contain rounded-2xl border border-[var(--afw-border)] bg-[var(--afw-bg-surface)] p-5 shadow-sm"
          >
            <FilterPanel
              idPrefix="desktop"
              sections={currentFilterSections()}
              filters={filters}
              search={search}
              hasActiveFilters={hasActiveFilters()}
              onSectionChange={setFilterSection}
              onClear={clearFilters}
              onSearchValue={(v) => (search = v)}
            />
          </div>
        </aside>
      ) : null}

      {props.grouped ? (
        <details class="xl:hidden rounded-2xl border border-[var(--afw-border)] bg-[var(--afw-bg-surface)] p-5">
          <summary class="cursor-pointer text-sm font-bold text-[var(--afw-text)]">
            Filter
          </summary>
          <div
            onwheel={scrollFilter}
            class="pt-5 pe-3 max-h-[60vh] overflow-y-auto overscroll-contain"
          >
            <FilterPanel
              idPrefix="mobile"
              sections={currentFilterSections()}
              filters={filters}
              search={search}
              hasActiveFilters={hasActiveFilters()}
              onSectionChange={setFilterSection}
              onClear={clearFilters}
              onSearchValue={(v) => (search = v)}
            />
          </div>
        </details>
      ) : null}

      <div class={props.grouped ? "min-w-0" : "contents"}>
      <Tabs value={divisions[active].id} onValueChange={selectDivision}>
      <div class="space-y-8">
      {/* Heading + division tabs on same line */}
      {props.grouped ? (
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="space-y-1.5">
            <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
              What we build
            </p>
            <h1 class="text-3xl md:text-4xl font-black tracking-tight text-[var(--afw-text)]">
              Projects
            </h1>
          </div>

          <TabList aria-label="Project divisions" class="flex flex-wrap gap-2">
            {divisions.map((d) => (
              <Tab key={d.id} value={d.id} class="division-tab">
                <span class="inline-flex items-center gap-2">
                  <Icon name={d.icon} size={15} weight={2} />
                  {d.name}
                </span>
              </Tab>
            ))}
          </TabList>
        </div>
      ) : (
        <TabList aria-label="Project divisions" class="flex justify-center gap-2">
          {divisions.map((d) => (
            <Tab key={d.id} value={d.id} class="division-tab">
              <span class="inline-flex items-center gap-2">
                <Icon name={d.icon} size={15} weight={2} />
                {d.name}
              </span>
            </Tab>
          ))}
        </TabList>
      )}

      {/* Division panels */}
      {groups.map((g, i) => {
        const did = g.division.id;

        return (
          <TabPanel key={g.division.id} value={did} class="flex flex-col gap-8">
            {/* Flex column + gap, not space-y-8: the toggle/content hosts collapse
                to display:contents (see global.css), so space-y margins on them
                vanish and the cards sat flush under the toggle. */}
            {/* Content switch — the project index only; the home page lists featured projects flat */}
            {props.grouped ? (
              <ToggleGroup
                label="Content type"
                value={contentTab}
                onValueChange={(v) => (contentTab = v)}
                class="content-toggle flex gap-1.5 p-1 mx-auto rounded-xl border border-[var(--afw-border)] bg-[var(--afw-bg-surface)] w-fit"
              >
                <ToggleItem value="projects">
                  Projects <span class="ml-1 text-xs font-semibold opacity-70">({g.items.length})</span>
                </ToggleItem>
                {DOC_KIND_LIST.map((kind) => (
                  <ToggleItem key={kind.id} value={kind.id}>
                    {kind.label} <span class="ml-1 text-xs font-semibold opacity-70">({docCount(kind.id, did)})</span>
                  </ToggleItem>
                ))}
              </ToggleGroup>
            ) : null}

            {/* Projects content */}
            {contentTab === "projects" && (
              <div class="contents">
                {props.grouped
                  ? categorySectionsFor(did).map((c) => (
                      <section key={c.id} id={c.id} class="space-y-6 scroll-mt-24" aria-labelledby={`${c.id}-heading`}>
                        <div class="space-y-1.5">
                          <h2 id={`${c.id}-heading`} class="text-2xl font-bold tracking-tight text-[var(--afw-text)]">
                            {c.name}
                          </h2>
                          <p class="text-sm text-[var(--afw-text-muted)]">{c.blurb}</p>
                        </div>
                        <div class="grid gap-x-5 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
                          {c.items.map((p, idx) => (
                            <ProjectCard key={p.id} item={p} banner={props.banner} eager={idx < 2 && did === divisions[0].id} />
                          ))}
                        </div>
                      </section>
                    ))
                  : (
                    <div class="grid gap-x-5 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
                      {g.items.map((p, idx) => (
                        <ProjectCard key={p.id} item={p} banner={props.banner} category={true} eager={idx < 3} />
                      ))}
                    </div>
                  )}

                {props.grouped && projectMatchCount(g) === 0 && categorySectionsFor(did).length === 0 && g.items.length > 0 && hasActiveFilters() ? (
                  <p class="text-center text-sm text-[var(--afw-text-muted)] py-4">
                    No projects match your filters.
                  </p>
                ) : null}

                {g.items.length === 0 && categorySectionsFor(did).length === 0 ? (
                  <p class="text-center text-sm text-[var(--afw-text-muted)] py-4">
                    No {g.division.name.toLowerCase()} repositories yet — this division starts
                    as proposals, and becomes code once a proposal finds enough support to build.
                  </p>
                ) : null}
              </div>
            )}

            {/* Proposals / Specifications content */}
            {contentTab !== "projects" && (
              <div class="contents">
                {/* No empty grid: as a flex item it would add a second gap above
                    the empty/filtered states below. */}
                {docItemsFor(did).length > 0 ? (
                  <div class="grid gap-x-5 gap-y-5 md:grid-cols-2 lg:grid-cols-3">
                    {docItemsFor(did).map((p) => (
                      <DocCard
                        key={p.id}
                        item={p}
                        kind={DOC_KIND_LIST.find((k) => k.id === contentTab)}
                      />
                    ))}
                  </div>
                ) : null}

                {docItemsFor(did).length === 0 && hasActiveFilters() ? (
                  <p class="text-center text-sm text-[var(--afw-text-muted)] py-4">
                    No {contentTab === "proposals" ? "proposals" : "specifications"} match your filters.
                  </p>
                ) : null}

                {docItemsFor(did).length === 0 && !hasActiveFilters() ? (
                  <EmptyState
                    title={`No ${g.division.name.toLowerCase()} ${contentTab === "proposals" ? "proposals" : "specifications"} yet`}
                    description={DOC_KIND_LIST.find((k) => k.id === contentTab)?.emptyBody}
                    class="p-10 rounded-2xl border border-dashed border-[var(--afw-border)] text-center space-y-3"
                  />
                ) : null}
              </div>
            )}
          </TabPanel>
        );
      })}
      </div>
      </Tabs>
      </div>
    </div>
  );
}
