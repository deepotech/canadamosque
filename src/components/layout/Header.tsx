"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Container } from "../common/Container";

const NAV_LINKS = [
  { href: "/mosques", label: "Find Mosques" },
  { href: "/provinces", label: "Provinces" },
  { href: "/prayer-times", label: "Prayer Times" },
  { href: "/jummah", label: "Jummah Times" },
] as const;

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const firstMenuLinkRef = useRef<HTMLAnchorElement>(null);

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  // Move focus to first menu link when opened; support Escape to close and restore focus
  useEffect(() => {
    if (!isMenuOpen) return;

    firstMenuLinkRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        toggleButtonRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur-md">
      <Container>
        <div className="flex h-16 items-center justify-between gap-3">
          <div className="flex items-center min-w-0">
            <Link
              href="/"
              className="flex items-center gap-2 font-bold tracking-tight text-emerald-900 transition hover:opacity-90 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 rounded-lg"
            >
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-800 text-white font-serif text-lg shadow-sm"
              >
                🕌
              </span>
              <span className="text-sm sm:text-base lg:text-lg whitespace-nowrap">
                Canada Mosque Near Me
              </span>
            </Link>
          </div>

          <nav
            aria-label="Main Navigation"
            className="hidden lg:flex items-center gap-5 lg:gap-6 text-sm font-medium text-stone-600 whitespace-nowrap"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap py-2 hover:text-emerald-800 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 rounded"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/mosques"
              className="hidden sm:inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-lg bg-emerald-800 px-3.5 py-2 text-xs lg:text-sm font-medium text-white shadow-sm hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 transition"
            >
              Explore Mosques
            </Link>

            <button
              ref={toggleButtonRef}
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="lg:hidden inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-stone-200 bg-white px-2.5 text-stone-700 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 transition"
            >
              {isMenuOpen ? (
                <span aria-hidden="true" className="text-lg leading-none">
                  ✕
                </span>
              ) : (
                <span aria-hidden="true" className="text-lg leading-none">
                  ☰
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Accessible Mobile Navigation Drawer */}
        {isMenuOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile Navigation"
            className="lg:hidden border-t border-stone-200 py-3 space-y-1"
          >
            {NAV_LINKS.map((item, index) => (
              <Link
                key={item.href}
                ref={index === 0 ? firstMenuLinkRef : undefined}
                href={item.href}
                onClick={() => setIsMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-emerald-50 hover:text-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 transition"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </Container>
    </header>
  );
}
