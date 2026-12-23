"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type Locale = "es" | "en";
type Messages = Partial<typeof import("../messages/es.json")>;

interface LocaleContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  messages: Messages;
}

// The first client render must match the Spanish HTML generated at build time.
// The provider reads the language preference after hydration.
const LocaleContext = createContext<LocaleContextType>({
  locale: "es",
  setLocale: () => {},
  messages: {},
});

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [selection, setSelection] = useState<Locale>();
  const [{ locale, messages }, setTranslations] = useState<{ locale: Locale; messages: Messages }>({
    locale: "es",
    messages: {},
  });

  useEffect(() => {
    let cancelled = false;
    const saved = document.cookie.match(/(?:^|;\s*)locale=([^;]+)/)?.[1];
    const next = selection ?? (saved === "en" ? "en" : "es");
    import(`../messages/${next}.json`).then(({ default: messages }) => {
      if (!cancelled) setTranslations({ locale: next, messages });
    }).catch(error => console.error(`Failed to load messages for ${next}`, error));
    return () => { cancelled = true; };
  }, [selection]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = (newLocale: Locale) => {
    setSelection(newLocale);
    document.cookie = `locale=${newLocale};path=/;max-age=31536000`;
  };

  return (
    <LocaleContext.Provider value={{ locale, setLocale, messages }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}
