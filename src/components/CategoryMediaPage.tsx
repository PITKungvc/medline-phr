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

      <main id="main-content" className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14 space-y-8">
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
            <p className="mt-1.5 max-w-2xl text-sm text-[var(--text-secondary)]">
              {description}
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={16}
              strokeWidth={1.5}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-3 text-[var(--text-muted)]"
            />
            <input
              type="search"
              name="category-search"
              aria-label="ค้นหาในหมวดนี้"
              autoComplete="off"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาในหมวดนี้…"
              className="h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </div>
        </div>

        {/* Visual-First Media Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openReader(item)}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] text-left transition-colors duration-150 hover:border-[var(--accent)]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#e8e5dd] ring-1 ring-inset ring-black/6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.title}
                  width={640}
                  height={400}
                  loading="lazy"
                  className="card-media-img h-full w-full object-cover"
                />
                {category === "video" && (
                  <span className="absolute bottom-3 left-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-card)]/95 text-[var(--accent)] shadow-sm">
                    <Play size={16} strokeWidth={1.75} />
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="font-mono text-xs text-[var(--accent)]">
                    {item.tag} · {item.meta}
                  </p>
                  <h2 className="mt-2 text-base font-medium text-[var(--text-primary)] leading-snug">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {item.summary}
                  </p>
                </div>

                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)]">
                  <span>เปิดดูรายละเอียด</span>
                  <ArrowRight size={14} strokeWidth={1.5} />
                </span>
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

      {/* Native <dialog> Reader with Cover Photo */}
      <dialog ref={dialogRef} aria-labelledby="cat-reader-title">
        {selectedMedia && (
          <div className="overflow-hidden">
            <div className="relative aspect-[16/9] w-full bg-[#e8e5dd]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedMedia.image}
                alt={selectedMedia.title}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="ปิดหน้าต่าง"
                className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--bg-card)]/95 text-[var(--text-primary)] shadow-sm hover:bg-white"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-6">
              <p className="font-mono text-xs text-[var(--accent)]">
                {selectedMedia.categoryLabel} · {selectedMedia.meta}
              </p>
              <h1
                id="cat-reader-title"
                className="mt-1 text-lg font-medium text-[var(--text-primary)]"
              >
                {selectedMedia.title}
              </h1>

              <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                {selectedMedia.summary}
              </p>

              <ul className="mt-4 space-y-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4 text-sm text-[var(--text-secondary)]">
                {selectedMedia.highlights.map((h) => (
                  <li key={h}>• {h}</li>
                ))}
              </ul>

              <div className="mt-5 flex justify-end gap-2">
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
          </div>
        )}
      </dialog>
    </div>
  );
}
