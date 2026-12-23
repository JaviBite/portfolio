"use client";

import { ReactNode, useState } from "react";
import { useLocale } from "@/i18n/LocaleContext";
import { useData } from "@/lib/useData";

export const projectLinks: Record<string, string[]> = {
  "Turing Challenge": ["turing-rag-medical"],
  ETIQMEDIA: ["logistics-wurth", "biometric-id"],
};

// How much of a role's description is shown. The user cycles through these on the
// web CV by clicking the toggle: cut (truncated) → full → summary → empty → cut…
// The button always advertises the NEXT state, so it's clear what one more click does.
export type RoleState = "cut" | "full" | "summary" | "empty";

// The non-default per-role states chosen on the web CV are persisted here so the
// print/PDF page (a separate window, same origin) can mirror the exact same layout.
// Roles left at their default (see buildCycle) are absent from the map.
const ROLE_STATES_KEY = "cv:roleStates";

// Stable, locale-independent identity for a role: company + its start date.
export function roleStorageKey(company: string, start: string): string {
  return `${company}__${start}`;
}

export function readRoleStates(): Record<string, RoleState> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(ROLE_STATES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, RoleState>) : {};
  } catch {
    return {};
  }
}

function writeRoleState(key: string, state: RoleState, isDefault: boolean) {
  if (typeof window === "undefined") return;
  try {
    const map = readRoleStates();
    // Default state == "untouched": drop the entry so the print page treats the
    // role exactly like one the user never cycled (default view).
    if (isDefault) delete map[key];
    else map[key] = state;
    window.localStorage.setItem(ROLE_STATES_KEY, JSON.stringify(map));
  } catch {
    /* localStorage unavailable (private mode, etc.) — the choice just won't persist */
  }
}

// The ordered cycle of states available for a role. "cut" only exists when the
// description is long enough to truncate; "summary" only when one was authored.
// The first entry is the default (what an untouched role shows).
function buildCycle(needsTruncate: boolean, hasSummary: boolean): RoleState[] {
  const cycle: RoleState[] = [];
  if (needsTruncate) cycle.push("cut");
  cycle.push("full");
  if (hasSummary) cycle.push("summary");
  cycle.push("empty");
  return cycle;
}

// Wraps its children in a link to the company website when one exists, otherwise
// renders them untouched. Keeps the original colour (the title/logo look the same)
// and just adds a pointer cursor to signal it's clickable.
function MaybeLink({
  href,
  company,
  children,
}: {
  href?: string;
  company: string;
  children: ReactNode;
}) {
  const { locale } = useLocale();
  if (!href) return <>{children}</>;
  const label = (locale === "en" ? "Visit " : "Visitar ") + company;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={label}
      aria-label={label}
    >
      {children}
    </a>
  );
}

interface ExperienceSectionProps {
  experience: Array<{
    company: string;
    logo?: string;
    website?: string;
    roles: Array<{
      role: { es: string; en: string } | string;
      start: string;
      end?: { es: string; en: string } | string | null;
      current?: boolean;
      description: { es: string; en: string } | string;
      summary?: { es: string; en: string } | string;
      highlights?: string[];
      stack: string[];
      location?: string;
      workMode?: string;
    }>;
  }>;
  variant?: "compact" | "full" | "custom";
  // Print only: the per-role display state (see RoleState) chosen on the web CV,
  // keyed by roleStorageKey. Absent roles fall back to the default view.
  roleStates?: Record<string, RoleState>;
  messages?: { cv?: Record<string, string> };
}

interface CycleLabels {
  readMore: string;
  summary: string;
  empty: string;
  read: string;
}

// The toggle always names the NEXT state. "Leer" is the wrap-around back to the
// start (from "empty"); the others describe the state the click moves to.
function transitionLabel(current: RoleState, next: RoleState, labels: CycleLabels): string {
  if (current === "empty") return labels.read;
  if (next === "full") return `${labels.readMore}…`;
  if (next === "summary") return labels.summary;
  if (next === "empty") return labels.empty;
  return labels.read;
}

const CHAR_LIMIT = 240;

// Maps "Mes Año" labels (the format used in data.json) to a month index.
// Both Spanish and English month names are accepted so the parser keeps working
// regardless of which locale string is passed in.
const MONTH_INDEX: Record<string, number> = {
  enero: 0, january: 0,
  febrero: 1, february: 1,
  marzo: 2, march: 2,
  abril: 3, april: 3,
  mayo: 4, may: 4,
  junio: 5, june: 5,
  julio: 6, july: 6,
  agosto: 7, august: 7,
  septiembre: 8, setiembre: 8, september: 8,
  octubre: 9, october: 9,
  noviembre: 10, november: 10,
  diciembre: 11, december: 11,
};

