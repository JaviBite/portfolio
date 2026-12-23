"use client";

import { useRef, useState } from "react";
import { useLocale } from "@/i18n/LocaleContext";

export function CVPrintButton() {
  const { messages } = useLocale();
  const t = messages.cv;
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <div className="export-cv" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }} onKeyDown={event => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }}>
      <button ref={trigger} type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
        </svg>
        {t?.download || "Descargar PDF"}
      </button>
      {open && <div className="export-options">
        {(["compact", "full", "custom"] as const).map(mode =>
          <a key={mode} href={"/cv/print/?mode=" + mode + "&print=1"} target="_blank" rel="noopener"
            onClick={() => setOpen(false)}>{t?.[mode]}</a>)}
      </div>}
    </div>
  );
}
