"use client";

import React, { useState } from "react";
import {
  Activity,
  Building2,
  Calendar,
  Check,
  HeartHandshake,
  Pill,
  Plus,
} from "lucide-react";
import type { DiaryCategory, DiaryEntry } from "@/lib/types";
import {
  CAREGIVER_DEPENDENT,
  CATEGORY_LABELS,
  generateClinicalSummary,
} from "@/lib/mock-data";

interface CaregiverViewProps {
  entries: DiaryEntry[];
  onAddDependentEntry: (entry: DiaryEntry) => void;
}

export function CaregiverView({
  entries,
  onAddDependentEntry,
}: CaregiverViewProps) {
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [category, setCategory] = useState<DiaryCategory>("symptom");
  const [severity, setSeverity] = useState<1 | 2 | 3 | 4 | 5>(2);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");

    onAddDependentEntry({
      id: `dep-${Date.now()}`,
      date: "2026-12-26",
      time: `${hh}:${mm}`,
      category,
      title: title.trim(),
      rawNote: note.trim() || title.trim(),
      clinicalSummary: generateClinicalSummary(
        category,
        title.trim(),
        note.trim() || title.trim(),
        severity
      ),
      severity,
      tags: ["บันทึกโดยผู้ดูแล"],
      visibleToDoctor: true,
      recordedBy: "caregiver",
    });

    setTitle("");
    setNote("");
    setSeverity(2);
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs text-[var(--text-muted)]">
          มุมมองผู้ดูแล / สมาชิกในครอบครัว · Elderly Care Support
        </p>
        <h1 className="mt-1 text-2xl font-medium tracking-tight text-[var(--text-primary)]">
          ผู้ป่วยในความดูแล: {CAREGIVER_DEPENDENT.fullName} ({CAREGIVER_DEPENDENT.relation})
        </h1>
      </div>

      {/* Dependent Compact Summary Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>ความดันโลหิตวันนี้</span>
            <Activity size={16} strokeWidth={1.5} />
          </div>
          <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[var(--text-primary)]">
            {CAREGIVER_DEPENDENT.todayBp.split(" ")[0]}
          </p>
          <p className="mt-1 text-xs text-[var(--positive)]">อยู่ในเกณฑ์ควบคุมได้</p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>น้ำตาลปลายนิ้ว</span>
            <HeartHandshake size={16} strokeWidth={1.5} />
          </div>
          <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[var(--text-primary)]">
            118 <span className="text-xs font-normal text-[var(--text-muted)]">mg/dL</span>
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">ตรวจตอนเช้าก่อนอาหาร</p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>การทานยาวันนี้</span>
            <Pill size={16} strokeWidth={1.5} />
          </div>
          <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[var(--text-primary)]">
            {CAREGIVER_DEPENDENT.medsTakenToday}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">เหลือมื้อก่อนนอน 21:00 น.</p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>สถานพยาบาลที่รักษา</span>
            <Building2 size={16} strokeWidth={1.5} />
          </div>
          <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[var(--text-primary)]">
            {CAREGIVER_DEPENDENT.hospitals.length}{" "}
            <span className="text-xs font-normal text-[var(--text-muted)]">แห่ง</span>
          </p>
          <p className="mt-1 truncate text-xs text-[var(--text-muted)]">
            ศิริราช · รามาธิบดี
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Log on behalf of elderly patient */}
        <section className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
            <h2 className="text-base font-medium text-[var(--text-primary)]">
              บันทึกอาการแทนผู้ป่วย
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              ช่วยผู้สูงอายุบันทึกอาการ ค่าความดัน หรือการทานยา เพื่อส่งต่อให้แพทย์หลายโรงพยาบาล
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="flex flex-wrap gap-2">
                {(["symptom", "medication", "lifestyle"] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`h-8 rounded-lg border px-3 text-xs transition-colors duration-150 ${
                      category === cat
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--accent)]"
                        : "border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]"
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>

              <div>
                <label
                  htmlFor="dep-title"
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  อาการหรือบันทึกประจำวัน
                </label>
                <input
                  id="dep-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="เช่น วัดความดันตอนเย็น 142/86 หรือบ่นเวียนหัว"
                  className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
              </div>

              <div>
                <label
                  htmlFor="dep-note"
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  รายละเอียดเพิ่มเติม
                </label>
                <textarea
                  id="dep-note"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="รายละเอียดอาการ อาหาร หรือยาที่รับประทาน"
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
              </div>

              <button
                type="submit"
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[var(--text-primary)] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#2d3234] active:scale-[0.98]"
              >
                {saved ? (
                  <>
                    <Check size={16} strokeWidth={1.5} />
                    <span>บันทึกในประวัติของคุณสมชายแล้ว</span>
                  </>
                ) : (
                  <>
                    <Plus size={16} strokeWidth={1.5} />
                    <span>บันทึกอาการแทนผู้ป่วย</span>
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
            <div className="flex items-start gap-3">
              <Calendar
                size={16}
                strokeWidth={1.5}
                className="mt-0.5 shrink-0 text-[var(--accent)]"
              />
              <div>
                <p className="text-xs text-[var(--text-muted)]">นัดหมายครั้งถัดไป</p>
                <p className="mt-0.5 text-sm font-medium text-[var(--text-primary)]">
                  {CAREGIVER_DEPENDENT.nextAppointment}
                </p>
                <p className="mt-1 text-xs text-[var(--critical)]">
                  แพ้ยา: {CAREGIVER_DEPENDENT.allergies.join(", ")}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Dependent Timeline */}
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            ไทม์ไลน์สุขภาพของคุณ{CAREGIVER_DEPENDENT.fullName}
          </h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            อายุ {CAREGIVER_DEPENDENT.age} ปี · โรคประจำตัว: {CAREGIVER_DEPENDENT.conditions.join(", ")}
          </p>

          <ol className="relative mt-5 space-y-4 pl-5 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-px before:bg-[var(--border-strong)]">
            {entries.map((entry) => (
              <li key={entry.id} className="relative">
                <span className="absolute -left-5 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-[var(--bg-card)] bg-[var(--accent)]" />
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]/60 p-4">
                  <div className="flex items-center justify-between gap-2 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                    <span>
                      {entry.date} · {entry.time}
                    </span>
                    <span>บันทึกโดยผู้ดูแล</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-medium text-[var(--text-primary)]">
                    {entry.title}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{entry.rawNote}</p>
                  <p className="mt-2 rounded-lg bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-secondary)] border border-[var(--border-hairline)]">
                    <span className="font-mono text-[var(--accent)]">AI Note: </span>
                    {entry.clinicalSummary}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
