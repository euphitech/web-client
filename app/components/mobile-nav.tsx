"use client";

import { useEffect, useId, useMemo, useState } from "react";
import Link from "next/link";
import ThemeToggle from "./theme-toggle";
import type { Category } from "../../lib/cms";

type NavItem = { href: string; label: string };

type Props = { categories: Category[] };

export default function MobileNav({ categories }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  const items: NavItem[] = useMemo(
    () => [
      { href: "/articles", label: "Articles" },
      ...categories.map((c) => ({
        href: `/kategori/${c.slug}`,
        label: c.name
      }))
    ],
    [categories]
  );

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="mobile-nav">
      <button
        type="button"
        className="hamburger"
        aria-label="Open menu"
        aria-controls={panelId}
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <span aria-hidden="true" className="hamburger-bars" />
      </button>

      {open ? (
        <div className="mobile-nav-overlay" role="presentation" onClick={() => setOpen(false)}>
          <div
            id={panelId}
            className="mobile-nav-drawer"
            role="dialog"
            aria-label="Menu"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mobile-nav-head">
              <div className="mobile-nav-title">Menu</div>
              <button type="button" className="mobile-nav-close" aria-label="Close menu" onClick={() => setOpen(false)}>
                ×
              </button>
            </div>

            <nav className="mobile-nav-links" aria-label="Mobile menu links">
              {items.map((it) => (
                <Link key={it.label} href={it.href} className="mobile-nav-link" onClick={() => setOpen(false)}>
                  {it.label}
                </Link>
              ))}
            </nav>

            <div className="mobile-nav-footer">
              <Link href="/login" className="mobile-nav-account" onClick={() => setOpen(false)}>
                <span>Account</span>
                <span aria-hidden="true">→</span>
              </Link>
              <div className="mobile-nav-theme">
                <span className="mobile-nav-theme-label">Theme</span>
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

