"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "theme";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const root = document.documentElement;
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "dark") {
      root.classList.add("dark");
      setDark(true);
      return;
    }
    if (stored === "light") {
      root.classList.remove("dark");
      setDark(false);
      return;
    }
    // Default theme is dark (matches the PDF layout). Light mode remains available via toggle.
    root.classList.add("dark");
    setDark(true);
  }, []);

  function toggle() {
    if (typeof window === "undefined") return;
    const root = document.documentElement;
    setDark((prev) => {
      const next = !prev;
      if (next) {
        root.classList.add("dark");
        window.localStorage.setItem(STORAGE_KEY, "dark");
      } else {
        root.classList.remove("dark");
        window.localStorage.setItem(STORAGE_KEY, "light");
      }
      return next;
    });
  }

  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label="Ganti tema">
      {dark ? "☾" : "☀"}
    </button>
  );
}

