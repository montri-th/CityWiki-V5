import { useEffect, useMemo, useRef, useState } from "react";
import {
  IconAlertCircle,
  IconArrowRight,
  IconBook2,
  IconCheck,
  IconChevronRight,
  IconClock,
  IconExternalLink,
  IconHeart,
  IconList,
  IconMap,
  IconMoon,
  IconSearch,
  IconSun,
  IconUsers,
  IconX,
} from "@tabler/icons-react";
import { ui } from "./content";
import {
  hasReaderValue,
  orderAreasForReader,
  outputDocumentToStory,
  readerLayoutForStory,
} from "./reader-data";
import {
  isAreaReadable,
  isEvidenceOnlyVariant,
  localizedPrototypeStatus,
  groupAreasForReader,
  readerGroupForVariant,
  normalizeReleaseLocale,
} from "./prototype-release";
import {
  areaSlugFromPath,
  resolveSitePath,
  siteAreaHref,
  siteCollectionHref,
} from "./site-paths";
import {
  nextThemeOverride,
  normalizeThemePreference,
  resolveTheme,
  THEME_PREFERENCE_STORAGE_KEY,
} from "./theme-preference";
import LocaleBoundary from "./locale-boundary";
import ErrorBoundary from "./error-boundary.jsx";
import { INTAKE_ACTIONS, buildIntakeUrl, intakeActionsForVariant } from "./review-intake";

const sitePath = (value) => resolveSitePath(value, import.meta.env.BASE_URL);
const isStandalone = () => Boolean(globalThis.__CITYWIKI_STANDALONE__);
const areaHref = (area, lang) => siteAreaHref(area, lang, import.meta.env.BASE_URL, isStandalone());
const collectionHref = () => siteCollectionHref(import.meta.env.BASE_URL, isStandalone());

const iconSet = {
  alert: IconAlertCircle,
  book: IconBook2,
  check: IconCheck,
  clock: IconClock,
  heart: IconHeart,
  sun: IconSun,
  users: IconUsers,
  x: IconX,
};

function text(value, lang) {
  if (value == null) return "";
  if (typeof value === "string") return value;
  return value[lang] || value.th || value.en || "";
}

function responsiveImageProps(src) {
  if (!src?.startsWith(sitePath("/media/")) || !src.endsWith(".jpg")) return {};
  const base = src.slice(0, -4);
  return {
    srcSet: `${base}-720.webp 720w, ${base}-1200.webp 1200w, ${base}-2000.webp 2000w`,
    sizes: "100vw",
  };
}

function safeImageUrl(value) {
  if (!hasReaderValue(value)) return null;
  if (value.startsWith("/")) return value;
  try {
    return new URL(value).protocol === "https:" ? value : null;
  } catch {
    return null;
  }
}

function safeExternalUrl(value) {
  if (!hasReaderValue(value)) return null;
  try {
    return new URL(value).protocol === "https:" ? value : null;
  } catch {
    return null;
  }
}

function readInitialState() {
  const params = new URLSearchParams(window.location.search);
  const routeSlug = areaSlugFromPath(window.location.pathname, import.meta.env.BASE_URL);
  let storedLang = null;
  let storedTheme = null;
  try {
    storedLang = window.localStorage.getItem("citywiki-lang");
    storedTheme = window.localStorage.getItem(THEME_PREFERENCE_STORAGE_KEY);
  } catch {
    // Storage can be unavailable in private or local-file contexts.
  }
  return {
    slug: params.get("area") || routeSlug || "sao-chingcha",
    lang: params.get("lang") || (routeSlug ? "th" : storedLang) || "th",
    themePreference: normalizeThemePreference(storedTheme),
  };
}

function updateAddress(slug, lang, mode = "replace") {
  const url = isStandalone()
    ? new URL(window.location.href)
    : new URL(areaHref(slug, lang), window.location.origin);
  if (isStandalone()) url.search = new URL(areaHref(slug, lang), "https://standalone.invalid").search;
  window.history[mode === "push" ? "pushState" : "replaceState"]({}, "", url);
}

function Brand() {
  return (
    <a className="brand" href={collectionHref()} aria-label="CityWiki by Landometer">
      <img
        className="brand-logo"
        src={sitePath("/brand/landometer-horizontal-lockup.png")}
        width="3818"
        height="1048"
        alt=""
        aria-hidden="true"
      />
      <span className="brand-rule" aria-hidden="true" />
      <span className="brand-citywiki">CityWiki</span>
    </a>
  );
}

function Header({ lang, onLanguage, theme, onTheme, onOpenAreas, areaButtonRef, areasOpen }) {
  const copy = ui[lang];
  const ThemeIcon = theme === "dark" ? IconSun : IconMoon;
  return (
    <header className="site-header">
      <Brand />
      <div className="header-actions">
        <button
          ref={areaButtonRef}
          className="quiet-action area-action"
          type="button"
          onClick={onOpenAreas}
          aria-label={copy.changeArea}
          aria-controls="area-drawer"
          aria-expanded={areasOpen}
        >
          <IconMap size={17} stroke={1.8} aria-hidden="true" />
          <span>{copy.changeArea}</span>
        </button>
        <button
          className="icon-action theme-action"
          type="button"
          onClick={onTheme}
          aria-label={theme === "dark" ? copy.mapLight : copy.mapDark}
          title={theme === "dark" ? copy.mapLight : copy.mapDark}
        >
          <ThemeIcon size={18} stroke={1.8} aria-hidden="true" />
        </button>
        <div className="language-switch" aria-label="Language">
          <button className={lang === "th" ? "is-active" : ""} type="button" onClick={() => onLanguage("th")} aria-pressed={lang === "th"}>TH</button>
          <span aria-hidden="true">·</span>
          <button className={lang === "en" ? "is-active" : ""} type="button" onClick={() => onLanguage("en")} aria-pressed={lang === "en"}>EN</button>
        </div>
      </div>
    </header>
  );
}

function GlobalPrototypeBanner({ lang }) {
  return (
    <aside className="prototype-global-banner" role="status">
      <IconAlertCircle size={18} stroke={1.8} aria-hidden="true" />
      <p>
        {lang === "th"
          ? "CityWiki Bangkok 100 · ต้นแบบเพื่อทบทวนหลักฐาน ยังไม่ใช่คู่มือท่องเที่ยวที่อนุมัติเผยแพร่ และไม่ทำดัชนี"
          : "CityWiki Bangkok 100 · evidence-review prototype, not an approved travel guide and not indexed."}
      </p>
    </aside>
  );
}

function PrototypeStatusBanner({ area, lang }) {
  const status = localizedPrototypeStatus(area, lang);
  return (
    <aside className={`prototype-status-banner is-${area.rendererVariant}`} aria-label={status.label}>
      <span>{lang === "th" ? "สถานะหน้า" : "Page status"}</span>
      <div>
        <strong>{status.label}</strong>
        <p>{status.message}</p>
      </div>
    </aside>
  );
}

