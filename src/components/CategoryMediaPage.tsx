"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Play, Search, X } from "lucide-react";
import { SiteNavbar } from "./SiteNavbar";
import type { MediaCategory, MediaItem } from "@/lib/media-data";
import { MEDIA_ITEMS } from "@/lib/media-data";

interface CategoryMediaPageProps {
  category: MediaCategory;
  title: string;
  description: string;
}

export function CategoryMediaPage({
  category,
  title,
  description,
}: CategoryMediaPageProps) {
  const [search, setSearch] = useState("");
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const items = useMemo(() => {
    const base = MEDIA_ITEMS.filter((m) => m.category === category);
    if (!search.trim()) return base;
    const q = search.toLowerCase();
    return base.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q) ||
        m.tag.toLowerCase().includes(q)
    );
  }, [category, search]);

  const openReader = (item: MediaItem) => {
    setSelectedMedia(item);
    dialogRef.current?.showModal();
  };

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      <SiteNavbar />

      <main className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14 space-y-8">
        {/* Page Header + Search */}
        <div className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <ArrowLeft size={15} strokeWidth={1.5} />
              <span>กลับหน้าแรก</span>
            </Link>
            <h1 className="mt-2 text-2xl font-medium tracking-tight text-[var(--text-primary)] sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1.5 max-w-2xl text-base text-[var(--text-secondary)]">
              {description}
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={16}
              strokeWidth={1.5}
              className="pointer-events-none absolute left-3.5 top-3 text-[var(--text-muted)]"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาในหมวดนี้"
              className="h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </div>
        </div>

        {/* Media Grid — Elderly-friendly large readable cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openReader(item)}
              className="group flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 text-left transition-colors duration-150 hover:border-[var(--accent)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)]">
                    {category === "video" && <Play size={14} strokeWidth={1.5} />}
                    <span>{item.tag}</span>
                  </span>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {item.meta}
                  </span>
                </div>

                <h2 className="mt-3 text-lg font-medium text-[var(--text-primary)] leading-snug">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {item.summary}
                </p>

                <ul className="mt-4 space-y-1.5 border-t border-[var(--border-hairline)] pt-4 text-sm text-[var(--text-secondary)]">
                  {item.highlights.slice(0, 2).map((h) => (
                    <li key={h}>• {h}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)]">
                <span>อ่านรายละเอียดทั้งหมด</span>
                <ArrowRight size={15} strokeWidth={1.5} />
              </div>
            </button>
          ))}
        </div>

        {items.length === 0 && (
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-10 text-center text-sm text-[var(--text-muted)]">
            ไม่พบเนื้อหาที่ตรงกับคำค้นหา
          </div>
        )}
      </main>

      {/* Native <dialog> Reader */}
      <dialog ref={dialogRef} aria-labelledby="cat-reader-title">
        {selectedMedia && (
          <div className="p-6">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
              <div>
                <p className="font-mono text-xs text-[var(--accent)]">
                  {selectedMedia.categoryLabel} · {selectedMedia.meta}
                </p>
                <h1
                  id="cat-reader-title"
                  className="mt-1 text-lg font-medium text-[var(--text-primary)]"
                >
                  {selectedMedia.title}
                </h1>
              </div>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="ปิดหน้าต่าง"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-raised)]"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <p className="text-[var(--text-secondary)] leading-relaxed">
                {selectedMedia.summary}
              </p>
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
                <p className="text-sm font-medium text-[var(--text-primary)]">ประเด็นสำคัญ</p>
                <ul className="mt-2 space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {selectedMedia.highlights.map((h) => (
                    <li key={h}>• {h}</li>
                  ))}
                </ul>
              </div>
              <p className="text-sm text-[var(--accent)] leading-relaxed">
                สรุป: {selectedMedia.takeaway}
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-[var(--border-hairline)] pt-4">
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="inline-flex h-10 items-center rounded-lg border border-[var(--border-hairline)] px-4 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]"
              >
                ปิด
              </button>
              <Link
                href="/app"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
              >
                <span>เปิดใช้งานในแอป</span>
                <ArrowRight size={15} strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
