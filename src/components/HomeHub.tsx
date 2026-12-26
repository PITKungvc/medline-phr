"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  HeartHandshake,
  Pause,
  Play,
  Stethoscope,
  Video,
  X,
} from "lucide-react";
import { SiteNavbar } from "./SiteNavbar";
import { MEDIA_ITEMS, type MediaItem } from "@/lib/media-data";

interface HeroSlide {
  id: string;
  image: string;
  alt: string;
  eyebrow: string;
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
    eyebrow: "ใช้งานง่ายสำหรับผู้สูงอายุและครอบครัว",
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
    eyebrow: "Medical Mode · เอกสาร 1 หน้า A4",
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
    eyebrow: "NFC Health Pass · ปลอดภัยตามสิทธิ์ PDPA",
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
    desc: "ดูขั้นตอนการใช้ Medical Mode, สแกนใบผลตรวจ และแตะบัตร NFC",
    count: MEDIA_ITEMS.filter((m) => m.category === "video").length,
    unit: "คลิป",
    icon: Video,
  },
  {
    href: "/guides",
    title: "คู่มือการแพทย์และ Red Flags",
    desc: "สัญญาณอันตรายที่ต้องรีบพบแพทย์ และวิธีเตรียมข้อมูลก่อนย้าย รพ.",
    count: MEDIA_ITEMS.filter((m) => m.category === "guide").length,
    unit: "คู่มือ",
    icon: Stethoscope,
  },
  {
    href: "/research",
    title: "บทความวิชาการและ PDPA",
    desc: "ความรู้เรื่องเวชระเบียนส่วนบุคคล (PHR) และสิทธิ์ข้อมูลสุขภาพ",
    count: MEDIA_ITEMS.filter((m) => m.category === "research").length,
    unit: "บทความ",
    icon: BookOpen,
  },
  {
    href: "/resources",
    title: "สำหรับผู้ดูแลและสถานพยาบาล",
    desc: "วิธีดูแลผู้สูงอายุหลายคนพร้อมกัน และแนวทางเชื่อมต่อคลินิก/รพ.",
    count: MEDIA_ITEMS.filter((m) => m.category === "caregiver").length,
    unit: "คู่มือ",
    icon: HeartHandshake,
  },
];

