"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Play,
  X,
} from "lucide-react";
import { SiteNavbar } from "./SiteNavbar";
import { MEDIA_ITEMS, type MediaItem } from "@/lib/media-data";

interface HeroSlide {
  id: string;
  image: string;
  alt: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-1",
    image: "/hero/slide-1.jpg",
    alt: "ผู้สูงอายุและคนในครอบครัวดูข้อมูลสุขภาพร่วมกันในบ้าน",
    title: "จดอาการง่ายๆ ที่บ้าน ไม่ต้องกลัวลืมตอนพบแพทย์",
    subtitle:
      "บันทึกอาการประจำวันด้วยตัวอักษรอ่านชัด หรือให้ลูกหลานช่วยบันทึกแทนได้ทุกวัน",
    ctaLabel: "เข้าใช้งาน MedLine",
    ctaHref: "/app",
  },
  {
    id: "slide-2",
    image: "/hero/slide-2.jpg",
    alt: "แพทย์อธิบายเอกสารสรุปประวัติสุขภาพ 1 หน้า A4 ให้ผู้ป่วยสูงอายุ",
    title: "สรุปประวัติชัดเจน ให้แพทย์เข้าใจทันทีที่เปลี่ยนโรงพยาบาล",
    subtitle:
      "AI ช่วยเรียบเรียงอาการ ผลตรวจ และยาเดิมเป็นรายงาน 1 หน้ากระดาษ ลดการเล่าประวัติซ้ำ",
    ctaLabel: "ดูวิดีโอสาธิต",
    ctaHref: "/videos",
  },
  {
    id: "slide-3",
    image: "/hero/slide-3.jpg",
    alt: "ผู้ใช้งานแตะบัตร NFC เพื่อเปิดประวัติสุขภาพที่แผนกต้อนรับโรงพยาบาล",
    title: "แตะบัตรครั้งเดียว ส่งต่อข้อมูลได้เร็วและปลอดภัย",
    subtitle:
      "ป้องกันข้อมูลด้วยรหัส PIN หรือลากเส้น พร้อมโหมดฉุกเฉินแสดงหมู่เลือดและประวัติแพ้ยา",
    ctaLabel: "อ่านคู่มือการแพทย์",
    ctaHref: "/guides",
  },
];

const CATEGORY_CARDS = [
  {
    href: "/videos",
    title: "วิดีโอสาธิตการใช้งาน",
    image: "/media/lab-scan.jpg",
    count: MEDIA_ITEMS.filter((m) => m.category === "video").length,
    unit: "คลิป",
  },
  {
    href: "/guides",
    title: "คู่มือแพทย์ & Red Flags",
    image: "/media/red-flags.jpg",
    count: MEDIA_ITEMS.filter((m) => m.category === "guide").length,
    unit: "คู่มือ",
  },
  {
    href: "/research",
    title: "บทความวิจัย & PDPA",
    image: "/media/smartwatch-phr.jpg",
    count: MEDIA_ITEMS.filter((m) => m.category === "research").length,
    unit: "บทความ",
  },
  {
    href: "/resources",
    title: "ผู้ดูแล & สถานพยาบาล",
    image: "/media/pdpa-hospital.jpg",
    count: MEDIA_ITEMS.filter((m) => m.category === "caregiver").length,
    unit: "คู่มือ",
  },
];