function AreaDrawer({ open, areas, activeSlug, lang, theme, onTheme, onClose, onSelect }) {
  const copy = ui[lang];
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const drawerRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    previousFocusRef.current = document.activeElement;
    document.body.style.overflow = "hidden";
    setQuery("");
    const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const focusable = Array.from(
        drawerRef.current?.querySelectorAll("a[href], button:not([disabled]), input:not([disabled])") || [],
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [open]);

  const orderedAreas = useMemo(() => orderAreasForReader(areas), [areas]);
  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("th");
    if (!normalized) return orderedAreas;
    return orderedAreas.filter((area) => `${area.nameTh} ${area.nameEn} ${area.rank}`.toLocaleLowerCase("th").includes(normalized));
  }, [orderedAreas, query]);
  const groups = useMemo(() => groupAreasForReader(filtered), [filtered]);
  const totals = useMemo(() => groupAreasForReader(orderedAreas), [orderedAreas]);

  return (
    <div className={`drawer-shell ${open ? "is-open" : ""}`} aria-hidden={!open} inert={open ? undefined : ""}>
      <button className="drawer-backdrop" type="button" onClick={onClose} tabIndex={-1} aria-label={copy.close} />
      <aside id="area-drawer" ref={drawerRef} className="area-drawer" aria-modal={open} role="dialog" aria-label={copy.searchArea}>
        <div className="drawer-head">
          <div>
            <span className="eyebrow">Bangkok 100</span>
            <h2>{copy.searchArea}</h2>
          </div>
          <button className="icon-action" type="button" onClick={onClose} aria-label={copy.close}>
            <IconX size={22} stroke={1.8} />
          </button>
        </div>
        <label className="search-field">
          <IconSearch size={19} stroke={1.8} aria-hidden="true" />
          <input ref={inputRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder={copy.searchPlaceholder} aria-label={copy.searchArea} />
        </label>
        <div className="drawer-summary">
          <span><strong>{areas.length}</strong> {copy.prototypeCount}</span>
          <span>{copy.reviewOnly}</span>
        </div>
        <ul className="drawer-breakdown" aria-label={copy.groupBreakdown}>
          {totals.map((entry) => (
            <li key={entry.group.id} className={`is-${entry.group.id}`}>
              <strong>{entry.areas.length}</strong> {entry.group[lang === "th" ? "th" : "en"].label}
            </li>
          ))}
        </ul>
        <button className="drawer-theme-action" type="button" onClick={onTheme}>
          {theme === "dark" ? <IconSun size={17} stroke={1.8} /> : <IconMoon size={17} stroke={1.8} />}
          {theme === "dark" ? copy.mapLight : copy.mapDark}
        </button>
        <nav className="area-list" aria-label={copy.allAreas}>
          {groups.map((entry) => (
            <section className={`area-group is-${entry.group.id}`} key={entry.group.id} aria-labelledby={`area-group-${entry.group.id}`}>
              <header className="area-group-head">
                <h3 id={`area-group-${entry.group.id}`}>
                  {entry.group[lang === "th" ? "th" : "en"].label}
                  <span className="area-group-count">{entry.areas.length}</span>
                </h3>
                <p>{entry.group[lang === "th" ? "th" : "en"].note}</p>
              </header>
              {entry.areas.map((area) => {
                const active = activeSlug === area.slug;
                const status = localizedPrototypeStatus(area, lang);
                return (
                  <a
                    className={`area-row ${active ? "is-active" : ""}`}
                    key={area.slug}
                    href={areaHref(area.slug, lang)}
                    onClick={(event) => {
                      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      event.preventDefault();
                      onSelect(area.slug);
                    }}
                    aria-current={active ? "page" : undefined}
                  >
                    <span className="area-rank">{String(area.rank).padStart(2, "0")}</span>
                    <span className="area-names">
                      <strong>{lang === "th" ? area.nameTh : area.nameEn}</strong>
                      <small>{lang === "th" ? area.nameEn : area.nameTh}</small>
                    </span>
                    <span className={`area-status is-${area.rendererVariant}`}>{status.label}</span>
                    <IconChevronRight size={18} stroke={1.7} aria-hidden="true" />
                  </a>
                );
              })}
            </section>
          ))}
          {groups.length === 0 ? <p className="area-list-empty">{copy.noAreaMatch}</p> : null}
        </nav>
      </aside>
    </div>
  );
}

function HeroAlias({ story, lang }) {
  return (
    <p className="hero-alias">
      {text(story.alias, lang)}
      {hasReaderValue(story.pronunciation) ? <small>{text(story.pronunciation, lang)}</small> : null}
    </p>
  );
}

function HeroMetadata({ story, lang }) {
  if (!story.heroMeta?.length) return null;
  return (
    <div className="hero-meta" aria-label={ui[lang].tripShape}>
      {story.heroMeta.map((item, index) => {
        const MetaIcon = iconSet[item.icon] || IconCheck;
        return <span key={`${item.icon}-${text(item.label, "en")}-${index}`}><MetaIcon size={21} stroke={1.7} aria-hidden="true" />{text(item.label, lang)}<CitationLinks refs={item.sourceRefs} lang={lang} /></span>;
      })}
    </div>
  );
}

function Hero({ story, lang }) {
  const imageProps = story.hero.srcSet
    ? { srcSet: story.hero.srcSet, sizes: "100vw" }
    : responsiveImageProps(story.hero.src);
  return (
    <section className="hero" aria-labelledby="page-title">
      <img
        className="hero-image"
        src={story.hero.src}
        {...imageProps}
        alt={text(story.hero.alt, lang)}
        fetchPriority="high"
        style={{ objectPosition: story.hero.position }}
      />
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-inner">
        {hasReaderValue(text(story.eyebrow, lang)) ? <p className="hero-eyebrow">{text(story.eyebrow, lang)}</p> : null}
        <h1 id="page-title" tabIndex={-1}>{text(story.name, lang)}</h1>
        <HeroAlias story={story} lang={lang} />
        {hasReaderValue(text(story.thesis, lang)) ? <p className="hero-thesis">{text(story.thesis, lang)}</p> : null}
        <CitationLinks refs={story.heroSourceRefs} lang={lang} />
        <HeroMetadata story={story} lang={lang} />
      </div>
      <span className="hero-credit">
        {hasReaderValue(text(story.hero.caption, lang)) ? <span className="hero-caption">{text(story.hero.caption, lang)}</span> : null}
        <a href={story.hero.pageUrl} target="_blank" rel="noreferrer">
          {text(story.hero.credit, lang)} <IconExternalLink size={12} stroke={1.8} />
        </a>
        {story.hero.licenseUrl ? <a href={story.hero.licenseUrl} target="_blank" rel="noreferrer">{lang === "th" ? "สิทธิ์ภาพ" : "Licence"}</a> : null}
      </span>
    </section>
  );
}

function TextHero({ story, lang }) {
  return (
    <section className="text-hero" aria-labelledby="page-title">
      <div className="text-hero-inner">
        {hasReaderValue(text(story.eyebrow, lang)) ? <p className="hero-eyebrow">{text(story.eyebrow, lang)}</p> : null}
        <h1 id="page-title" tabIndex={-1}>{text(story.name, lang)}</h1>
        <HeroAlias story={story} lang={lang} />
        {hasReaderValue(text(story.thesis, lang)) ? <p className="hero-thesis">{text(story.thesis, lang)}</p> : null}
        <CitationLinks refs={story.heroSourceRefs} lang={lang} />
        <HeroMetadata story={story} lang={lang} />
      </div>
    </section>
  );
}

// Documentary in-body figure: image, what it shows, who made it, under what
// licence. Renders only when all of those exist — a figure with missing alt or
// rights never reaches this component (normalizeFigures drops it).
function StoryFigure({ figure, lang }) {
  return (
    <figure className="story-figure">
      <img
        src={figure.src}
        srcSet={figure.srcSet || undefined}
        sizes={figure.srcSet ? "(min-width: 900px) 720px, 100vw" : undefined}
        alt={text(figure.alt, lang)}
        loading="lazy"
      />
      <figcaption>
        {hasReaderValue(text(figure.caption, lang)) ? <span className="story-figure-caption">{text(figure.caption, lang)}</span> : null}
        <span className="story-figure-credit">
          <a href={figure.pageUrl} target="_blank" rel="noreferrer">
            {figure.credit} <IconExternalLink size={11} stroke={1.8} />
          </a>
          {figure.licenseUrl ? <a href={figure.licenseUrl} target="_blank" rel="noreferrer">{lang === "th" ? "สิทธิ์ภาพ" : "Licence"}</a> : null}
        </span>
      </figcaption>
    </figure>
  );
}

// A pack is a review item, not a half-written article. It gets a working
// header naming the blocking question, in place of the destination hero that
// made an unresolved name look like somewhere you could go.
function WorkbenchHeader({ story, area, lang }) {
  const group = readerGroupForVariant(area.rendererVariant);
  const groupCopy = group[lang === "th" ? "th" : "en"];
  return (
    <section className="workbench-header" aria-labelledby="page-title">
      <div className="workbench-header-inner">
        <p className="workbench-kicker">
          <IconAlertCircle size={17} stroke={1.8} aria-hidden="true" />
          <span>{groupCopy.label}</span>
        </p>
        <h1 id="page-title" tabIndex={-1}>{text(story.name, lang)}</h1>
        {hasReaderValue(text(story.thesis, lang)) ? <p className="workbench-thesis">{text(story.thesis, lang)}</p> : null}
        <p className="workbench-note">{groupCopy.note}</p>
        <CitationLinks refs={story.heroSourceRefs} lang={lang} />
      </div>
    </section>
  );
}

