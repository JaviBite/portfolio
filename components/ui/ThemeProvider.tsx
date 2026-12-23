"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";

export function ThemeProvider({
  children,
  ...props
}: ComponentProps<typeof NextThemesProvider>) {
  const isPrint = usePathname()?.replace(/\/$/, "") === "/cv/print";
  return (
    <NextThemesProvider {...props} forcedTheme={isPrint ? "light" : props.forcedTheme}>
      {children}
    </NextThemesProvider>
  );
}
