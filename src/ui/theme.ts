"use client";

import { useCallback, useEffect, useState } from "react";
import { KEYS, parseTheme, type Theme } from "@/lib/storage";
import { readKey, writeKey } from "./persist";

const LIGHT = "(prefers-color-scheme: light)";
/** The page background of each theme, for the browser's own UI. */
const THEME_COLOR: Record<Theme, string> = { dark: "#14111f", light: "#f7f1e8" };

const systemTheme = (): Theme => (matchMedia(LIGHT).matches ? "light" : "dark");

/**
 * The colour theme: the one picked with the theme button, or else the
 * system's, following it while nothing is picked. The head script has already
 * set it before the first paint; this keeps it in step afterwards.
 */
export function useTheme(): { theme: Theme; toggle: () => void } {
  const [picked, setPicked] = useState(() => parseTheme(readKey(KEYS.theme)));
  const [system, setSystem] = useState(systemTheme);
  const theme = picked ?? system;

  useEffect(() => {
    const query = matchMedia(LIGHT);
    const update = () => setSystem(query.matches ? "light" : "dark");
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      meta.setAttribute("content", THEME_COLOR[theme]);
    }
  }, [theme]);

  const toggle = useCallback(() => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setPicked(next);
    writeKey(KEYS.theme, next);
  }, [theme]);

  return { theme, toggle };
}
