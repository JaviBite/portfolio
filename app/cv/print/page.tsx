"use client";

import { useEffect, useRef, useState } from "react";
import { CVHeader, CVSidebar } from "@/components/CVLayout";
import { ExperienceSection, readRoleStates } from "@/components/ExperienceSection";
import { useLocale } from "@/i18n/LocaleContext";
import { useData } from "@/lib/useData";
import "../cv.css";
import "./print.css";

type Variant = "compact" | "full" | "custom";

// A4 minus two 12 mm margins and 2 mm for print rounding, in CSS pixels.
const PAGE_HEIGHT = (297 - 2 * 12 - 2) * 96 / 25.4;

export default function CVPrintPage() {
  const { messages } = useLocale();
  return messages.cv ? <PrintDocument /> : null;
}

// Locale messages are loaded in the browser, so URL and storage are available here.
function PrintDocument() {
  const { experience, profile } = useData();
  const { locale, messages } = useLocale();
  const [options] = useState(() => {
    const params = new URLSearchParams(location.search);
    const mode = params.get("mode");
    const variant: Variant = mode === "full" || mode === "custom" ? mode : "compact";
    return { variant, states: readRoleStates(), autoPrint: params.get("print") === "1" };
  });
  const { variant, states } = options;
  const firstSheet = useRef<HTMLDivElement>(null);
  const [twoPage, setTwoPage] = useState(variant === "full");

  useEffect(() => {
    let cancelled = false;
    const ready = async () => {
      await Promise.all(Array.from(document.images, image => image.decode().catch(() => undefined)));
      await document.fonts.ready;
      if (cancelled) return;
      // Reuse the full CV's page break when a custom selection outgrows one sheet.
      // Wait for that second render before opening the print dialog.
      if (variant === "custom" && !twoPage && firstSheet.current) {
        const header = firstSheet.current.querySelector("header");
        const columns = firstSheet.current.querySelector(".cv-columns");
        if (header && columns && columns.getBoundingClientRect().bottom - header.getBoundingClientRect().top > PAGE_HEIGHT) {
          setTwoPage(true);
          return;
        }
      }
      document.title = profile.name + " – CV " + locale.toUpperCase();
      if (options.autoPrint) window.print();
    };
    const frame = requestAnimationFrame(ready);
    return () => { cancelled = true; cancelAnimationFrame(frame); };
  }, [options, locale, profile.name, variant, twoPage]);

  const pages = twoPage ? [experience.slice(0, 2), experience.slice(2)] : [experience];
  return (
    <main className={`resume paper ${variant}${twoPage ? " two-page" : ""}`} lang={locale}>
      {pages.map((companies, i) => (
        <div className="sheet" key={i} ref={i === 0 ? firstSheet : undefined}>
          {i === 0 ? <CVHeader print /> :
            <div className="continuation"><strong>{profile.name}</strong><span>{profile.title}</span></div>}
          <div className="cv-columns">
            <ExperienceSection experience={companies} variant={variant} roleStates={states} messages={messages} />
            <CVSidebar part={twoPage ? (i === 0 ? "first" : "second") : "compact"} />
          </div>
          {twoPage && <footer><span>{profile.contact.email}</span><span>{i + 1} / 2</span></footer>}
        </div>
      ))}
    </main>
  );
}
