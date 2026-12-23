"use client";

import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLocale } from "@/i18n/LocaleContext";

export function Navbar() {
  const { theme, setTheme } = useTheme();
  const { locale, setLocale, messages } = useLocale();
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname()?.replace(/\/$/, "");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  function toggleLocale() {
    const next = locale === "es" ? "en" : "es";
    setLocale(next);
  }

  function toggleTheme() {
    setTheme(theme === "dark" ? "light" : "dark");
  }

  const navLinks = [
    { href: "/projects", label: messages.nav?.projects || "Projects" },
    { href: "/cv", label: messages.nav?.cv || "CV" },
  ];

  return (
    <header className="no-print"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        transition: "all 0.3s ease",
        backgroundColor: scrolled ? "var(--bg)" : "transparent",
        borderBottom: scrolled ? "1px solid var(--surface-card-border)" : "1px solid transparent",
        backdropFilter: scrolled ? "blur(12px)" : "none",
      }}
    >
      <nav
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "0 24px",
          height: 60,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {/* Logo */}
        <Link
          href="/"
          style={{
            fontFamily: "var(--font-geist-mono)",
            fontSize: 14,
            fontWeight: 600,
            color: "var(--accent-ink)",
            textDecoration: "none",
            letterSpacing: "0.05em",
          }}
        >
          JG<span style={{ color: "var(--text-muted)" }}>_</span>
        </Link>

        {/* Nav links */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              style={{
                padding: "6px clamp(6px, 2vw, 14px)",
                borderRadius: "var(--radius-button)",
                fontSize: 13,
                fontWeight: 500,
                color: pathname === href ? "var(--accent-ink)" : "var(--text-secondary)",
                textDecoration: "none",
                backgroundColor: pathname === href ? "var(--accent-cyan-glow)" : "transparent",
                transition: "all 0.2s ease",
              }}
            >
              {label}
            </Link>
          ))}

          <div style={{ width: 1, height: 20, backgroundColor: "var(--surface-card-border)", margin: "0 4px" }} />

          {/* Locale toggle */}
          <button
            onClick={toggleLocale}
            title="Switch language"
            style={{
              padding: "5px 10px",
              borderRadius: "var(--radius-button)",
              border: "1px solid var(--surface-card-border)",
              backgroundColor: "transparent",
              color: "var(--text-secondary)",
              cursor: "pointer",
              fontSize: 11,
              fontFamily: "var(--font-geist-mono)",
              fontWeight: 600,
              letterSpacing: "0.08em",
              transition: "all 0.2s ease",
            }}
          >
            {locale === "es" ? "EN" : "ES"}
          </button>

          {/* Theme toggle */}
          {messages.nav && (
            <button
              onClick={toggleTheme}
              title="Toggle theme"
              style={{
                width: 34,
                height: 34,
                borderRadius: "var(--radius-button)",
                border: "1px solid var(--surface-card-border)",
                backgroundColor: "transparent",
                color: "var(--text-secondary)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 15,
                transition: "all 0.2s ease",
              }}
            >
              <svg aria-hidden width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                {theme === "dark" ? <>
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
                </> : <path d="M20 14A9 9 0 0 1 10 4a8.6 8.6 0 1 0 10 10Z" />}
              </svg>
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}
