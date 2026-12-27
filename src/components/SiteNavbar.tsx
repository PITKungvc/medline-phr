"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";

export const SITE_NAV_LINKS = [
  { href: "/", label: "หน้าแรก" },
  { href: "/videos", label: "วิดีโอสาธิต" },
  { href: "/guides", label: "คู่มือการแพทย์" },
  { href: "/research", label: "บทความวิจัย" },
  { href: "/resources", label: "ผู้ดูแล & รพ." },
];

export function SiteNavbar() {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        ข้ามไปเนื้อหาหลัก
      </a>

      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-page)]/95 backdrop-blur-sm lg:static lg:bg-transparent lg:backdrop-blur-none">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-4 sm:px-6 lg:h-16 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5" translate="no">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] font-mono text-xs font-medium text-white">
              ML
            </span>
            <span className="text-base font-medium tracking-tight text-[var(--text-primary)]">
              MedLine
            </span>
          </Link>

          {/* Desktop Links — separate dedicated pages */}
          <nav aria-label="เมนูหลัก" className="hidden items-center gap-1 lg:flex">
            {SITE_NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex h-10 items-center rounded-lg px-3.5 text-sm transition-colors duration-150 ${
                    active
                      ? "bg-[var(--bg-card)] font-medium text-[var(--accent)] ring-1 ring-[var(--border-hairline)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/app"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white transition-[transform,background-color] duration-150 hover:bg-[var(--accent-hover)] active:scale-[0.97]"
            >
              <span>เข้าสู่ระบบ</span>
              <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
            </Link>

            <button
              type="button"
              aria-label={mobileNavOpen ? "ปิดเมนูนำทาง" : "เปิดเมนูนำทาง"}
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)] transition-[transform,background-color] duration-150 active:scale-[0.96] lg:hidden"
            >
              {mobileNavOpen ? (
                <X size={18} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Menu size={18} strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileNavOpen && (
          <nav
            aria-label="เมนูมือถือ"
            className="border-t border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-3 lg:hidden"
          >
            <ul className="space-y-1">
              {SITE_NAV_LINKS.map((link) => {
                const active = pathname === link.href;
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMobileNavOpen(false)}
                      className={`flex h-11 items-center rounded-lg px-3 text-base transition-colors duration-150 ${
                        active
                          ? "bg-[var(--accent-soft)] font-medium text-[var(--accent)]"
                          : "text-[var(--text-primary)] hover:bg-[var(--bg-raised)]"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </header>
    </>
  );
}