export function HomeHub() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const touchStartX = useRef<number | null>(null);
  const readerDialogRef = useRef<HTMLDialogElement>(null);

  const totalSlides = HERO_SLIDES.length;
  const activeSlide = HERO_SLIDES[currentIndex];

  const goPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const goNext = () => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  };

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalSlides);
    }, 8500);
    return () => clearInterval(timer);
  }, [isPaused, totalSlides]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (delta > 45) goPrev();
    else if (delta < -45) goNext();
  };

  const handleHeroKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") goPrev();
    else if (e.key === "ArrowRight") goNext();
  };

  const openReader = (item: MediaItem) => {
    setSelectedMedia(item);
    readerDialogRef.current?.showModal();
  };

  const featuredMedia = [
    MEDIA_ITEMS[0],
    MEDIA_ITEMS[3],
    MEDIA_ITEMS[7],
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      <SiteNavbar />

      <main id="main-content">
        {/* HERO CAROUSEL — Sliding Images + Fading Copy */}
        <section
          aria-label="สไลด์แนะนำ MedLine"
          onKeyDown={handleHeroKeyDown}
          className="mx-auto max-w-[1200px] px-4 pt-6 pb-12 sm:px-6 lg:px-8 lg:pt-8 lg:pb-16"
        >
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocusCapture={() => setIsPaused(true)}
            onBlurCapture={() => setIsPaused(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] shadow-[0_8px_28px_rgba(26,29,30,0.07)]"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Sliding Photo Track */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#e8e5dd] ring-1 ring-inset ring-black/6 lg:col-span-7 lg:aspect-auto lg:min-h-[430px]">
                <div
                  className="hero-slide-track flex h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]"
                  style={{ transform: `translateX(-${currentIndex * 100}%)` }}
                >
                  {HERO_SLIDES.map((slide, idx) => (
                    <div key={slide.id} className="h-full w-full shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={slide.image}
                        alt={slide.alt}
                        width={960}
                        height={600}
                        fetchPriority={idx === 0 ? "high" : "auto"}
                        loading={idx === 0 ? "eager" : "lazy"}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>

                {/* Large Left / Right Arrows on Photo */}
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="ภาพก่อนหน้า"
                  className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)]/95 text-[var(--text-primary)] shadow-sm transition-[transform,background-color] duration-150 hover:bg-white active:scale-[0.95]"
                >
                  <ChevronLeft size={22} strokeWidth={1.75} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={goNext}
                  aria-label="ภาพถัดไป"
                  className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)]/95 text-[var(--text-primary)] shadow-sm transition-[transform,background-color] duration-150 hover:bg-white active:scale-[0.95]"
                >
                  <ChevronRight size={22} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>

              {/* Fading Copy Panel (stable min-height prevents dots from shifting) */}
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                <div
                  key={activeSlide.id}
                  aria-live="polite"
                  className="animate-hero-fade flex min-h-[220px] flex-col justify-center space-y-4"
                >
                  <h1 className="text-balance text-2xl font-medium tracking-tight text-[var(--text-primary)] leading-[1.25] sm:text-3xl">
                    {activeSlide.title}
                  </h1>

                  <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                    {activeSlide.subtitle}
                  </p>

                  <div className="pt-2">
                    <Link
                      href={activeSlide.ctaHref}
                      className="inline-flex h-12 items-center gap-2 rounded-xl bg-[var(--accent)] px-5 text-base font-medium text-white transition-[transform,background-color] duration-150 hover:bg-[var(--accent-hover)] active:scale-[0.97]"
                    >
                      <span>{activeSlide.ctaLabel}</span>
                      <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                {/* Clean Slide Indicator Only */}
                <div className="mt-8 flex items-center justify-between border-t border-[var(--border-hairline)] pt-5">
                  <div className="flex items-center gap-2" role="tablist" aria-label="เลือกสไลด์">
                    {HERO_SLIDES.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === currentIndex}
                        aria-label={`สไลด์ที่ ${idx + 1}`}
                        onClick={() => setCurrentIndex(idx)}
                        className={`h-2.5 rounded-full transition-[width,background-color] duration-200 ${
                          idx === currentIndex
                            ? "w-8 bg-[var(--accent)]"
                            : "w-2.5 bg-[var(--border-strong)] hover:bg-[var(--text-muted)]"
                        }`}
                      />
                    ))}
                  </div>

                  <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                    {currentIndex + 1} / {totalSlides}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4 VISUAL-FIRST CATEGORY CARDS */}
        <section className="mx-auto max-w-[1200px] px-4 pb-14 sm:px-6 lg:px-8">
          <div className="mb-6">
            <h2 className="text-balance text-xl font-medium text-[var(--text-primary)] sm:text-2xl">
              เลือกหมวดสื่อการแพทย์และคู่มือ
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORY_CARDS.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="group overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] transition-[transform,border-color] duration-150 hover:border-[var(--accent)] active:scale-[0.99]"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#e8e5dd] ring-1 ring-inset ring-black/6">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.image}
                    alt={card.title}
                    width={640}
                    height={400}
                    loading="lazy"
                    className="card-media-img h-full w-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <p className="font-mono text-xs text-[var(--accent)] tabular-nums">
                    {card.count} {card.unit}
                  </p>
                  <h3 className="mt-1 text-base font-medium text-[var(--text-primary)] leading-snug">
                    {card.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* FEATURED VISUAL MEDIA CARDS */}
        <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-card)]/60 py-14">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-balance text-xl font-medium text-[var(--text-primary)]">
                สื่อแนะนำสำหรับเริ่มต้น
              </h2>
              <Link
                href="/guides"
                className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)] hover:underline"
              >
                <span>ดูทั้งหมด</span>
                <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {featuredMedia.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openReader(item)}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] text-left transition-[transform,border-color] duration-150 hover:border-[var(--accent)] active:scale-[0.99]"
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
                    {item.category === "video" && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-3 left-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--bg-card)]/95 text-[var(--accent)] shadow-sm"
                      >
                        <Play size={15} strokeWidth={1.75} />
                      </span>
                    )}
                  </div>
                  <div className="p-5">
                    <p className="font-mono text-xs text-[var(--accent)]">
                      {item.categoryLabel} · {item.meta}
                    </p>
                    <h3 className="mt-1.5 text-base font-medium text-[var(--text-primary)] leading-snug">
                      {item.title}
                    </h3>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-page)] py-10">
          <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div>
              <p className="text-base font-medium text-[var(--text-primary)]" translate="no">
                MedLine Personal Health Record
              </p>
              <p className="mt-0.5 text-sm text-[var(--text-muted)]">
                ระบบบันทึกสุขภาพดิจิทัลสำหรับผู้ป่วย ผู้สูงอายุ ผู้ดูแล และแพทย์
              </p>
            </div>
            <Link
              href="/app"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--text-primary)] px-5 text-sm font-medium text-white transition-[transform,background-color] duration-150 hover:bg-[#2d3234] active:scale-[0.97]"
            >
              <span>เข้าสู่ระบบ MedLine</span>
              <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
        </footer>
      </main>

      {/* Native <dialog> Media Reader */}
      <dialog ref={readerDialogRef} aria-labelledby="home-reader-title">
        {selectedMedia && (
          <div className="overflow-hidden">
            <div className="relative aspect-[16/9] w-full bg-[#e8e5dd]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedMedia.image}
                alt={selectedMedia.title}
                width={640}
                height={360}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => readerDialogRef.current?.close()}
                aria-label="ปิดหน้าต่าง"
                className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--bg-card)]/95 text-[var(--text-primary)] shadow-sm transition-[transform,background-color] duration-150 hover:bg-white active:scale-[0.95]"
              >
                <X size={18} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <div className="p-6">
              <p className="font-mono text-xs text-[var(--accent)]">
                {selectedMedia.categoryLabel} · {selectedMedia.meta}
              </p>
              <h1
                id="home-reader-title"
                className="mt-1 text-balance text-lg font-medium text-[var(--text-primary)]"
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
                  onClick={() => readerDialogRef.current?.close()}
                  className="inline-flex h-10 items-center rounded-lg border border-[var(--border-hairline)] px-4 text-sm text-[var(--text-secondary)] transition-[transform,background-color] duration-150 hover:bg-[var(--bg-raised)] active:scale-[0.97]"
                >
                  ปิด
                </button>
                <Link
                  href="/app"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white transition-[transform,background-color] duration-150 hover:bg-[var(--accent-hover)] active:scale-[0.97]"
                >
                  <span>เปิดใช้งานในแอป</span>
                  <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