function parseMonthYear(value: string): { year: number; month: number } | null {
  const match = value.trim().toLowerCase().match(/^([a-záéíóúñ]+)\s+(\d{4})$/);
  if (!match) return null;
  const month = MONTH_INDEX[match[1]];
  if (month === undefined) return null;
  return { year: Number(match[2]), month };
}

// Inclusive tenure between two "Mes Año" labels (e.g. "Febrero 2022" → "Enero 2026").
// A null/absent end means "until now". Returns "" if a date can't be parsed.
function formatDuration(start: string, end: string | null | undefined, locale: string): string {
  const from = parseMonthYear(start);
  if (!from) return "";
  let toYear: number;
  let toMonth: number;
  if (end) {
    const to = parseMonthYear(end);
    if (!to) return "";
    toYear = to.year;
    toMonth = to.month;
  } else {
    const now = new Date();
    toYear = now.getFullYear();
    toMonth = now.getMonth();
  }
  let months = (toYear - from.year) * 12 + (toMonth - from.month) + 1;
  if (months < 1) months = 1;
  const years = Math.floor(months / 12);
  const rem = months % 12;
  const isEs = locale !== "en";
  const yWord = isEs ? (years === 1 ? "año" : "años") : years === 1 ? "year" : "years";
  const mWord = isEs ? (rem === 1 ? "mes" : "meses") : rem === 1 ? "month" : "months";
  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ${yWord}`);
  if (rem > 0) parts.push(`${rem} ${mWord}`);
  if (parts.length === 0) parts.push(isEs ? "1 mes" : "1 month");
  return parts.join(isEs ? " y " : " ");
}

// start/end may be a plain string or a {es,en} object; tenure is always parsed
// from the Spanish label since MONTH_INDEX covers both.
function rawDate(value: { es: string; en: string } | string | null | undefined): string | null {
  if (value == null) return null;
  return typeof value === "string" ? value : value.es;
}

// Bullets are authored with a " - " marker (space-dash-space). A description like
// "Intro. - Punto uno. - Punto dos." becomes a lead paragraph + a bullet list.
// The marker is unambiguous: hyphenated words (on-edge, multi-agente) have no
// surrounding spaces, and date ranges use an en-dash (–), not a hyphen.
const BULLET_SPLIT = /\s+-\s+/;

function parseDescription(text: string): { lead: string; bullets: string[] } {
  const trimmed = text.trim();
  // A leading "- " marks a first bullet with no lead paragraph.
  const normalized = trimmed.startsWith("- ") ? ` ${trimmed}` : trimmed;
  const segments = normalized
    .split(BULLET_SPLIT)
    .map((s) => s.trim())
    .filter((s, i) => s.length > 0 || i === 0);
  if (segments.length <= 1) return { lead: trimmed, bullets: [] };
  const [lead, ...bullets] = segments;
  return { lead, bullets: bullets.filter(Boolean) };
}

export function cvDate(value: string, locale: string) {
  const date = parseMonthYear(value);
  if (!date) return value;
  const month = new Intl.DateTimeFormat(locale, { month: "short" })
    .format(new Date(date.year, date.month, 1));
  return month + " " + date.year;
}

function RoleDescription({ text, summary, highlights = [], roleKey, labels, printState, variant, hydrated }: {
  text: string;
  summary: string;
  highlights?: string[];
  roleKey: string;
  labels: CycleLabels;
  hydrated: boolean;
  printState?: RoleState;
  variant?: ExperienceSectionProps["variant"];
}) {
  const { lead, bullets } = parseDescription(text);
  const cycle = buildCycle(text.length > CHAR_LIMIT, !!summary);
  const [chosen, setChosen] = useState<RoleState | undefined>(() =>
    !variant && hydrated ? readRoleStates()[roleKey] : undefined
  );

  if (!text && !summary) return null;
  // Match literal terms (including C++), preferring the longest at each position.
  const terms = highlights.filter(term => term.trim())
    .sort((a, b) => b.length - a.length)
    .map(term => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = terms.length ? new RegExp("(" + terms.join("|") + ")", "g") : null;
  function emphasize(value: string) {
    if (!pattern) return value;
    return value.split(pattern).map((part, i) => i % 2
      ? <strong key={i} className={/^\d+x\s/.test(part) ? "speedup" : undefined}>{part}</strong>
      : part);
  }

  const preferred = variant === "custom" ? printState : chosen;
  const state = variant === "full" ? "full"
    : variant === "compact" ? (summary ? "summary" : "cut")
    : preferred && cycle.includes(preferred) ? preferred : cycle[0];
  const next = cycle[(cycle.indexOf(state) + 1) % cycle.length];
  const visible = state === "cut" ? bullets.slice(0, 1) : bullets;
  const intro = state === "cut" && !bullets.length && lead.length > CHAR_LIMIT
    ? lead.slice(0, CHAR_LIMIT).replace(/\s+\S*$/, "") + "…" : lead;
  return (
    <div className="role-text">
      {state === "summary" && <p>{emphasize(summary)}</p>}
      {(state === "cut" || state === "full") && <>
        {intro && <p>{emphasize(intro)}</p>}
        {visible.length > 0 && <ul>{visible.map((point, i) => <li key={i}>{emphasize(point)}</li>)}</ul>}
      </>}
      {!variant && <button className="no-print" type="button" onClick={() => {
        setChosen(next);
        writeRoleState(roleKey, next, next === cycle[0]);
      }}>{transitionLabel(state, next, labels)}</button>}
    </div>
  );
}

export function ExperienceSection({ experience, variant, roleStates, messages }: ExperienceSectionProps) {
  const { locale } = useLocale();
  const { projects: portfolio } = useData();
  const t = messages?.cv;
  const labels = {
    readMore: t?.read_more || "Leer más",
    summary: t?.summary || "Resumen",
    empty: t?.empty || "Ocultar",
    read: t?.read || "Leer",
  };
  const getText = (value?: string | { es: string; en: string } | null) =>
    typeof value === "string" ? value : value?.[locale] || "";
  function roleDetails(start: string, end: string | null, location?: string, workMode?: string) {
    const period = cvDate(start, locale) + " – " + (end ? cvDate(end, locale) : t?.present || "Presente");
    const duration = !variant && formatDuration(start, end, locale);
    const workplace = [location, workMode].filter(Boolean).join(" · ");
    return (
      <p className="role-date">
        <span>{period}{duration && <span className="no-print role-duration"> · {duration}</span>}</span>
        {workplace && <span className="work-location"><span className="work-separator"> · </span>{workplace}</span>}
      </p>
    );
  }

  return (
    <section className="career">
      <h2>{t?.experience || "Experiencia"}</h2>
      {experience.map(({ company, logo, website, roles }) => {
        const multiple = roles.length > 1;
        const sharedLocation = multiple && roles.every(r => r.location === roles[0].location);
        const sharedMode = multiple && roles.every(r => r.workMode === roles[0].workMode);
        const start = roles[roles.length - 1].start;
        const end = rawDate(roles[0].end);
        const projects = projectLinks[company] || [];
        const employer = <MaybeLink href={website} company={company}>
          {company}{website && <span aria-hidden className="no-print"> ↗</span>}
        </MaybeLink>;
        return (
          <article className="employer" key={company}>
            <div className="company-logo">
              <MaybeLink href={website} company={company}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {logo ? <img src={logo} alt={company} /> : company[0]}
              </MaybeLink>
            </div>
            <div>
              {multiple && <>
                <h3>{employer}</h3>
                {roleDetails(start, end, sharedLocation ? roles[0].location : undefined, sharedMode ? roles[0].workMode : undefined)}
              </>}
              {roles.map((role, i) => {
                const key = roleStorageKey(company, role.start);
                const until = rawDate(role.end);
                const project = portfolio.find(p => p.id === projects[i]);
                return (
                  <div key={key} className={multiple ? "subrole" : "single-role"}>
                    {multiple ? <h4>{getText(role.role)}</h4> : <>
                      <h3>{getText(role.role).replace(" | ", "\u00a0| ")}</h3>
                      <div className="company-name">{employer}</div>
                    </>}
                    {roleDetails(role.start, until, sharedLocation ? undefined : role.location, sharedMode ? undefined : role.workMode)}
                    <RoleDescription key={locale + Boolean(t)} hydrated={Boolean(t)} text={getText(role.description)} summary={getText(role.summary)}
                      highlights={role.highlights}
                      roleKey={key} labels={labels} printState={roleStates?.[key]} variant={variant} />
                    {(!variant || variant === "full") && <div className="keywords">
                      {role.stack.slice(0, variant === "full" ? undefined : 5).map(word =>
                        <span key={word}>{word}</span>)}
                      {!variant && project && <a href={"/projects/#" + project.id}>{project.client} ↗</a>}
                    </div>}
                  </div>
                );
              })}
            </div>
          </article>
        );
      })}
    </section>
  );
}