export function HomeHub() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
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
    if (!autoPlay) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalSlides);
    }, 6500);
    return () => clearInterval(timer);
  }, [autoPlay, totalSlides]);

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

      <main>
        {/* HERO CAROUSEL (Elderly-Friendly Left/Right Image Slider) */}
        <section
          aria-label="สไลด์แนะนำ MedLine"
          className="mx-auto max-w-[1200px] px-4 pt-6 pb-12 sm:px-6 lg:px-8 lg:pt-8 lg:pb-16"
        >
          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] shadow-[0_8px_28px_rgba(26,29,30,0.07)]"
          >
            {/* Image + High-Contrast Overlay Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Photo Stage */}
              <div className="relative aspect-[16/10] w-full bg-[#e8e5dd] lg:col-span-7 lg:aspect-auto lg:min-h-[430px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeSlide.image}
                  alt={activeSlide.alt}
                  className="h-full w-full object-cover"
                />

                {/* Large, Easy-to-Tap Left / Right Arrows on Photo */}
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="ภาพก่อนหน้า"
                  className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)]/95 text-[var(--text-primary)] shadow-sm transition-colors duration-150 hover:bg-white active:scale-[0.97]"
                >
                  <ChevronLeft size={22} strokeWidth={1.75} />
                </button>

                <button
                  type="button"
                  onClick={goNext}
                  aria-label="ภาพถัดไป"
                  className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)]/95 text-[var(--text-primary)] shadow-sm transition-colors duration-150 hover:bg-white active:scale-[0.97]"
                >
                  <ChevronRight size={22} strokeWidth={1.75} />
                </button>
              </div>

              {/* Calm Readable Copy Panel (Large Text for Older Adults) */}
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                <div className="space-y-4">
                  <p className="font-mono text-xs font-medium text-[var(--accent)]">
                    {activeSlide.eyebrow}
                  </p>

                  <h1 className="text-2xl font-medium tracking-tight text-[var(--text-primary)] leading-[1.25] sm:text-3xl">
                    {activeSlide.title}
                  </h1>

                  <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                    {activeSlide.subtitle}
                  </p>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <Link
                      href={activeSlide.ctaHref}
                      className="inline-flex h-12 items-center gap-2 rounded-xl bg-[var(--accent)] px-5 text-base font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)]"
                    >
                      <span>{activeSlide.ctaLabel}</span>
                      <ArrowRight size={18} strokeWidth={1.5} />
                    </Link>
                  </div>
                </div>

                {/* Clear Elderly-Friendly Slider Controls Bar */}
                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={goPrev}
                      className="inline-flex h-10 items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-raised)]"
                    >
                      <ChevronLeft size={16} strokeWidth={1.5} />
                      <span>ก่อนหน้า</span>
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      className="inline-flex h-10 items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-raised)]"
                    >
                      <span>ถัดไป</span>
                      <ChevronRight size={16} strokeWidth={1.5} />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5" role="tablist" aria-label="เลือกสไลด์">
                      {HERO_SLIDES.map((s, idx) => (
                        <button
                          key={s.id}
                          type="button"
                          role="tab"
                          aria-selected={idx === currentIndex}
                          aria-label={`สไลด์ที่ ${idx + 1}`}
                          onClick={() => setCurrentIndex(idx)}
                          className={`h-2.5 rounded-full transition-all duration-150 ${
                            idx === currentIndex
                              ? "w-7 bg-[var(--accent)]"
                              : "w-2.5 bg-[var(--border-strong)] hover:bg-[var(--text-muted)]"
                          }`}
                        />
                      ))}
                    </div>

                    <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                      {currentIndex + 1} / {totalSlides}
                    </span>

                    <button
                      type="button"
                      onClick={() => setAutoPlay((v) => !v)}
                      aria-label={autoPlay ? "หยุดเลื่อนอัตโนมัติ" : "เล่นเลื่อนอัตโนมัติ"}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]"
                    >
                      {autoPlay ? (
                        <Pause size={15} strokeWidth={1.5} />
                      ) : (
                        <Play size={15} strokeWidth={1.5} />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4 CATEGORY GATEWAY CARDS (Linking to Dedicated Pages) */}
        <section className="mx-auto max-w-[1200px] px-4 pb-14 sm:px-6 lg:px-8">
          <div className="mb-6">
            <h2 className="text-xl font-medium text-[var(--text-primary)] sm:text-2xl">
              เลือกหมวดสื่อการแพทย์และคู่มือ
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              แยกหน้าชัดเจนตามหัวข้อ เพื่อให้อ่านสบายตาและค้นหาได้ง่าย
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORY_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.href}
                  href={card.href}
                  className="group flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 transition-colors duration-150 hover:border-[var(--accent)]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                        <Icon size={20} strokeWidth={1.5} />
                      </span>
                      <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                        {card.count} {card.unit}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-medium text-[var(--text-primary)]">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                      {card.desc}
                    </p>
                  </div>

                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)]">
                    <span>เปิดดูหมวดนี้</span>
                    <ArrowRight size={15} strokeWidth={1.5} />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* FEATURED HIGHLIGHTS (Compact, Scannable) */}
        <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-card)]/60 py-14">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="text-xl font-medium text-[var(--text-primary)]">
                  สื่อแนะนำสำหรับเริ่มต้น
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  กดอ่านสรุปสั้นๆ ได้ทันที หรือเลือกดูทั้งหมดจากเมนูด้านบน
                </p>
              </div>
              <Link
                href="/guides"
                className="hidden text-sm font-medium text-[var(--accent)] hover:underline sm:inline-flex sm:items-center sm:gap-1"
              >
                <span>ดูคู่มือทั้งหมด</span>
                <ArrowRight size={15} strokeWidth={1.5} />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
              {featuredMedia.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openReader(item)}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 text-left transition-colors duration-150 hover:border-[var(--border-strong)]"
                >
                  <div>
                    <p className="font-mono text-xs text-[var(--accent)]">
                      {item.categoryLabel} · {item.meta}
                    </p>
                    <h3 className="mt-2.5 text-base font-medium text-[var(--text-primary)] leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)]">
                    <span>อ่านสรุป</span>
                    <ArrowRight size={14} strokeWidth={1.5} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-page)] py-10">
          <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div>
              <p className="text-base font-medium text-[var(--text-primary)]">
                MedLine Personal Health Record
              </p>
              <p className="mt-0.5 text-sm text-[var(--text-muted)]">
                ระบบบันทึกสุขภาพดิจิทัลสำหรับผู้ป่วย ผู้สูงอายุ ผู้ดูแล และแพทย์
              </p>
            </div>
            <Link
              href="/app"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--text-primary)] px-5 text-sm font-medium text-white hover:bg-[#2d3234]"
            >
              <span>เข้าสู่ระบบ MedLine</span>
              <ArrowRight size={15} strokeWidth={1.5} />
            </Link>
          </div>
        </footer>
      </main>

      {/* Native <dialog> Media Reader */}
      <dialog ref={readerDialogRef} aria-labelledby="home-reader-title">
        {selectedMedia && (
          <div className="p-6">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
              <div>
                <p className="font-mono text-xs text-[var(--accent)]">
                  {selectedMedia.categoryLabel} · {selectedMedia.meta}
                </p>
                <h1
                  id="home-reader-title"
                  className="mt-1 text-lg font-medium text-[var(--text-primary)]"
                >
                  {selectedMedia.title}
                </h1>
              </div>
              <button
                type="button"
                onClick={() => readerDialogRef.current?.close()}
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
                onClick={() => readerDialogRef.current?.close()}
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
