"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { useLocale } from "@/i18n/LocaleContext";
import { DemoFrame } from "./DemoFrame";
import type { DemoBaseProps } from "./types";

interface IframeDemoProps extends DemoBaseProps {
  /** Path under /public (or absolute URL) to a self-contained HTML demo. */
  src: string;
  /** Accessible title for the iframe. */
  title?: string;
  badge?: string;
}

/**
 * Embeds a self-contained static HTML demo inside the project card. The
 * portfolio's resolved theme and active locale are forwarded as query params
 * (`?theme=dark&lang=en`) so the static document matches the card around it.
 */
export function IframeDemo({
  src,
  title = "Project demo",
  accent = "var(--accent-cyan)",
  badge,
}: IframeDemoProps) {
  const { resolvedTheme } = useTheme();
  const { locale } = useLocale();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Keep the first client render identical to SSR (light + es), then sync the
  // resolved theme and locale after mount so hydration never mismatches.
  const theme = mounted && resolvedTheme === "dark" ? "dark" : "light";
  const lang = mounted && locale === "en" ? "en" : "es";
  const separator = src.includes("?") ? "&" : "?";
  const url = `${src}${separator}theme=${theme}&lang=${lang}`;

  return (
    <DemoFrame accent={accent} badge={badge}>
      <iframe
        key={url}
        src={url}
        title={title}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          border: 0,
          display: "block",
          backgroundColor: "var(--bg-secondary)",
        }}
      />
    </DemoFrame>
  );
}
