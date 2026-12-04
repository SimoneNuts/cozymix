"use client";

import { useCallback, useEffect, useState } from "react";
import { KEYS, parseTheme, type Theme } from "@/lib/storage";
import { readKey, writeKey } from "./persist";

const LIGHT = "(prefers-color-scheme: light)";
/** The page background of each theme, for the browser's own UI. */
const THEME_COLOR: Record<Theme, string> = { dark: "#14111f", light: "#f7f1e8" };

/** How long colours cross-fade in browsers without view transitions. */
const FADE_MS = 450;

const systemTheme = (): Theme => (matchMedia(LIGHT).matches ? "light" : "dark");

/**
 * The colour theme: the one picked with the theme button, or else the
 * system's, following it while nothing is picked. The head script has already
 * set it before the first paint; this keeps it in step afterwards.
 */
export function useTheme(): { theme: Theme; toggle: (origin?: HTMLElement | null) => void } {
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

  /**
   * Switches theme. Where the browser has view transitions, the new theme
   * grows as a circle from the button that was pressed; elsewhere colours
   * cross-fade. With reduced motion it simply changes.
   */
  const toggle = useCallback(
    (origin?: HTMLElement | null) => {
      const next: Theme = theme === "dark" ? "light" : "dark";
      const apply = () => {
        document.documentElement.dataset.theme = next;
        setPicked(next);
        writeKey(KEYS.theme, next);
      };
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();

      const root = document.documentElement;
      if (!document.startViewTransition) {
        root.dataset.themeFade = "";
        apply();
        setTimeout(() => delete root.dataset.themeFade, FADE_MS);
        return;
      }
      const box = origin?.getBoundingClientRect();
      const x = box ? box.left + box.width / 2 : innerWidth / 2;
      const y = box ? box.top + box.height / 2 : 0;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      // The glass is solid while the snapshots are on screen; see app.css.
      root.dataset.themeSwitch = "";
      const transition = document.startViewTransition(apply);
      void transition.finished.finally(() => delete root.dataset.themeSwitch);
      void transition.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 620, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" },
        );
      });
    },
    [theme],
  );

  return { theme, toggle };
}