function ReviewActions({ area, lang }) {
  const context = {
    slug: area.slug,
    nameTh: area.nameTh,
    nameEn: area.nameEn,
    releaseId: area.releaseId,
    outputType: area.outputType,
    pageUrl: typeof window === "undefined" ? "" : window.location.href,
  };
  const actions = intakeActionsForVariant(area.rendererVariant);
  const title = lang === "th" ? "เจอสิ่งที่ไม่ตรง หรือรู้มากกว่านี้" : "Found something wrong, or know more";
  const intro = lang === "th"
    ? "หน้านี้เขียนเท่าที่หลักฐานรองรับ ถ้าคุณรู้จักพื้นที่นี้จริง สิ่งที่คุณส่งมาจะไปอยู่กับหน้านี้โดยตรง"
    : "This page goes only as far as its evidence. If you know this place, what you send is attached to this page.";
  return (
    <section className="review-actions" aria-labelledby="review-actions-title">
      <h2 id="review-actions-title">{title}</h2>
      <p className="review-actions-intro">{intro}</p>
      <ul>
        {actions.map((actionId) => {
          const action = INTAKE_ACTIONS[actionId];
          const href = buildIntakeUrl(actionId, context);
          return (
            <li key={actionId}>
              <a className="review-action" href={href} target="_blank" rel="noreferrer">
                <span className="review-action-label">{action.label[lang === "th" ? "th" : "en"]}</span>
                <span className="review-action-hint">{action.hint[lang === "th" ? "th" : "en"]}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function QuickAnswer({ story, lang, showScope = false }) {
  const estimates = [
    { value: story.meta?.estimatedTime, label: lang === "th" ? "เวลาที่ประเมินจากเส้นทาง" : "Route-based time estimate" },
    { value: story.meta?.estimatedBudget, label: lang === "th" ? "งบประมาณที่ประเมินได้" : "Evidence-based budget estimate" },
  ].filter((item) => hasReaderValue(item.value));
  const audienceGroups = [
    { key: "fit", title: lang === "th" ? "น่าจะใช่สำหรับ" : "Likely a good fit", icon: IconCheck, data: story.audience?.fit },
    { key: "misfit", title: lang === "th" ? "อาจไม่ใช่สำหรับ" : "May not be a fit", icon: IconX, data: story.audience?.misfit },
  ].filter((group) => group.data?.roles?.some(hasReaderValue));
  return (
    <section className="quick-section" aria-label={ui[lang].quickLabel}>
      {showScope && hasReaderValue(story.review?.scopeNote) ? <div className="quick-answer is-scope">
        <span className="eyebrow">{lang === "th" ? `หน้านี้หมายถึง “${text(story.name, lang)}” อย่างไร` : `What this page means by ${text(story.name, lang)}`}</span>
        <p>{story.review.scopeNote}</p>
      </div> : null}
      {hasReaderValue(text(story.quickAnswer, lang)) ? <div className="quick-answer">
        <span className="eyebrow">{ui[lang].quickLabel}</span>
        <div className="quick-answer-content">
          <p>{text(story.quickAnswer, lang)}</p>
          <CitationLinks refs={story.quickAnswerSourceRefs} lang={lang} />
        </div>
      </div> : null}
      {story.facets.length ? <div className="facet-grid">
        {story.facets.map((facet) => {
          const Icon = iconSet[facet.icon] || IconCheck;
          return (
            <article className="facet" key={text(facet.title, "en")}>
              <Icon size={22} stroke={1.6} aria-hidden="true" />
              <div>
                <h2>{text(facet.title, lang)}</h2>
                <p>{text(facet.body, lang)}</p>
                <CitationLinks refs={facet.sourceRefs} lang={lang} variant="compact" />
              </div>
            </article>
          );
        })}
      </div> : null}
      {story.keyHighlights?.length ? (
        <ul className="key-highlights" aria-label={lang === "th" ? "ไฮไลต์ของพื้นที่" : "Area highlights"}>
          {story.keyHighlights.map((item, index) => {
            const HighlightIcon = iconSet[item.icon] || IconCheck;
            return hasReaderValue(item.text) ? (
              <li key={`${item.icon}-${item.text}-${index}`}><HighlightIcon size={17} stroke={1.7} aria-hidden="true" />{item.text}<CitationLinks refs={item.sourceRefs} lang={lang} variant="compact" /></li>
            ) : null;
          })}
        </ul>
      ) : null}
      {estimates.length ? (
        <dl className="estimate-ribbon">
          {estimates.map((item) => <div key={item.label}><dt>{item.value}</dt><dd>{item.label}</dd></div>)}
        </dl>
      ) : null}
      {audienceGroups.length ? (
        <div className="audience-groups">
          {audienceGroups.map((group) => {
            const GroupIcon = group.icon;
            return (
              <section key={group.key}>
                <h2><GroupIcon size={18} stroke={1.7} aria-hidden="true" />{group.title}</h2>
                <div className="audience-role-grid">
                  {group.data.roles.filter(hasReaderValue).map((role, index) => (
                    <article key={`${role.label}-${index}`}>
                      {hasReaderValue(role.label) ? <h3>{role.label}</h3> : null}
                      {hasReaderValue(role.reason) ? <p>{role.reason}</p> : null}
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : null}
      {story.factRibbon?.some((item) => hasReaderValue(item.value) && hasReaderValue(item.label)) ? (
        <dl className="fact-ribbon" aria-label={lang === "th" ? "ข้อมูลสรุป" : "At a glance"}>
          {story.factRibbon.filter((item) => hasReaderValue(item.value) && hasReaderValue(item.label)).map((item) => (
            <div key={`${item.value}-${item.label}`}>
              <dt>{item.value}</dt>
              <dd>{item.label}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </section>
  );
}

function ReaderImage({ src, alt, lang, className = "reader-item-image" }) {
  const asset = typeof src === "object" && src ? src : { src, pageUrl: src };
  const imageUrl = safeImageUrl(asset.src);
  if (!imageUrl) return null;
  const sourceUrl = safeExternalUrl(asset.pageUrl || asset.originalUrl);
  const licenseUrl = safeExternalUrl(asset.licenseUrl);
  const imageAlt = text(asset.alt, lang) || alt || "";
  return (
    <figure className={`${className} ${asset.fit === "contain" ? "is-contain" : ""}`.trim()}>
      <img src={imageUrl} {...responsiveImageProps(imageUrl)} alt={imageAlt} loading="lazy" />
      {sourceUrl || hasReaderValue([asset.creator, asset.license]) ? <figcaption>
        {hasReaderValue(asset.alt) ? <span className="reader-image-subject">{imageAlt}</span> : null}
        <span className="reader-image-credit">
          {sourceUrl ? <a href={sourceUrl} target="_blank" rel="noreferrer">{asset.creator || (lang === "th" ? "ต้นฉบับภาพ" : "Image source")}<IconExternalLink size={11} stroke={1.8} /></a> : asset.creator}
          {hasReaderValue(asset.license) ? <span aria-hidden="true"> · </span> : null}
          {licenseUrl ? <a href={licenseUrl} target="_blank" rel="noreferrer">{asset.license}</a> : asset.license}
        </span>
      </figcaption> : null}
    </figure>
  );
}

function ReaderModules({ story, lang }) {
  const copy = ui[lang];
  const boundary = story.boundary;
  const localSupport = story.localSupport;
  const bestTime = story.bestTime;
  const showLocalSupport = localSupport && (
    hasReaderValue(localSupport.intro)
    || localSupport.items?.some(hasReaderValue)
    || localSupport.supportActions?.some(hasReaderValue)
    || hasReaderValue(localSupport.localEconomyNote)
    || hasReaderValue(localSupport.priceCaveat)
  );
  const timingNotes = [
    bestTime?.dayTimeNote,
    bestTime?.durationNote,
    bestTime?.overnightNote,
  ].filter(hasReaderValue);

  return (
    <>
      {story.noticing?.length ? (
        <section className="reader-module">
          <span className="eyebrow">{copy.detailsToNotice}</span>
          <div className="reader-card-grid">
            {story.noticing.filter(hasReaderValue).map((item, index) => (
              <article key={`${item.title}-${index}`}>
                <ReaderImage src={item.image} alt={item.title} lang={lang} />
                {hasReaderValue(item.title) ? <h2>{item.title}</h2> : null}
                {hasReaderValue(item.detail) ? <p>{item.detail}</p> : null}
                <CitationLinks refs={item.sourceRefs} lang={lang} variant="compact" />
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {boundary ? (
        <section className="reader-module boundary-module">
          <span className="eyebrow">{copy.boundaryContext}</span>
          {hasReaderValue(boundary.headline) ? <h2>{boundary.headline}</h2> : null}
          {hasReaderValue(boundary.definitionNote) ? <p className="module-intro">{boundary.definitionNote}</p> : null}
          {boundary.definitionLinks?.some(hasReaderValue) ? (
            <div className="module-links">
              {boundary.definitionLinks.filter(hasReaderValue).map((link, index) => {
                const href = safeExternalUrl(link.url);
                return href && hasReaderValue(link.label) ? <a key={`${href}-${index}`} href={href} target="_blank" rel="noreferrer">{link.label}<IconExternalLink size={13} stroke={1.8} /></a> : null;
              })}
            </div>
          ) : null}
          {boundary.tiers?.length ? (
            <div className="reader-card-grid boundary-tiers">
              {boundary.tiers.map((tier) => (
                <article key={tier.label}>{hasReaderValue(tier.label) ? <h3>{tier.label}</h3> : null}{hasReaderValue(tier.note) ? <p>{tier.note}</p> : null}</article>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      {showLocalSupport ? (
        <section className="reader-module local-support-module">
          <span className="eyebrow">{copy.localSupport}</span>
          {hasReaderValue(localSupport.intro) ? <p className="module-intro">{localSupport.intro}</p> : null}
          {localSupport.items?.some(hasReaderValue) ? (
            <div className="reader-card-grid">
              {localSupport.items.filter(hasReaderValue).map((item) => (
                <article key={item.name}>
                  <ReaderImage src={item.image} alt={item.name} lang={lang} />
                  {hasReaderValue(item.name) ? <h3>{item.name}</h3> : null}
                  {hasReaderValue(item.note) ? <p>{item.note}</p> : null}
                </article>
              ))}
            </div>
          ) : null}
          {hasReaderValue(localSupport.localEconomyNote) ? <p className="module-note">{localSupport.localEconomyNote}</p> : null}
          {localSupport.supportActions?.some(hasReaderValue) ? (
            <ul className="reader-action-list">
              {localSupport.supportActions.filter(hasReaderValue).map((action) => <li key={action}>{action}</li>)}
            </ul>
          ) : null}
          {hasReaderValue(localSupport.priceCaveat) ? <p className="price-caveat"><IconAlertCircle size={18} stroke={1.7} aria-hidden="true" />{localSupport.priceCaveat}</p> : null}
        </section>
      ) : null}

      {bestTime && (bestTime.seasons?.some(hasReaderValue) || timingNotes.length) ? (
        <section className="reader-module timing-module">
          <span className="eyebrow">{copy.timing}</span>
          {bestTime.seasons?.some(hasReaderValue) ? (
            <div className="reader-card-grid">
              {bestTime.seasons.filter(hasReaderValue).map((season) => (
                <article key={season.when}>{hasReaderValue(season.when) ? <h3>{season.when}</h3> : null}{hasReaderValue(season.note) ? <p>{season.note}</p> : null}</article>
              ))}
            </div>
          ) : null}
          {timingNotes.length ? <p className="module-intro">{timingNotes.join(" · ")}</p> : null}
        </section>
      ) : null}

      {story.combineWith?.length || hasReaderValue(story.combineWithHint) ? (
        <section className="reader-module">
          <span className="eyebrow">{copy.continueNearby}</span>
          <div className="reader-card-grid">
            {story.combineWith.map((item, index) => (
              <article key={`${item.name}-${index}`}>
                <ReaderImage src={item.image} alt={item.name} lang={lang} />
                {hasReaderValue(item.crossBorder) ? <span className="cross-border">{lang === "th" ? "ข้ามไป" : "Across the edge"} · {item.crossBorder}</span> : null}
                {hasReaderValue(item.name) ? <h3>{item.name}</h3> : null}
                {hasReaderValue(item.note) ? <p>{item.note}</p> : null}
                {hasReaderValue(item.travelTime) ? <small>{item.travelTime}</small> : null}
              </article>
            ))}
          </div>
          {hasReaderValue(story.combineWithHint) ? <p className="module-note">{story.combineWithHint}</p> : null}
        </section>
      ) : null}

      {story.faqs?.some((item) => hasReaderValue(item.q) && hasReaderValue(item.a)) ? (
        <section className="reader-module faq-module">
          <span className="eyebrow">{copy.questions}</span>
          <div className="faq-list">
            {story.faqs.filter((item) => hasReaderValue(item.q) && hasReaderValue(item.a)).map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
                <CitationLinks refs={item.sourceRefs} lang={lang} variant="compact" />
              </details>
            ))}
          </div>
        </section>
      ) : null}

      {story.aftertaste ? <div className="aftertaste-block"><p className="aftertaste">{story.aftertaste}</p><CitationLinks refs={story.aftertasteSourceRefs} lang={lang} variant="compact" /></div> : null}
    </>
  );
}

// Turns the visible ledger into a file the reviewer can keep, so "check every
// source" does not mean copying rows out of a web page by hand.
function sourceLedgerCsv(sources, lang) {
  const escape = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const header = ["id", "title", "publisher", "supports", "url", "accessed"];
  const rows = sources.map((source) => [
    source.id,
    text(source.title, lang),
    text(source.publisher, lang),
    text(source.note, lang),
    source.url,
    source.accessed,
  ]);
  return [header, ...rows].map((row) => row.map(escape).join(",")).join("\r\n");
}

function SourceEvidence({ story, lang }) {
  const copy = ui[lang];
  const [showAll, setShowAll] = useState(false);

  // A compact citation can point at row 9 while the card is showing five.
  // Expand first, then let the browser land on the row it was asked for.
  useEffect(() => {
    const openTargetedRow = () => {
      const match = /^#source-(\d+)$/.exec(window.location.hash);
      if (!match) return;
      setShowAll(true);
      window.requestAnimationFrame(() => {
        document.getElementById(`source-${match[1]}`)?.scrollIntoView({ block: "center" });
      });
    };
    openTargetedRow();
    window.addEventListener("hashchange", openTargetedRow);
    return () => window.removeEventListener("hashchange", openTargetedRow);
  }, []);

  if (!hasReaderValue(story.sourceIntro) && !story.sources?.some(hasReaderValue)) return null;
  const ledger = story.sourceLedger || { shown: story.sources?.length || 0, total: story.sources?.length || 0 };
  const everySource = story.allSources?.length ? story.allSources : story.sources;
  const visible = showAll ? everySource : story.sources;
  const withheld = Math.max(0, ledger.total - ledger.shown);
  const countLine = lang === "th"
    ? `แหล่งหลัก ${ledger.shown} จาก ${ledger.total} รายการที่หน้านี้อ้างอิง`
    : `Showing ${ledger.shown} main sources of ${ledger.total} on this page`;
  const downloadLedger = () => {
    const blob = new Blob(["﻿", sourceLedgerCsv(everySource, lang)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `citywiki-sources-${story.slug || "locale"}-${lang}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };
  return (
    <section className="sources-section">
      <span className="eyebrow">{copy.sourceLabel}</span>
      <h2>{copy.sources}</h2>
      {hasReaderValue(story.sourceIntro) ? <p className="module-intro source-intro">{story.sourceIntro}</p> : null}
      {withheld > 0 ? (
        <div className="source-ledger-bar">
          <p className="source-ledger-count">{countLine}</p>
          <div className="source-ledger-actions">
            <button type="button" onClick={() => setShowAll((current) => !current)} aria-expanded={showAll}>
              {showAll
                ? (lang === "th" ? "ย่อกลับเป็นแหล่งหลัก" : "Show main sources only")
                : (lang === "th" ? `ดูทั้งหมด ${ledger.total} แหล่ง` : `See all ${ledger.total} sources`)}
            </button>
            <button type="button" className="is-quiet" onClick={downloadLedger}>
              {lang === "th" ? "ดาวน์โหลดรายการแหล่ง (CSV)" : "Download the source ledger (CSV)"}
            </button>
          </div>
        </div>
      ) : null}
      <div className="source-list">
        {visible.filter(hasReaderValue).map((source, index) => {
          const href = safeExternalUrl(source.url);
          // Anchor target for the compact in-body citations. Numbered by the
          // full ledger, not by what happens to be on screen.
          const ledgerIndex = everySource.findIndex((entry) => entry.id === source.id) + 1;
          const anchorId = ledgerIndex ? `source-${ledgerIndex}` : undefined;
          const detailLine = [
            hasReaderValue(text(source.publisher, lang)) ? text(source.publisher, lang) : null,
            hasReaderValue(text(source.note, lang)) ? text(source.note, lang) : null,
            hasReaderValue(source.accessed) ? `${copy.sourceChecked}: ${source.accessed}` : null,
          ].filter(Boolean).join(" · ");
          const content = <>
            <span>{String(ledgerIndex || index + 1).padStart(2, "0")}</span>
            <div>
              {hasReaderValue(text(source.title, lang)) ? <strong>{text(source.title, lang)}</strong> : null}
              {detailLine ? <small>{detailLine}</small> : null}
            </div>
            {href ? <IconExternalLink size={17} stroke={1.7} /> : <span aria-hidden="true" />}
          </>;
          return href ? (
            <a id={anchorId} key={`${href}-${index}`} href={href} target="_blank" rel="noreferrer">{content}</a>
          ) : (
            <div className="source-row" id={anchorId} key={`${text(source.title, lang)}-${index}`}>{content}</div>
          );
        })}
      </div>
      <p className="source-check">{copy.sourceLiveNote}</p>
    </section>
  );
}

// variant="full" names the source inline and links out. Used where a claim is
// first made and the reader is deciding whether to trust it.
// variant="compact" prints the ledger number and jumps to the row at the foot
// of the page. Used inside the body, where naming the same source on every
// paragraph turned the prose into a bibliography.
function CitationLinks({ refs = [], lang, variant = "full" }) {
  const seen = new Set();
  const linked = refs
    .map((source) => ({ ...source, href: safeExternalUrl(source.url) }))
    .filter((source) => {
      if (!source.href || seen.has(source.href)) return false;
      seen.add(source.href);
      return true;
    });
  if (!linked.length) return null;
  const label = lang === "th" ? "แหล่งอ้างอิงของข้อความนี้" : "Sources for this passage";

  if (variant === "compact") {
    const numbered = linked.filter((source) => source.ledgerIndex);
    // Without a ledger number there is nothing to point at, so keep the link.
    if (!numbered.length) return <CitationLinks refs={refs} lang={lang} variant="full" />;
    return (
      <span className="inline-citations is-compact" aria-label={label}>
        {numbered.map((source) => (
          <a
            key={source.id || source.href}
            href={`#source-${source.ledgerIndex}`}
            title={text(source.title, lang) || text(source.publisher, lang) || source.id}
          >
            {source.ledgerIndex}
          </a>
        ))}
      </span>
    );
  }

  return (
    <span className="inline-citations" aria-label={label}>
      <span>{lang === "th" ? "ตรวจจาก" : "Sources"}</span>
      {linked.map((source) => (
        <a key={source.id || source.href} href={source.href} target="_blank" rel="noreferrer">
          {text(source.title, lang) || text(source.publisher, lang) || source.id}
          <IconExternalLink size={13} stroke={1.8} aria-hidden="true" />
        </a>
      ))}
    </span>
  );
}

function EvidenceItemList({ items = [], lang }) {
  if (!items.length) return null;
  return (
    <ul className="evidence-item-list">
      {items.map((item, index) => (
        <li key={`${item.text}-${index}`}>
          <p>{item.text}</p>
          <CitationLinks refs={item.sourceRefs} lang={lang} variant="compact" />
        </li>
      ))}
    </ul>
  );
}

function ReviewDisclosure({ story, lang, hideScope = false }) {
  const review = story.review;
  const scopeNote = hideScope ? null : review?.scopeNote;
  if (!review || !hasReaderValue([
    scopeNote,
    review.limitations,
  ])) return null;

  const th = lang === "th";
  return (
    <section className="review-disclosure" aria-label={th ? "ข้อควรรู้ก่อนใช้ข้อมูล" : "Before using this page"}>
      <div className="review-disclosure-head">
        <div>
          <span className="eyebrow">{th ? "ก่อนวางแผน" : "Before you plan"}</span>
          <h2>{th ? "ข้อจำกัดที่อาจเปลี่ยนการตัดสินใจ" : "Limits that may change your decision"}</h2>
        </div>
      </div>

      {hasReaderValue(scopeNote) ? <p className="review-scope"><IconAlertCircle size={19} stroke={1.7} aria-hidden="true" />{scopeNote}</p> : null}

      {review.limitations?.length ? (
        <div className="review-limitations">
          <h3>{th ? "ข้อจำกัดของฉบับนี้" : "Limits of this edition"}</h3>
          <ul>{review.limitations.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      ) : null}
    </section>
  );
}

function EvidenceOnlyBody({ story, lang }) {
  const copy = ui[lang];
  const hasEvidence = hasReaderValue(story.sourceIntro) || story.sources?.some(hasReaderValue);
  const pack = story.evidencePack || {};
  return (
    <main id="story" className="story-main evidence-only-main">
      <section className="evidence-pack" aria-label={copy.unresolvedEvidence}>
        <div className="evidence-status-grid">
          {pack.knownItems?.length ? <article><span className="eyebrow">{pack.knownTitle}</span><EvidenceItemList items={pack.knownItems} lang={lang} /></article> : null}
          {pack.reasonItems?.length ? <article><span className="eyebrow">{pack.reasonTitle}</span><EvidenceItemList items={pack.reasonItems} lang={lang} /></article> : null}
          {pack.safeItems?.length ? <article><span className="eyebrow">{pack.safeTitle}</span><EvidenceItemList items={pack.safeItems} lang={lang} /></article> : null}
        </div>
        {pack.questionItems?.length ? (
          <div className="evidence-questions">
            <span className="eyebrow">{pack.questionsTitle}</span>
            <EvidenceItemList items={pack.questionItems} lang={lang} />
          </div>
        ) : null}
        {pack.nextItems?.length ? <div className="evidence-next"><IconArrowRight size={21} stroke={1.7} aria-hidden="true" /><span><strong>{pack.nextTitle}</strong><EvidenceItemList items={pack.nextItems} lang={lang} /></span></div> : null}
      </section>
      <ReviewDisclosure story={story} lang={lang} />
      {hasEvidence ? <SourceEvidence story={story} lang={lang} /> : (
        <section className="sources-section evidence-pending">
          <span className="eyebrow">{copy.sourceLabel}</span>
          <h2>{copy.evidencePendingTitle}</h2>
          <p className="module-intro">{copy.evidencePendingBody}</p>
        </section>
      )}
    </main>
  );
}

export function StoryBody({ story, lang, theme, scopePresentedEarly = false }) {
  const copy = ui[lang];
  const routeInfo = [
    { label: lang === "th" ? "พื้นที่ที่หน้านี้ครอบคลุม" : "Area covered by this page", value: story.routeGuide?.mapNote },
    { label: lang === "th" ? "ข้อความสำหรับคนขับ" : "For a driver", value: story.routeGuide?.driverText },
    { label: lang === "th" ? "เรื่องที่จอดรถ" : "Parking", value: story.routeGuide?.parkingNote },
  ].filter((item) => hasReaderValue(item.value));
  const routeOptions = story.routeGuide?.options?.filter(hasReaderValue) || [];
  const tripSteps = story.trip.steps[lang] || [];
  const showPractical = tripSteps.length
    || routeInfo.length
    || routeOptions.length
    || hasReaderValue(story.routeGuide?.intro)
    || hasReaderValue(text(story.trip.friction, lang));
  return (
    <main id="story" className="story-main">
      <div className={`opening-grid ${story.map ? "" : "has-no-map"}`}>
        <article className="opening-copy">
          <span className="eyebrow">{copy.story}</span>
          {hasReaderValue(text(story.opening.heading, lang)) ? <><h2>{text(story.opening.heading, lang)}</h2><CitationLinks refs={story.opening.headingSourceRefs} lang={lang} variant="compact" /></> : null}
          {(story.opening.paragraphs[lang] || []).map((paragraph, index) => (
            <div className="opening-paragraph" key={`${paragraph.text}-${index}`}>
              <p>{paragraph.text}</p>
              <CitationLinks refs={paragraph.sourceRefs} lang={lang} variant="compact" />
            </div>
          ))}
          {hasReaderValue(story.opening.honestNote) ? <aside className="honest-note"><IconAlertCircle size={20} stroke={1.7} aria-hidden="true" /><p>{story.opening.honestNote}</p></aside> : null}
          {hasReaderValue(story.opening.sourcesLine) ? <p className="story-sources-line">{story.opening.sourcesLine}</p> : null}
        </article>
      </div>

      {story.featureImage ? (
        <figure className="feature-photo">
          <img src={story.featureImage.src} {...responsiveImageProps(story.featureImage.src)} alt={text(story.featureImage.alt, lang)} loading="lazy" />
          <figcaption>
            <a href={story.featureImage.pageUrl} target="_blank" rel="noreferrer">
              {text(story.featureImage.credit, lang)} <IconExternalLink size={12} stroke={1.8} />
            </a>
          </figcaption>
        </figure>
      ) : null}

      {story.chapters.length ? <div className="chapters">
        {story.chapters.map((chapter, index) => (
          <article className="chapter" key={text(chapter.title, "en")}>
            <div className="chapter-number"><span>{copy.chapter}</span><strong>{String(index + 1).padStart(2, "0")}</strong></div>
            <div className="chapter-copy">
              {chapter.kicker ? <span className="chapter-kicker">{chapter.kicker}</span> : null}
              <h2>{text(chapter.title, lang)}</h2>
              <ReaderImage src={chapter.image} alt={text(chapter.title, lang)} lang={lang} className="chapter-image" />
              {(story.figures || []).filter((figure) => figure.afterChapterId === chapter.chapterId).map((figure) => (
                <StoryFigure figure={figure} lang={lang} key={figure.pageUrl} />
              ))}
              {hasReaderValue(chapter.headline) ? <p className="chapter-headline">{text(chapter.headline, lang)}</p> : null}
              {hasReaderValue(chapter.body) ? <p>{text(chapter.body, lang)}</p> : null}
              {hasReaderValue([chapter.duration, chapter.price]) ? (
                <dl className="chapter-meta">
                  {hasReaderValue(chapter.duration) ? <div><dt>{lang === "th" ? "ใช้เวลา" : "Time"}</dt><dd>{chapter.duration}</dd></div> : null}
                  {hasReaderValue(chapter.price) ? <div><dt>{lang === "th" ? "ราคา" : "Price"}</dt><dd>{chapter.price}{chapter.searchType === "price" ? <small>{lang === "th" ? "ตรวจราคาล่าสุดก่อนเดินทาง" : "Recheck the live price"}</small> : null}</dd></div> : null}
                </dl>
              ) : null}
              {chapter.sourceRefs?.length ? <div className="chapter-note"><strong>{lang === "th" ? "หลักฐานที่รองรับ" : "What supports this"}</strong><CitationLinks refs={chapter.sourceRefs} lang={lang} variant="compact" /></div> : null}
              {hasReaderValue(chapter.respectNote) ? <p className="chapter-note is-respect"><IconHeart size={17} stroke={1.7} aria-hidden="true" />{chapter.respectNote}</p> : null}
            </div>
          </article>
        ))}
      </div> : null}

      {showPractical ? <section className="practical-section">
        <div className="practical-head">
          <span className="eyebrow">{lang === "th" ? "วางแผนแบบยืดหยุ่น" : "Plan with room to adapt"}</span>
          <h2>{lang === "th" ? "ลำดับที่ปรับตามสภาพจริงได้" : "A visit outline you can adapt on the day"}</h2>
          {hasReaderValue(story.routeGuide?.intro) ? <p className="route-intro">{story.routeGuide.intro}<CitationLinks refs={story.routeGuide.introSourceRefs} lang={lang} variant="compact" /></p> : null}
          <p className="route-evidence-note">{copy.routeEvidenceNote}</p>
        </div>
        <div className="practical-body">
          {tripSteps.length ? <ol className="trip-steps">
            {tripSteps.map((step, index) => (
              <li key={step.id || step.text || step}><span>{index + 1}</span><div className="trip-step-copy"><p>{typeof step === "string" ? step : step.text}</p><CitationLinks refs={step.sourceRefs} lang={lang} variant="compact" /></div></li>
            ))}
          </ol> : null}
          {routeInfo.length ? <dl className="route-info-list">
            {routeInfo.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}
          </dl> : null}
        </div>
        {routeOptions.length ? <div className="route-option-grid">
          {routeOptions.map((option, index) => (
            <article key={`${option.title}-${index}`}>
              {hasReaderValue(option.kicker) ? <span>{option.kicker}</span> : null}
              {hasReaderValue(option.title) ? <h3>{option.title}</h3> : null}
              {hasReaderValue(option.note) ? <p>{option.note}</p> : null}
              <CitationLinks refs={option.sourceRefs} lang={lang} variant="compact" />
            </article>
          ))}
        </div> : null}
        {hasReaderValue(text(story.trip.friction, lang)) ? <div className="friction-note">
          <IconAlertCircle size={25} stroke={1.6} aria-hidden="true" />
          <div><h3>{copy.friction}</h3><p>{text(story.trip.friction, lang)}</p><CitationLinks refs={story.trip.frictionSourceRefs} lang={lang} variant="compact" /></div>
        </div> : null}
      </section> : null}

      {story.respect?.length ? <section className="respect-section">
        <span className="eyebrow">{copy.guestLabel}</span>
        <h2>{copy.respect}</h2>
        <div className="respect-grid">
          {story.respect.map((item) => (
            <article key={text(item.title, "en")}>
              <IconHeart size={21} stroke={1.6} aria-hidden="true" />
              {hasReaderValue(text(item.title, lang)) ? <h3>{text(item.title, lang)}</h3> : null}
              {hasReaderValue(text(item.body, lang)) ? <p>{text(item.body, lang)}</p> : null}
              <CitationLinks refs={item.sourceRefs} lang={lang} variant="compact" />
            </article>
          ))}
        </div>
      </section> : null}

      <ReaderModules story={story} lang={lang} />

      <ReviewDisclosure story={story} lang={lang} hideScope={scopePresentedEarly} />

      <SourceEvidence story={story} lang={lang} />
    </main>
  );
}

function DraftPage({ area, lang, onFeatured, onOpenAreas }) {
  const copy = ui[lang];
  return (
    <main id="story" className="draft-page">
      <div className="draft-card">
        <span className="eyebrow">Bangkok 100 · {String(area.rank).padStart(2, "0")}</span>
        <h1 id="page-title" tabIndex={-1}>{lang === "th" ? area.nameTh : area.nameEn}</h1>
        <p className="draft-alias">{lang === "th" ? area.nameEn : area.nameTh}</p>
        <div className="draft-rule" />
        <h2>{copy.draftTitle}</h2>
        <p>{copy.draftBody}</p>
        <div className="draft-actions">
          <button className="primary-button" type="button" onClick={onOpenAreas}>{copy.changeArea}<IconMap size={18} stroke={1.7} /></button>
          <button className="secondary-button" type="button" onClick={onFeatured}>{copy.backToFeatured}<IconArrowRight size={18} stroke={1.7} /></button>
        </div>
      </div>
    </main>
  );
}

function LanguageUnavailablePage({ area, lang, onThai, onOpenAreas }) {
  const copy = ui[lang];
  return (
    <main id="story" className="draft-page">
      <div className="draft-card">
        <span className="eyebrow">Bangkok 100 · {String(area.rank).padStart(2, "0")}</span>
        <h1 id="page-title" tabIndex={-1}>{lang === "th" ? area.nameTh : area.nameEn}</h1>
        <p className="draft-alias">{lang === "th" ? area.nameEn : area.nameTh}</p>
        <div className="draft-rule" />
        <h2>{lang === "th" ? "เนื้อหาชุดนี้มีภาษาไทยเท่านั้น" : "This review prototype is currently available in Thai only."}</h2>
        <p>{lang === "th"
          ? "ฉบับภาษาอังกฤษยังไม่ได้รับการเขียนและตรวจทาน จึงไม่แสดงคำแปลอัตโนมัติแทนเนื้อหาจริง"
          : "The English edition has not been written and reviewed, so the site will not substitute an automatic translation."}</p>
        <div className="draft-actions">
          <button className="primary-button" type="button" onClick={onThai}>{lang === "th" ? "อ่านภาษาไทย" : "Read in Thai"}<IconArrowRight size={18} stroke={1.7} /></button>
          <button className="secondary-button" type="button" onClick={onOpenAreas}>{copy.changeArea}<IconMap size={18} stroke={1.7} /></button>
        </div>
      </div>
    </main>
  );
}

function PageLoadError({ area, lang, onOpenAreas, releaseError = false, onRetry }) {
  const copy = ui[lang];
  return (
    <main id="story" className="draft-page">
      <div className="draft-card">
        <span className="eyebrow">{releaseError ? "CityWiki · Bangkok 100" : `Bangkok 100 · ${String(area.rank).padStart(2, "0")}`}</span>
        <h1 id="page-title" tabIndex={-1}>{releaseError ? "CityWiki" : lang === "th" ? area.nameTh : area.nameEn}</h1>
        <div className="draft-rule" />
        <h2>{releaseError ? copy.releaseLoadErrorTitle : copy.pageLoadErrorTitle}</h2>
        <p>{releaseError ? copy.releaseLoadErrorBody : copy.pageLoadErrorBody}</p>
        {releaseError ? (
          <button className="primary-button" type="button" onClick={onRetry}>{copy.retry}<IconArrowRight size={18} stroke={1.7} /></button>
        ) : (
          <button className="primary-button" type="button" onClick={onOpenAreas}>{copy.changeArea}<IconMap size={18} stroke={1.7} /></button>
        )}
      </div>
    </main>
  );
}

function Footer({ lang, onOpenAreas }) {
  return (
    <footer className="site-footer">
      <a className="footer-brand" href={collectionHref()}>CityWiki <small>by Landometer</small></a>
      <p>{lang === "th" ? "เรื่องเล่าของสถานที่ สำหรับคนที่อยากเข้าใจเมืองก่อนออกเดิน" : "Place stories for people who want to understand a city before stepping into it."}</p>
      <button className="quiet-action" type="button" onClick={onOpenAreas}><IconList size={17} stroke={1.8} />{ui[lang].allAreas}</button>
    </footer>
  );
}

function upsertMeta(selector, attributes, content) {
  let node = document.head.querySelector(selector);
  if (!node) {
    node = document.createElement("meta");
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    document.head.append(node);
  }
  node.setAttribute("content", content);
}

function removeMeta(selector) {
  document.head.querySelector(selector)?.remove();
}

function conciseDescription(value, fallback) {
  const normalized = String(value || fallback || "").replace(/\s+/g, " ").trim();
  return normalized.length > 190 ? `${normalized.slice(0, 187).trimEnd()}…` : normalized;
}

function syncDiscoveryMetadata(area, story, lang) {
  const pageName = lang === "th" ? area.nameTh : area.nameEn;
  const publicOrigin = window.location.origin === "null" ? "https://montri-th.github.io" : window.location.origin;
  const canonical = new URL(siteAreaHref(area.slug, "th", import.meta.env.BASE_URL), publicOrigin).href;
  const collection = new URL(siteCollectionHref(import.meta.env.BASE_URL), publicOrigin).href;
  const status = localizedPrototypeStatus(area, lang);
  const description = conciseDescription(story?.quickAnswer || story?.thesis, status.message);
  const indexable = !isStandalone() && lang === "th" && area.indexPolicy === "index" && area.publicationAuthorized === true;

  document.title = `${pageName} — CityWiki by Landometer`;
  upsertMeta('meta[name="description"]', { name: "description" }, description);
  upsertMeta('meta[name="robots"]', { name: "robots" }, indexable ? "index,follow" : "noindex,nofollow,noarchive");
  let canonicalNode = document.head.querySelector('link[rel="canonical"]');
  if (!canonicalNode) {
    canonicalNode = document.createElement("link");
    canonicalNode.rel = "canonical";
    document.head.append(canonicalNode);
  }
  canonicalNode.href = canonical;

  if (indexable) {
    upsertMeta('meta[property="og:title"]', { property: "og:title" }, document.title);
    upsertMeta('meta[property="og:description"]', { property: "og:description" }, description);
    upsertMeta('meta[property="og:type"]', { property: "og:type" }, "article");
    upsertMeta('meta[property="og:url"]', { property: "og:url" }, canonical);
    upsertMeta('meta[property="og:site_name"]', { property: "og:site_name" }, "CityWiki by Landometer");
    upsertMeta('meta[property="og:locale"]', { property: "og:locale" }, "th_TH");
    upsertMeta('meta[name="twitter:card"]', { name: "twitter:card" }, "summary");
    upsertMeta('meta[name="twitter:title"]', { name: "twitter:title" }, document.title);
    upsertMeta('meta[name="twitter:description"]', { name: "twitter:description" }, description);
    let structuredData = document.getElementById("citywiki-structured-data");
    if (!structuredData) {
      structuredData = document.createElement("script");
      structuredData.id = "citywiki-structured-data";
      structuredData.type = "application/ld+json";
      document.head.append(structuredData);
    }
    structuredData.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: pageName,
      description,
      url: canonical,
      inLanguage: "th",
      isPartOf: { "@type": "WebSite", name: "CityWiki by Landometer", url: collection },
    });
  } else {
    for (const selector of [
      'meta[property="og:title"]', 'meta[property="og:description"]', 'meta[property="og:type"]',
      'meta[property="og:url"]', 'meta[property="og:site_name"]', 'meta[property="og:locale"]',
      'meta[name="twitter:card"]', 'meta[name="twitter:title"]', 'meta[name="twitter:description"]',
    ]) removeMeta(selector);
    document.getElementById("citywiki-structured-data")?.remove();
  }
}

export default function App({ bootstrap = null }) {
  const initial = useMemo(() => {
    const runtime = readInitialState();
    return bootstrap?.initial?.slug ? { ...runtime, slug: bootstrap.initial.slug } : runtime;
  }, [bootstrap]);
  const initialManifest = bootstrap?.manifest || null;
  const initialAreas = useMemo(() => {
    const entries = initialManifest?.locales || initialManifest?.areas || [];
    return entries.map((area) => normalizeReleaseLocale(area, initialManifest.releaseId));
  }, [initialManifest]);
  const initialArea = initialAreas.find((area) => area.slug === initial.slug);
  const initialStory = initialArea && bootstrap?.document && initial.lang === "th"
    ? outputDocumentToStory({
        document: bootstrap.document,
        mapDocument: null,
        mediaAssets: initialManifest?.mediaAssets || [],
        language: "th",
        resolveAssetUrl: sitePath,
        entry: {
          ...initialArea,
          name: { th: initialArea.nameTh, en: initialArea.nameEn },
          releaseId: initialManifest.releaseId,
        },
      })
    : null;
  const [lang, setLang] = useState(initial.lang === "en" ? "en" : "th");
  const [themePreference, setThemePreference] = useState(initial.themePreference);
  const [prefersDark, setPrefersDark] = useState(() => window.matchMedia?.("(prefers-color-scheme: dark)").matches || false);
  const theme = resolveTheme(themePreference, prefersDark);
  const [activeSlug, setActiveSlug] = useState(initial.slug);
  const [areas, setAreas] = useState(initialAreas);
  const [manifest, setManifest] = useState(initialManifest);
  const [story, setStory] = useState(initialStory);
  const [storyLoading, setStoryLoading] = useState(false);
  const [storyError, setStoryError] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(!initialManifest);
  const [manifestError, setManifestError] = useState(false);
  const areaButtonRef = useRef(null);
  const storyCacheRef = useRef(new Map());
  const focusHeadingRef = useRef(false);
  if (initialStory && !storyCacheRef.current.size) {
    storyCacheRef.current.set(`${initialArea.localeId}:th`, initialStory);
  }

  useEffect(() => {
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!media) return undefined;
    const onChange = (event) => setPrefersDark(event.matches);
    setPrefersDark(media.matches);
    media.addEventListener?.("change", onChange);
    return () => media.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    if (initialManifest) return undefined;
    let cancelled = false;
    fetch(sitePath("/data/release-manifest.json"))
      .then((response) => {
        if (!response.ok) throw new Error(`Release manifest load failed: ${response.status}`);
        return response.json();
      })
      .then((payload) => {
        if (cancelled) return;
        if (payload.schemaVersion !== "citywiki-adaptive-public-manifest-v2") {
          throw new Error("Unsupported CityWiki public manifest schema");
        }
        const entries = payload.locales || payload.areas || [];
        if (entries.length !== 100) throw new Error("CityWiki public manifest must contain 100 locales");
        const nextAreas = entries.map((area) => normalizeReleaseLocale(area, payload.releaseId));
        setManifest(payload);
        setAreas(nextAreas);
        setManifestError(false);
        if (!nextAreas.some((area) => area.slug === initial.slug)) {
          setActiveSlug(payload.defaultArea || nextAreas[0]?.slug || "sao-chingcha");
        }
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setManifestError(true);
          setLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, [initial.slug, initialManifest]);

  useEffect(() => {
    const area = areas.find((candidate) => candidate.slug === activeSlug);
    if (!area) {
      setStory(null);
      setStoryLoading(false);
      setStoryError(false);
      return undefined;
    }
    const documentPath = area.documents?.[lang];
    if (!documentPath) {
      setStory(null);
      setStoryLoading(false);
      setStoryError(false);
      return undefined;
    }
    const cacheKey = `${area.localeId}:${lang}`;
    const cached = storyCacheRef.current.get(cacheKey);
    if (cached) {
      setStory(cached);
      setStoryLoading(false);
      setStoryError(false);
      return undefined;
    }
    const controller = new AbortController();
    setStory(null);
    setStoryLoading(true);
    setStoryError(false);
    Promise.all([
      fetch(sitePath(documentPath), { signal: controller.signal }).then((response) => {
        if (!response.ok) throw new Error(`Reader document load failed: ${response.status}`);
        return response.json();
      }),
      area.mapPath
        ? fetch(sitePath(area.mapPath), { signal: controller.signal }).then((response) => {
            if (!response.ok) throw new Error(`Reviewed map load failed: ${response.status}`);
            return response.json();
          })
        : Promise.resolve(null),
    ])
      .then(([document, mapDocument]) => {
        const nextStory = outputDocumentToStory({
          document,
          mapDocument,
          mediaAssets: manifest?.mediaAssets || [],
          language: lang,
          resolveAssetUrl: sitePath,
          entry: {
            ...area,
            name: { th: area.nameTh, en: area.nameEn },
            releaseId: manifest?.releaseId,
          },
        });
        storyCacheRef.current.set(cacheKey, nextStory);
        setStory(nextStory);
        setStoryLoading(false);
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        setStory(null);
        setStoryLoading(false);
        setStoryError(true);
      });
    return () => controller.abort();
  }, [activeSlug, areas, lang, manifest?.mediaAssets, manifest?.releaseId]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = lang;
    try {
      if (themePreference === "system") {
        window.localStorage.removeItem(THEME_PREFERENCE_STORAGE_KEY);
      } else {
        window.localStorage.setItem(THEME_PREFERENCE_STORAGE_KEY, themePreference);
      }
      window.localStorage.setItem("citywiki-lang", lang);
    } catch {
      // The reader still works when browser storage is unavailable.
    }
    updateAddress(activeSlug, lang);
  }, [activeSlug, lang, theme, themePreference]);

  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const nextSlug = params.get("area") || areaSlugFromPath(window.location.pathname, import.meta.env.BASE_URL);
      if (nextSlug && areas.some((area) => area.slug === nextSlug)) {
        focusHeadingRef.current = true;
        setActiveSlug(nextSlug);
      }
      setLang(params.get("lang") === "en" ? "en" : "th");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [areas]);

  const activeArea = areas.find((area) => area.slug === activeSlug) || {
    rank: 1,
    slug: manifest?.defaultArea || "sao-chingcha",
    nameTh: "เสาชิงช้า",
    nameEn: "Sao Chingcha",
    rendererVariant: "source_limited",
    documents: { th: null, en: null },
  };
  const languageUnavailable = Boolean(activeArea.documents?.th || activeArea.documents?.en)
    && !isAreaReadable(activeArea, lang);
  const localeBoundary = activeArea.boundaryPath
    ? (
      <ErrorBoundary key={`boundary-${activeArea.localeId}`} label="locale-boundary" variant="section" lang={lang}>
        <LocaleBoundary key={activeArea.localeId} area={activeArea} lang={lang} theme={theme} resolvePath={sitePath} />
      </ErrorBoundary>
    )
    : null;
  const readerLayout = readerLayoutForStory(story);

  useEffect(() => {
    syncDiscoveryMetadata(activeArea, story, lang);
  }, [activeArea, lang, story]);

  useEffect(() => {
    if (!focusHeadingRef.current || storyLoading || loading) return;
    focusHeadingRef.current = false;
    window.requestAnimationFrame(() => document.getElementById("page-title")?.focus());
  }, [activeSlug, loading, story, storyLoading]);

  function selectArea(slug) {
    if (slug === activeSlug) {
      setDrawerOpen(false);
      return;
    }
    updateAddress(slug, lang, "push");
    focusHeadingRef.current = true;
    setActiveSlug(slug);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleTheme() {
    setThemePreference(nextThemeOverride(theme));
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#story">{ui[lang].skipToStory}</a>
      <Header
        lang={lang}
        theme={theme}
        areasOpen={drawerOpen}
        areaButtonRef={areaButtonRef}
        onLanguage={setLang}
        onTheme={toggleTheme}
        onOpenAreas={() => setDrawerOpen(true)}
      />
      <GlobalPrototypeBanner lang={lang} />
      {loading || storyLoading ? (
        <main className="loading-page" aria-live="polite"><span className="loading-mark" />CityWiki</main>
      ) : manifestError ? (
        <PageLoadError area={activeArea} lang={lang} releaseError onRetry={() => window.location.reload()} />
      ) : storyError ? (
        <PageLoadError area={activeArea} lang={lang} onOpenAreas={() => setDrawerOpen(true)} />
      ) : languageUnavailable ? (
        <>
          <PrototypeStatusBanner area={activeArea} lang={lang} />
          <LanguageUnavailablePage
            area={activeArea}
            lang={lang}
            onThai={() => setLang("th")}
            onOpenAreas={() => setDrawerOpen(true)}
          />
          {localeBoundary}
        </>
      ) : story ? (
        <>
          {isEvidenceOnlyVariant(activeArea.rendererVariant) ? (
            <>
              <WorkbenchHeader story={story} area={activeArea} lang={lang} />
              <EvidenceOnlyBody story={story} lang={lang} />
              <ReviewActions area={activeArea} lang={lang} />
              {localeBoundary}
            </>
          ) : (
            <>
              {/* The place comes first. The page-level caveat sits under the
                  quick answer, next to the decision it actually qualifies,
                  rather than between the reader and the story. The release
                  banner above already says this is a review prototype. */}
              {story.hero ? <Hero story={story} lang={lang} /> : <TextHero story={story} lang={lang} />}
              <QuickAnswer story={story} lang={lang} showScope={readerLayout.scopeBeforeQuickAnswer} />
              <PrototypeStatusBanner area={activeArea} lang={lang} />
              <StoryBody story={story} lang={lang} theme={theme} scopePresentedEarly={readerLayout.scopeBeforeQuickAnswer} />
              {localeBoundary}
              <ReviewActions area={activeArea} lang={lang} />
            </>
          )}
        </>
      ) : (
        <DraftPage area={activeArea} lang={lang} onFeatured={() => selectArea(manifest?.defaultArea || "sao-chingcha")} onOpenAreas={() => setDrawerOpen(true)} />
      )}
      <Footer lang={lang} onOpenAreas={() => setDrawerOpen(true)} />
      <AreaDrawer
        open={drawerOpen}
        areas={areas}
        activeSlug={activeSlug}
        lang={lang}
        theme={theme}
        onTheme={toggleTheme}
        onClose={() => setDrawerOpen(false)}
        onSelect={selectArea}
      />
    </div>
  );
}
