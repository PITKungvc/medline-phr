"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  FileText,
  HeartHandshake,
  Menu,
  Play,
  Radio,
  ShieldCheck,
  Stethoscope,
  X,
} from "lucide-react";
import { MEDIA_ITEMS, type MediaCategory, type MediaItem } from "@/lib/media-data";

const NAV_LINKS = [
  { href: "#videos", label: "วิดีโอสาธิต" },
  { href: "#guides", label: "คู่มือการแพทย์" },
  { href: "#research", label: "บทความวิจัย" },
  { href: "#resources", label: "ผู้ดูแล & รพ." },
];

export function HomeHub() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<MediaCategory | "all">("all");
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const readerDialogRef = useRef<HTMLDialogElement>(null);

  const openReader = (item: MediaItem) => {
    setSelectedMedia(item);
    readerDialogRef.current?.showModal();
  };

  const closeReader = () => {
    readerDialogRef.current?.close();
  };

  const videos = MEDIA_ITEMS.filter((m) => m.category === "video");
  const guides = MEDIA_ITEMS.filter((m) => m.category === "guide");
  const research = MEDIA_ITEMS.filter((m) => m.category === "research");
  const caregiverResources = MEDIA_ITEMS.filter((m) => m.category === "caregiver");

  const showSection = (cat: MediaCategory) =>
    activeFilter === "all" || activeFilter === cat;

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* Navbar: Sticky on Mobile (< lg), Static / NOT fixed on Desktop (lg:) */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-page)]/95 backdrop-blur-sm lg:static lg:bg-transparent lg:backdrop-blur-none">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-4 sm:px-6 lg:h-16 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent)] font-mono text-xs font-medium text-white">
              ML
            </span>
            <span className="text-base font-medium tracking-tight text-[var(--text-primary)]">
              MedLine
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav aria-label="เมนูหลักหน้าแรก" className="hidden items-center gap-6 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <Link
              href="/app"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)] sm:px-4 sm:text-sm"
            >
              <span>เข้าสู่ระบบ</span>
              <ArrowRight size={15} strokeWidth={1.5} />
            </Link>

            <button
              type="button"
              aria-label="เปิดเมนูนำทาง"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)] lg:hidden"
            >
              {mobileNavOpen ? (
                <X size={18} strokeWidth={1.5} />
              ) : (
                <Menu size={18} strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        {/* Compact Mobile Dropdown Menu */}
        {mobileNavOpen && (
          <nav
            aria-label="เมนูมือถือ"
            className="border-t border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-3 lg:hidden"
          >
            <ul className="space-y-1">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setMobileNavOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <main>
        {/* HERO BLOCK (Asymmetric Split with Real Product Moment) */}
        <section className="mx-auto max-w-[1200px] px-4 pt-10 pb-16 sm:px-6 lg:px-8 lg:pt-16 lg:pb-24">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            {/* Left: Headline & Actions */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 font-mono text-xs text-[var(--accent)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                <span>Personal Health Record · AI Timeline · NFC</span>
              </div>

              <h1 className="text-3xl font-medium tracking-tight text-[var(--text-primary)] leading-[1.15] sm:text-5xl sm:leading-[1.12]">
                บันทึกอาการวันนี้ เพื่อให้แพทย์เข้าใจคุณใน 1 หน้ากระดาษ
              </h1>

              <p className="max-w-lg text-base text-[var(--text-secondary)] leading-relaxed">
                ศูนย์รวมข้อมูลสุขภาพส่วนบุคคลที่เชื่อมไดอารี่อาการรายวัน ใบผลตรวจ AI
                และบัตรแตะ NFC เข้าด้วยกัน เพื่อให้การรักษาต่อเนื่องทุกโรงพยาบาลภายใต้สิทธิ์ PDPA
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/app"
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-[var(--accent)] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)] active:scale-[0.98]"
                >
                  <span>เปิดใช้งาน MedLine</span>
                  <ArrowRight size={16} strokeWidth={1.5} />
                </Link>

                <a
                  href="#media-hub"
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] px-5 text-sm font-medium text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-raised)]"
                >
                  <span>สำรวจคลังสื่อการแพทย์</span>
                </a>
              </div>

              {/* Quiet Key Facts Strip */}
              <dl className="grid grid-cols-3 gap-4 border-t border-[var(--border-hairline)] pt-6">
                <div>
                  <dt className="font-mono text-xl font-medium tabular-nums text-[var(--text-primary)]">
                    1 หน้า A4
                  </dt>
                  <dd className="mt-0.5 text-xs text-[var(--text-muted)]">
                    สรุปประวัติพร้อมพิมพ์
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-xl font-medium tabular-nums text-[var(--text-primary)]">
                    4 บทบาท
                  </dt>
                  <dd className="mt-0.5 text-xs text-[var(--text-muted)]">
                    ผู้ป่วย แพทย์ ผู้ดูแล แอดมิน
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-xl font-medium tabular-nums text-[var(--text-primary)]">
                    PDPA
                  </dt>
                  <dd className="mt-0.5 text-xs text-[var(--text-muted)]">
                    คุมสิทธิ์เปิด-ปิดรายรายการ
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right: Signature Visual Moment (A4 Clinical Sheet + Physical NFC Pass) */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-[540px]">
                {/* Primary Surface: A4 Clinical Summary Preview */}
                <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-6 shadow-[0_12px_32px_rgba(26,29,30,0.08)]">
                  <div className="flex items-start justify-between border-b border-[var(--border-hairline)] pb-4">
                    <div>
                      <p className="font-mono text-[11px] text-[var(--accent)]">
                        MedLine Clinical Summary · A4
                      </p>
                      <p className="mt-1 text-base font-medium text-[var(--text-primary)]">
                        นภาวรรณ สุขสันต์
                      </p>
                      <p className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                        HN ML-2026-0841 · 34 ปี · O Rh+
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--accent)]">
                      <ShieldCheck size={14} strokeWidth={1.5} />
                      <span>PDPA</span>
                    </span>
                  </div>

                  {/* Mini Red Flag Highlight */}
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[rgba(220,38,38,0.22)] bg-[var(--critical-soft)] px-3.5 py-2.5 text-xs">
                    <AlertTriangle
                      size={15}
                      strokeWidth={1.5}
                      className="mt-0.5 shrink-0 text-[var(--critical)]"
                    />
                    <div>
                      <p className="font-medium text-[var(--critical)]">
                        Red Flag · ปวดศีรษะหลังลื่นตกบันได
                      </p>
                      <p className="mt-0.5 text-[var(--text-secondary)]">
                        แนะนำตรวจประเมินทางระบบประสาทภายใน 48 ชม.
                      </p>
                    </div>
                  </div>

                  {/* Clinical Timestamp Spine Preview */}
                  <ol className="relative mt-4 space-y-3 pl-4 before:absolute before:bottom-1 before:left-[5px] before:top-1 before:w-px before:bg-[var(--border-strong)]">
                    <li className="relative text-xs">
                      <span className="absolute -left-4 top-1 h-2.5 w-2.5 rounded-full bg-[var(--critical)] ring-2 ring-white" />
                      <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                        26 ธ.ค. 08:30
                      </span>
                      <p className="font-medium text-[var(--text-primary)]">
                        ปวดศีรษะตุบๆ คลื่นไส้เล็กน้อย (Severity 4/5)
                      </p>
                    </li>
                    <li className="relative text-xs">
                      <span className="absolute -left-4 top-1 h-2.5 w-2.5 rounded-full bg-[#b45309] ring-2 ring-white" />
                      <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                        25 ธ.ค. 19:15
                      </span>
                      <p className="font-medium text-[var(--text-primary)]">
                        ลื่นตกบันได 2 ขั้น ศีรษะกระแทกผนังเบาๆ
                      </p>
                    </li>
                    <li className="relative text-xs">
                      <span className="absolute -left-4 top-1 h-2.5 w-2.5 rounded-full bg-[var(--accent)] ring-2 ring-white" />
                      <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                        14 พ.ย. Lab OCR
                      </span>
                      <p className="text-[var(--text-secondary)]">
                        Hb 12.8 g/dL · FBS 92 mg/dL · LDL 138 mg/dL
                      </p>
                    </li>
                  </ol>
                </div>

                {/* Overlapping Physical NFC Pass Card */}
                <div className="mt-4 rounded-2xl border border-[#2c3336] bg-[#1e2426] p-4 text-[#f4f3ef] shadow-[0_12px_28px_rgba(26,29,30,0.16)] sm:-mt-8 sm:ml-auto sm:w-72">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-[#9aa4a8]">
                      MedLine NFC Pass
                    </span>
                    <Radio size={15} strokeWidth={1.5} className="text-[#5eead4]" />
                  </div>
                  <div className="mt-3 flex items-baseline justify-between font-mono tabular-nums">
                    <span className="text-xs text-white">ML-2026-0841</span>
                    <span className="text-[11px] text-[#5eead4]">PIN / Pattern Locked</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* MEDIA HUB SECTION */}
        <section
          id="media-hub"
          className="border-t border-[var(--border-hairline)] bg-[var(--bg-card)]/60 py-14 lg:py-20"
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-14">
            {/* Hub Header + Category Filter */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-mono text-xs text-[var(--accent)]">
                  Medical & Application Media Hub
                </p>
                <h2 className="mt-1 text-2xl font-medium tracking-tight text-[var(--text-primary)]">
                  คลังสื่อการแพทย์และคู่มือการใช้งาน
                </h2>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "all", label: "ทั้งหมด" },
                    { id: "video", label: "วิดีโอสาธิต" },
                    { id: "guide", label: "คู่มือการแพทย์" },
                    { id: "research", label: "บทความวิจัย" },
                    { id: "caregiver", label: "ผู้ดูแล & รพ." },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setActiveFilter(f.id)}
                    className={`h-8 rounded-lg px-3 text-xs transition-colors duration-150 ${
                      activeFilter === f.id
                        ? "bg-[var(--text-primary)] font-medium text-white"
                        : "border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* BLOCK 1: วิดีโอสาธิตการใช้งานแอป (3-col grid) */}
            {showSection("video") && (
              <div id="videos" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-[var(--text-primary)]">
                    1. วิดีโอแนะนำและสาธิตการทำงานของแอป
                  </h3>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {videos.length} คลิป
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  {videos.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openReader(item)}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] text-left transition-colors duration-150 hover:border-[var(--border-strong)]"
                    >
                      {/* Clean Video Thumbnail Band */}
                      <div className="flex h-36 w-full flex-col justify-between bg-[#1e2426] p-4 text-white">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] text-[#5eead4]">
                            {item.tag}
                          </span>
                          <span className="font-mono text-[11px] text-[#9aa4a8] tabular-nums">
                            {item.meta}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition-colors duration-150 group-hover:bg-[var(--accent)]">
                            <Play size={15} strokeWidth={1.5} />
                          </span>
                          <span className="text-xs text-[#d6dbd9]">
                            เปิดดูสรุปขั้นตอนและสคริปต์สาธิต
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <h4 className="text-sm font-medium text-[var(--text-primary)] leading-snug">
                          {item.title}
                        </h4>
                        <p className="mt-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                          {item.summary}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* BLOCK 2: อินโฟกราฟิกและคู่มือการแพทย์ (2-col editorial cards) */}
            {showSection("guide") && (
              <div id="guides" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-[var(--text-primary)]">
                    2. อินโฟกราฟิกและคู่มือการแพทย์สำหรับผู้ป่วย
                  </h3>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {guides.length} คู่มือ
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {guides.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openReader(item)}
                      className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 text-left transition-colors duration-150 hover:border-[var(--border-strong)]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)]">
                          <Stethoscope size={14} strokeWidth={1.5} />
                          <span>{item.tag}</span>
                        </span>
                        <span className="font-mono text-xs text-[var(--text-muted)]">
                          {item.meta}
                        </span>
                      </div>

                      <h4 className="mt-3 text-base font-medium text-[var(--text-primary)]">
                        {item.title}
                      </h4>
                      <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                        {item.summary}
                      </p>

                      <ul className="mt-4 space-y-1.5 border-t border-[var(--border-hairline)] pt-4 text-xs text-[var(--text-secondary)]">
                        {item.highlights.slice(0, 2).map((h) => (
                          <li key={h} className="truncate">
                            • {h}
                          </li>
                        ))}
                      </ul>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* BLOCK 3: บทความและงานวิจัยอ้างอิง (Clean flat list for visual variety) */}
            {showSection("research") && (
              <div id="research" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-[var(--text-primary)]">
                    3. บทความวิชาการและมาตรฐาน PDPA
                  </h3>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {research.length} บทความ
                  </span>
                </div>

                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] divide-y divide-[var(--border-hairline)]">
                  {research.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openReader(item)}
                      className="flex w-full flex-col gap-2 px-6 py-5 text-left transition-colors duration-150 hover:bg-[var(--bg-page)] sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
                          <BookOpen size={14} strokeWidth={1.5} className="text-[var(--accent)]" />
                          <span>{item.tag}</span>
                          <span>·</span>
                          <span>{item.meta}</span>
                        </div>
                        <h4 className="mt-1.5 text-base font-medium text-[var(--text-primary)]">
                          {item.title}
                        </h4>
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">
                          {item.summary}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--accent)]">
                        <span>อ่านสรุป</span>
                        <ArrowRight size={14} strokeWidth={1.5} />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* BLOCK 4: สำหรับผู้ดูแลและสถานพยาบาล */}
            {showSection("caregiver") && (
              <div id="resources" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-[var(--text-primary)]">
                    4. คู่มือสำหรับผู้ดูแลผู้สูงอายุและสถานพยาบาล
                  </h3>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {caregiverResources.length} รายการ
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {caregiverResources.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openReader(item)}
                      className="flex items-start gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 text-left transition-colors duration-150 hover:border-[var(--border-strong)]"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                        {item.id === "care-01" ? (
                          <HeartHandshake size={18} strokeWidth={1.5} />
                        ) : (
                          <FileText size={18} strokeWidth={1.5} />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-xs text-[var(--text-muted)]">
                          {item.tag} · {item.meta}
                        </p>
                        <h4 className="mt-1 text-base font-medium text-[var(--text-primary)]">
                          {item.title}
                        </h4>
                        <p className="mt-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                          {item.summary}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Bottom CTA Footer */}
        <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-page)] py-12">
          <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div>
              <h2 className="text-lg font-medium text-[var(--text-primary)]">
                พร้อมทดลองใช้งาน MedLine ทั้ง 4 บทบาท
              </h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                ผู้ป่วย · แพทย์ · ผู้ดูแล · แอดมิน — เชื่อมต่อฐานข้อมูล Supabase จริง
              </p>
            </div>
            <Link
              href="/app"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--text-primary)] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#2d3234]"
            >
              <span>เข้าสู่ระบบ MedLine</span>
              <ArrowRight size={15} strokeWidth={1.5} />
            </Link>
          </div>
        </footer>
      </main>

      {/* Native <dialog> Media Reader Modal */}
      <dialog ref={readerDialogRef} aria-labelledby="media-reader-title">
        {selectedMedia && (
          <div className="p-6">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
              <div>
                <p className="font-mono text-xs text-[var(--accent)]">
                  {selectedMedia.categoryLabel} · {selectedMedia.meta}
                </p>
                <h1
                  id="media-reader-title"
                  className="mt-1 text-lg font-medium text-[var(--text-primary)]"
                >
                  {selectedMedia.title}
                </h1>
              </div>
              <button
                type="button"
                onClick={closeReader}
                aria-label="ปิดหน้าต่าง"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-raised)]"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <p className="text-[var(--text-secondary)] leading-relaxed">
                {selectedMedia.summary}
              </p>

              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
                <p className="text-xs font-medium text-[var(--text-primary)]">ประเด็นสำคัญ</p>
                <ul className="mt-2 space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                  {selectedMedia.highlights.map((h) => (
                    <li key={h}>• {h}</li>
                  ))}
                </ul>
              </div>

              <p className="text-xs text-[var(--accent)] leading-relaxed">
                สรุป: {selectedMedia.takeaway}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2 border-t border-[var(--border-hairline)] pt-4">
              <button
                type="button"
                onClick={closeReader}
                className="inline-flex h-9 items-center rounded-lg border border-[var(--border-hairline)] px-4 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]"
              >
                ปิด
              </button>
              <Link
                href="/app"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
              >
                <span>ทดลองฟีเจอร์นี้ในแอป</span>
                <ArrowRight size={14} strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
