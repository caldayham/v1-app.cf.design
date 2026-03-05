"use client";

import { useState, useEffect } from "react";

/**
 * Detects whether the viewport is below a given breakpoint.
 * Defaults to 1024px (Tailwind's `lg:` breakpoint).
 * SSR-safe: returns false on the server, hydrates on mount.
 */
export function useIsMobile(breakpoint = 1024): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    setIsMobile(mql.matches);

    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [breakpoint]);

  return isMobile;
}
