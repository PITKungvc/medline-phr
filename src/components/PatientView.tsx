"use client";

import React, { useState } from "react";
import {
  Activity,
  AlertTriangle,
  Bell,
  Calendar,
  Check,
  Clock,
  Eye,
  EyeOff,
  FileSearch,
  FileText,
  HeartPulse,
  Moon,
  Plus,
  ScanLine,
  ShieldCheck,
  Stethoscope,
  Thermometer,
  Upload,
  Footprints,
} from "lucide-react";
import type {
  DiaryCategory,
  DiaryEntry,
  LabReport,
  PatientProfile,
  PatientTab,
  RedFlagAlert,
} from "@/lib/types";
import {
  APPOINTMENTS_V2,
  CATEGORY_LABELS,
  DIAGNOSIS_HISTORY_V15,
  PASSIVE_VITALS_7D,
  SAMPLE_SCANNABLE_LABS,
  generateClinicalSummary,
} from "@/lib/mock-data";

interface PatientViewProps {
  activeTab: PatientTab;
  onChangeTab: (tab: PatientTab) => void;
  patient: PatientProfile;
  entries: DiaryEntry[];
  labReports: LabReport[];
  redFlags: RedFlagAlert[];
  reminderEnabled: boolean;
  onToggleReminder: () => void;
  onAddEntry: (entry: DiaryEntry) => void;
  onToggleVisibility: (id: string) => void;
  onAddLabReport: (report: LabReport) => void;
  onOpenDoctorA4: () => void;
  onOpenNfc: () => void;
}

const SEVERITY_DOT: Record<number, string> = {
  1: "bg-[#6c767c]",
  2: "bg-[#0f766e]",
  3: "bg-[#b45309]",
  4: "bg-[#dc2626]",
  5: "bg-[#dc2626]",
};

export function PatientView({
  activeTab,
  onChangeTab,
  patient,
  entries,
  labReports,
  redFlags,
  reminderEnabled,
  onToggleReminder,
  onAddEntry,
  onToggleVisibility,
  onAddLabReport,
  onOpenDoctorA4,
  onOpenNfc,
}: PatientViewProps) {
  // Diary form state
  const [category, setCategory] = useState<DiaryCategory>("symptom");
  const [title, setTitle] = useState("");
  const [rawNote, setRawNote] = useState("");
  const [severity, setSeverity] = useState<1 | 2 | 3 | 4 | 5>(2);
  const [visibleToDoctor, setVisibleToDoctor] = useState(true);
  const [justSaved, setJustSaved] = useState(false);

  // Lab scanner state
  const [scanningIndex, setScanningIndex] = useState<number | null>(null);
  const [scannedPreview, setScannedPreview] = useState<Omit<
    LabReport,
    "id" | "visibleToDoctor"
  > | null>(null);

  const handleDiarySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const noteText = rawNote.trim() || title.trim();
    const isRedFlagEntry =
      Boolean(
        `${title} ${noteText}`.match(/ไข้/) &&
          `${title} ${noteText}`.match(/หอบ|ใจสั่น|หัวใจเต้นเร็ว/)
      ) ||
      Boolean(
        `${title} ${noteText}`.match(/ล้ม|ตกบันได/) &&
          `${title} ${noteText}`.match(/ปวดหัว|ปวดศีรษะ/)
      );

    const newEntry: DiaryEntry = {
      id: `ent-${Date.now()}`,
      date: "2026-12-26",
      time: `${hh}:${mm}`,
      category,
      title: title.trim(),
      rawNote: noteText,
      clinicalSummary: generateClinicalSummary(
        category,
        title.trim(),
        noteText,
        severity
      ),
      severity,
      tags: [CATEGORY_LABELS[category]],
      visibleToDoctor,
      recordedBy: "patient",
      isRedFlag: isRedFlagEntry,
    };

    onAddEntry(newEntry);
    setTitle("");
    setRawNote("");
    setSeverity(2);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2400);
  };

  const applyRedFlagPreset = () => {
    setCategory("symptom");
    setTitle("มีไข้สูง 38.8°C หัวใจเต้นเร็วและหายใจหอบ");
    setRawNote(
      "เริ่มตัวร้อนหนาวสั่นช่วงบ่าย วัดชีพจรจากนาฬิกาได้ 116 bpm รู้สึกเหนื่อยหอบเวลาเดินขึ้นห้อง"
    );
    setSeverity(4);
    setVisibleToDoctor(true);
  };

  const handleSimulateScan = (sampleIdx: number) => {
    setScanningIndex(sampleIdx);
    setScannedPreview(null);
    setTimeout(() => {
      setScanningIndex(null);
      setScannedPreview(SAMPLE_SCANNABLE_LABS[sampleIdx]);
    }, 900);
  };

  const handleConfirmLabSave = () => {
    if (!scannedPreview) return;
    onAddLabReport({
      ...scannedPreview,
      id: `lab-${Date.now()}`,
      visibleToDoctor: true,
    });
    setScannedPreview(null);
  };

  const visibleEntries = entries.filter((e) => e.visibleToDoctor);
  const hiddenCount = entries.length - visibleEntries.length;

  // Latest passive vitals
  const latestVital = PASSIVE_VITALS_7D[PASSIVE_VITALS_7D.length - 1];
  const prevVital = PASSIVE_VITALS_7D[PASSIVE_VITALS_7D.length - 2];

  return (
    <div className="space-y-6">
      {/* Page Header & Sub-tabs */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
            HN {patient.hn} · {patient.fullName}
          </p>
          <h1 className="mt-1 text-2xl font-medium tracking-tight text-[var(--text-primary)]">
            {activeTab === "diary" && "บันทึกสุขภาพและไทม์ไลน์"}
            {activeTab === "scanner" && "สแกนใบผลตรวจทางห้องปฏิบัติการ"}
            {activeTab === "profile" && "ประวัติส่วนตัวและข้อมูลสมาร์ทวอทช์"}
            {activeTab === "medical-mode" && "Medical Mode สำหรับพบแพทย์"}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleReminder}
            className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm transition-colors duration-150 ${
              reminderEnabled
                ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]"
            }`}
          >
            <Bell size={16} strokeWidth={1.5} />
            <span>{reminderEnabled ? "เตือนบันทึก 20:00 น." : "ปิดการแจ้งเตือน"}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeTab("medical-mode")}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)] active:scale-[0.98]"
          >
            <Stethoscope size={16} strokeWidth={1.5} />
            <span>เปิด Medical Mode</span>
          </button>
        </div>
      </div>

      {/* Sub-navigation bar */}
      <div
        role="tablist"
        aria-label="หมวดหมู่ผู้ป่วย"
        className="flex flex-wrap gap-1 border-b border-[var(--border-hairline)] pb-2"
      >
        {(
          [
            { id: "diary", label: "บันทึกประจำวันและไทม์ไลน์", icon: Clock },
            { id: "scanner", label: "สแกนใบผลตรวจ (AI)", icon: ScanLine },
            { id: "profile", label: "ประวัติและสมาร์ทวอทช์", icon: Activity },
            { id: "medical-mode", label: "Medical Mode", icon: FileText },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeTab(tab.id)}
              className={`inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm transition-colors duration-150 ${
                active
                  ? "bg-[var(--bg-card)] font-medium text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.05)] ring-1 ring-[var(--border-hairline)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Icon
                size={16}
                strokeWidth={1.5}
                className={active ? "text-[var(--accent)]" : "text-[var(--text-muted)]"}
              />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Red Flag Detection Banner (shown when active) */}
      {redFlags.length > 0 && (
        <section
          aria-label="การแจ้งเตือนอาการเสี่ยง"
          className="rounded-xl border border-[rgba(220,38,38,0.22)] bg-[var(--critical-soft)] p-4"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertTriangle
                size={18}
                strokeWidth={1.5}
                className="mt-0.5 shrink-0 text-[var(--critical)]"
              />
              <div className="space-y-1">
                <p className="text-sm font-medium text-[var(--critical)]">
                  Red Flag Detection · {redFlags[0].title}
                </p>
                <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                  {redFlags[0].reason} — {redFlags[0].recommendation}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  ระบบคัดกรองเบื้องต้นด้วย AI เท่านั้น ไม่ใช่การวินิจฉัยโรคทดแทนแพทย์
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenDoctorA4}
              className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-[rgba(220,38,38,0.25)] bg-[var(--bg-card)] px-3 text-sm font-medium text-[var(--critical)] transition-colors duration-150 hover:bg-[#fef2f2]"
            >
              <FileText size={16} strokeWidth={1.5} />
              <span>เตรียมใบสรุปพบแพทย์</span>
            </button>
          </div>
        </section>
      )}

      {/* TAB 1: DIARY & TIMELINE */}
      {activeTab === "diary" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Diary Entry Composer */}
          <section className="lg:col-span-5">
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-medium text-[var(--text-primary)]">
                  บันทึกอาการประจำวัน
                </h2>
                <button
                  type="button"
                  onClick={applyRedFlagPreset}
                  className="text-xs font-medium text-[var(--accent)] hover:underline"
                >
                  ทดลองกรอกอาการเสี่ยง (Red Flag)
                </button>
              </div>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                บันทึกอาการเล็กน้อยหรือเหตุการณ์ประจำวัน เพื่อให้ AI เรียบเรียงเป็นไทม์ไลน์
              </p>

              <form onSubmit={handleDiarySubmit} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    หมวดหมู่
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(Object.keys(CATEGORY_LABELS) as DiaryCategory[]).map((cat) => (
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
                </div>

                <div>
                  <label
                    htmlFor="diary-title"
                    className="block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    อาการหรือเหตุการณ์หลัก
                  </label>
                  <input
                    id="diary-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="เช่น น้ำมูกใส ปวดหัวตุบๆ หรือลื่นตกบันได"
                    className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="diary-note"
                    className="block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    รายละเอียดเพิ่มเติม
                  </label>
                  <textarea
                    id="diary-note"
                    rows={3}
                    value={rawNote}
                    onChange={(e) => setRawNote(e.target.value)}
                    placeholder="ช่วงเวลาที่เริ่มเป็น ปัจจัยกระตุ้น หรือยาที่ทานไปแล้ว"
                    className="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <span className="block text-xs font-medium text-[var(--text-secondary)]">
                      ระดับความรุนแรง (1-5)
                    </span>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      {([1, 2, 3, 4, 5] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setSeverity(lvl)}
                          className={`h-8 w-8 rounded-lg border font-mono text-xs tabular-nums transition-colors duration-150 ${
                            severity === lvl
                              ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-white"
                              : "border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]"
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="block text-xs font-medium text-[var(--text-secondary)]">
                      สิทธิ์การมองเห็น (PDPA)
                    </span>
                    <button
                      type="button"
                      onClick={() => setVisibleToDoctor((v) => !v)}
                      className="mt-1.5 inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-raised)] px-2.5 text-xs text-[var(--text-primary)] transition-colors duration-150"
                    >
                      {visibleToDoctor ? (
                        <>
                          <Eye size={14} strokeWidth={1.5} className="text-[var(--accent)]" />
                          <span>แสดงต่อแพทย์</span>
                        </>
                      ) : (
                        <>
                          <EyeOff size={14} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                          <span>ซ่อนส่วนตัว</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[var(--text-primary)] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#2d3234] active:scale-[0.98]"
                >
                  {justSaved ? (
                    <>
                      <Check size={16} strokeWidth={1.5} />
                      <span>บันทึกลงไทม์ไลน์แล้ว</span>
                    </>
                  ) : (
                    <>
                      <Plus size={16} strokeWidth={1.5} />
                      <span>บันทึกและสรุปเข้าไทม์ไลน์</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </section>

          {/* Right: Intelligent Health Timeline */}
          <section className="lg:col-span-7">
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
                <div>
                  <h2 className="text-base font-medium text-[var(--text-primary)]">
                    Intelligent Health Timeline
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    ทั้งหมด {entries.length} รายการ · แสดงต่อแพทย์ {visibleEntries.length} รายการ
                    {hiddenCount > 0 ? ` · ซ่อนส่วนตัว ${hiddenCount} รายการ` : ""}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                  <ShieldCheck size={15} strokeWidth={1.5} className="text-[var(--accent)]" />
                  ควบคุมสิทธิ์รายรายการได้
                </span>
              </div>

              <ol className="relative mt-5 space-y-5 pl-5 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-px before:bg-[var(--border-strong)]">
                {entries.map((entry) => (
                  <li key={entry.id} className="relative">
                    {/* Signature: Clinical Timestamp Spine dot */}
                    <span
                      className={`absolute -left-5 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-[var(--bg-card)] ${
                        entry.isRedFlag
                          ? "bg-[var(--critical)]"
                          : SEVERITY_DOT[entry.severity]
                      }`}
                    />

                    <div
                      className={`rounded-xl border p-4 transition-colors duration-150 ${
                        entry.visibleToDoctor
                          ? "border-[var(--border-hairline)] bg-[var(--bg-page)]/60"
                          : "border-dashed border-[var(--border-strong)] bg-[var(--bg-raised)]/60 opacity-80"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                            {entry.date} · {entry.time}
                          </span>
                          <span className="rounded bg-[var(--bg-raised)] px-2 py-0.5 text-xs text-[var(--text-secondary)]">
                            {CATEGORY_LABELS[entry.category]}
                          </span>
                          <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                            ระดับ {entry.severity}/5
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleVisibility(entry.id)}
                          className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2 text-xs text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)]"
                          title="เปิดหรือปิดการแสดงรายการนี้ในหน้าของแพทย์"
                        >
                          {entry.visibleToDoctor ? (
                            <>
                              <Eye size={14} strokeWidth={1.5} className="text-[var(--accent)]" />
                              <span>แพทย์เห็นได้</span>
                            </>
                          ) : (
                            <>
                              <EyeOff size={14} strokeWidth={1.5} />
                              <span>ซ่อนจากแพทย์</span>
                            </>
                          )}
                        </button>
                      </div>

                      <h3 className="mt-2 text-sm font-medium text-[var(--text-primary)]">
                        {entry.title}
                      </h3>
                      <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed">
                        {entry.rawNote}
                      </p>

                      {/* AI Standardized Clinical line */}
                      <div className="mt-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-2">
                        <span className="block font-mono text-[11px] text-[var(--accent)]">
                          AI Clinical Note
                        </span>
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                          {entry.clinicalSummary}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: LAB REPORT SCANNER */}
      {activeTab === "scanner" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
              <h2 className="text-base font-medium text-[var(--text-primary)]">
                สแกนใบผลตรวจ (Lab Report OCR)
              </h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                อัปโหลดภาพถ่ายใบผลตรวจ หรือเลือกตัวอย่างด้านล่างเพื่อให้ AI ดึงค่าผลตรวจเข้าสู่ระบบโดยไม่ต้องกรอกเอง
              </p>

              {/* Upload Dropzone */}
              <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-page)] px-4 py-8 text-center transition-colors duration-150 hover:bg-[var(--bg-raised)]">
                <Upload size={20} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                <span className="mt-2 text-sm font-medium text-[var(--text-primary)]">
                  เลือกไฟล์ใบผลตรวจ (JPG, PNG, PDF)
                </span>
                <span className="mt-1 text-xs text-[var(--text-muted)]">
                  โหมด Prototype: อัปโหลดไฟล์ใดก็ได้เพื่อจำลองการสแกนด้วย AI
                </span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="sr-only"
                  onChange={() => handleSimulateScan(0)}
                />
              </label>

              <div className="mt-5 space-y-2">
                <p className="text-xs font-medium text-[var(--text-secondary)]">
                  ตัวอย่างใบผลตรวจสำหรับทดสอบสแกน
                </p>
                {SAMPLE_SCANNABLE_LABS.map((sample, idx) => (
                  <button
                    key={sample.title}
                    type="button"
                    disabled={scanningIndex !== null}
                    onClick={() => handleSimulateScan(idx)}
                    className="flex w-full items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3.5 py-3 text-left transition-colors duration-150 hover:bg-[var(--bg-page)] disabled:opacity-60"
                  >
                    <div>
                      <p className="text-sm font-medium text-[var(--text-primary)]">
                        {sample.title}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-[var(--text-muted)]">
                        {sample.hospital} · {sample.date}
                      </p>
                    </div>
                    <FileSearch
                      size={16}
                      strokeWidth={1.5}
                      className="shrink-0 text-[var(--accent)]"
                    />
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="lg:col-span-7 space-y-4">
            {scanningIndex !== null && (
              <div className="rounded-2xl border border-[var(--accent-border)] bg-[var(--bg-card)] p-6">
                <p className="text-sm font-medium text-[var(--accent)]">
                  กำลังอ่านและแปลงค่าจากใบผลตรวจด้วย AI OCR...
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  กำลังเทียบค่าอ้างอิงมาตรฐานและจัดหมวดหมู่ลงฐานข้อมูล PHR
                </p>
              </div>
            )}

            {scannedPreview && (
              <div className="rounded-2xl border border-[var(--accent-border)] bg-[var(--bg-card)] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs text-[var(--accent)]">
                      ผลการสแกนพร้อมบันทึก
                    </span>
                    <h3 className="mt-0.5 text-base font-medium text-[var(--text-primary)]">
                      {scannedPreview.title}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      {scannedPreview.hospital} · {scannedPreview.date}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleConfirmLabSave}
                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)]"
                  >
                    <Check size={16} strokeWidth={1.5} />
                    <span>ยืนยันบันทึกลงประวัติ</span>
                  </button>
                </div>

                <p className="mt-3 rounded-lg bg-[var(--bg-page)] p-3 text-sm text-[var(--text-secondary)]">
                  {scannedPreview.aiSummary}
                </p>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[var(--border-hairline)] text-xs text-[var(--text-muted)]">
                        <th className="py-2 font-medium">รายการตรวจ</th>
                        <th className="py-2 text-right font-medium">ค่าที่ตรวจได้</th>
                        <th className="py-2 text-right font-medium">ค่าอ้างอิง</th>
                        <th className="py-2 text-right font-medium">สถานะ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {scannedPreview.metrics.map((m) => (
                        <tr key={m.name}>
                          <td className="py-2.5 text-[var(--text-primary)]">{m.name}</td>
                          <td className="py-2.5 text-right font-mono tabular-nums text-[var(--text-primary)]">
                            {m.value} {m.unit}
                          </td>
                          <td className="py-2.5 text-right font-mono text-xs text-[var(--text-muted)] tabular-nums">
                            {m.referenceRange}
                          </td>
                          <td className="py-2.5 text-right text-xs font-medium">
                            <span
                              className={
                                m.status === "normal"
                                  ? "text-[var(--positive)]"
                                  : "text-[var(--warning)]"
                              }
                            >
                              {m.status === "normal"
                                ? "ปกติ"
                                : m.status === "high"
                                ? "สูงกว่าเกณฑ์"
                                : "ต่ำกว่าเกณฑ์"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Saved Lab Reports */}
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
              <h2 className="text-base font-medium text-[var(--text-primary)]">
                ใบผลตรวจที่บันทึกไว้ในระบบ ({labReports.length})
              </h2>
              <div className="mt-4 space-y-4">
                {labReports.map((lab) => (
                  <article
                    key={lab.id}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]/60 p-4"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-sm font-medium text-[var(--text-primary)]">
                        {lab.title}
                      </h3>
                      <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                        {lab.hospital} · {lab.date}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                      {lab.aiSummary}
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {lab.metrics.map((m) => (
                        <div
                          key={m.name}
                          className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] p-2.5"
                        >
                          <p className="truncate text-[11px] text-[var(--text-muted)]">
                            {m.name}
                          </p>
                          <p className="mt-1 font-mono text-sm font-medium tabular-nums text-[var(--text-primary)]">
                            {m.value}{" "}
                            <span className="text-[11px] font-normal text-[var(--text-muted)]">
                              {m.unit}
                            </span>
                          </p>
                          <p
                            className={`mt-0.5 text-[11px] ${
                              m.status === "normal"
                                ? "text-[var(--positive)]"
                                : "text-[var(--warning)]"
                            }`}
                          >
                            {m.status === "normal"
                              ? "ปกติ"
                              : m.status === "high"
                              ? "สูงกว่าเกณฑ์"
                              : "ต่ำกว่าเกณฑ์"}
                          </p>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: PROFILE, PASSIVE DATA, V1.5 DIAGNOSIS, V2 APPOINTMENTS */}
      {activeTab === "profile" && (
        <div className="space-y-6">
          {/* Passive Data Stats Row (4 compact stat cards, numbers only) */}
          <section>
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-medium text-[var(--text-primary)]">
                Passive Data จาก Smartwatch (7 วันล่าสุด)
              </h2>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                ซิงก์ล่าสุด วันนี้ 08:35 น.
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>ชีพจรขณะพัก (HR)</span>
                  <HeartPulse size={16} strokeWidth={1.5} />
                </div>
                <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[var(--text-primary)]">
                  {latestVital.heartRateBpm}{" "}
                  <span className="text-xs font-normal text-[var(--text-muted)]">bpm</span>
                </p>
                <p className="mt-1 text-xs text-[var(--warning)] tabular-nums">
                  +{latestVital.heartRateBpm - prevVital.heartRateBpm} bpm vs เมื่อวาน
                </p>
              </div>

              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>การนอนหลับ</span>
                  <Moon size={16} strokeWidth={1.5} />
                </div>
                <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[var(--text-primary)]">
                  {latestVital.sleepHours.toFixed(1)}{" "}
                  <span className="text-xs font-normal text-[var(--text-muted)]">ชม.</span>
                </p>
                <p className="mt-1 text-xs text-[var(--warning)] tabular-nums">
                  {(latestVital.sleepHours - prevVital.sleepHours).toFixed(1)} ชม. vs เมื่อวาน
                </p>
              </div>

              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>อุณหภูมิร่างกาย</span>
                  <Thermometer size={16} strokeWidth={1.5} />
                </div>
                <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[var(--text-primary)]">
                  {latestVital.bodyTempC.toFixed(1)}{" "}
                  <span className="text-xs font-normal text-[var(--text-muted)]">°C</span>
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)] tabular-nums">
                  +{(latestVital.bodyTempC - prevVital.bodyTempC).toFixed(1)}°C vs เมื่อวาน
                </p>
              </div>

              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>จำนวนก้าวเดิน</span>
                  <Footprints size={16} strokeWidth={1.5} />
                </div>
                <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[var(--text-primary)]">
                  {latestVital.steps.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)] tabular-nums">
                  ลดลง 43% vs เมื่อวาน
                </p>
              </div>
            </div>
          </section>

          {/* Main Trend Chart (2/3 width) + Personal Profile Summary (1/3 width) */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="lg:col-span-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
              <div className="flex items-baseline justify-between">
                <div>
                  <h3 className="text-sm font-medium text-[var(--text-primary)]">
                    แนวโน้มอัตราการเต้นหัวใจเฉลี่ยรายวัน (bpm)
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    สังเกตชีพจรสูงขึ้นชัดเจนหลังเหตุการณ์ลื่นตกบันไดวันที่ 25 ธ.ค.
                  </p>
                </div>
                <span className="font-mono text-xs text-[var(--accent)] tabular-nums">
                  20 – 26 ธ.ค. 2026
                </span>
              </div>

              {/* Clean SVG Line Chart with muted grid and one accent */}
              <div className="mt-5">
                <svg
                  viewBox="0 0 640 210"
                  className="h-52 w-full overflow-visible"
                  role="img"
                  aria-label="กราฟแนวโน้มอัตราการเต้นหัวใจ 7 วัน"
                >
                  {[60, 70, 80, 90, 100].map((val) => {
                    const y = 175 - ((val - 60) / 40) * 145;
                    return (
                      <g key={val}>
                        <line
                          x1={40}
                          x2={620}
                          y1={y}
                          y2={y}
                          stroke="rgba(26,29,30,0.08)"
                          strokeWidth="1"
                        />
                        <text
                          x={30}
                          y={y + 4}
                          textAnchor="end"
                          className="fill-[#6c767c] font-mono text-[11px]"
                        >
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  <polyline
                    fill="none"
                    stroke="#0f766e"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={PASSIVE_VITALS_7D.map((d, i) => {
                      const x = 60 + i * 90;
                      const y = 175 - ((d.heartRateBpm - 60) / 40) * 145;
                      return `${x},${y}`;
                    }).join(" ")}
                  />

                  {PASSIVE_VITALS_7D.map((d, i) => {
                    const x = 60 + i * 90;
                    const y = 175 - ((d.heartRateBpm - 60) / 40) * 145;
                    const elevated = d.heartRateBpm >= 84;
                    return (
                      <g key={d.dateLabel}>
                        <circle
                          cx={x}
                          cy={y}
                          r={elevated ? 5 : 4}
                          fill={elevated ? "#dc2626" : "#0f766e"}
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                        <text
                          x={x}
                          y={y - 10}
                          textAnchor="middle"
                          className={`font-mono text-[11px] ${
                            elevated ? "fill-[#dc2626]" : "fill-[#525b60]"
                          }`}
                        >
                          {d.heartRateBpm}
                        </text>
                        <text
                          x={x}
                          y={198}
                          textAnchor="middle"
                          className="fill-[#6c767c] font-mono text-[11px]"
                        >
                          {d.dateLabel}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </section>

            {/* Personal Profile Card */}
            <section className="lg:col-span-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
              <h3 className="text-sm font-medium text-[var(--text-primary)]">
                ประวัติส่วนตัวทางการแพทย์
              </h3>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border-hairline)] pb-2">
                  <dt className="shrink-0 text-[var(--text-muted)]">ชื่อ-สกุล</dt>
                  <dd className="text-right font-medium text-[var(--text-primary)]">
                    {patient.fullName}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border-hairline)] pb-2">
                  <dt className="shrink-0 text-[var(--text-muted)]">ข้อมูลพื้นฐาน</dt>
                  <dd className="whitespace-nowrap text-right font-mono text-xs tabular-nums text-[var(--text-primary)]">
                    {patient.age} ปี · {patient.gender} · {patient.bloodType}
                  </dd>
                </div>
                <div className="border-b border-[var(--border-hairline)] pb-2">
                  <dt className="text-xs text-[var(--text-muted)]">ประวัติแพ้ยา / อาหาร</dt>
                  <dd className="mt-1 space-y-1 text-xs font-medium text-[var(--critical)]">
                    {patient.allergies.map((a) => (
                      <div key={a}>• {a}</div>
                    ))}
                  </dd>
                </div>
                <div className="border-b border-[var(--border-hairline)] pb-2">
                  <dt className="text-xs text-[var(--text-muted)]">โรคประจำตัว</dt>
                  <dd className="mt-1 space-y-1 text-xs text-[var(--text-primary)]">
                    {patient.chronicConditions.map((c) => (
                      <div key={c}>• {c}</div>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[var(--text-muted)]">ผู้ติดต่อฉุกเฉิน</dt>
                  <dd className="mt-1 flex flex-wrap items-baseline justify-between gap-2 text-xs text-[var(--text-primary)]">
                    <span>
                      {patient.emergencyContact.name} ({patient.emergencyContact.relation})
                    </span>
                    <span className="whitespace-nowrap font-mono tabular-nums text-[var(--accent)]">
                      {patient.emergencyContact.phone}
                    </span>
                  </dd>
                </div>
              </dl>
            </section>
          </div>

          {/* v1.5 Diagnosis History + v2.0 Appointments */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
              <div className="flex items-baseline justify-between">
                <h3 className="text-sm font-medium text-[var(--text-primary)]">
                  ประวัติการวินิจฉัยจากแพทย์
                </h3>
                <span className="font-mono text-xs text-[var(--text-muted)]">v1.5</span>
              </div>
              <div className="mt-4 space-y-3">
                {DIAGNOSIS_HISTORY_V15.map((dx) => (
                  <div
                    key={dx.id}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]/60 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-[var(--accent)] tabular-nums">
                        ICD-10 {dx.icd10}
                      </span>
                      <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                        {dx.date} · {dx.time}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                      {dx.diagnosis}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      {dx.doctorName} · {dx.hospital}
                    </p>
                    <p className="mt-2 text-xs text-[var(--text-muted)]">แนวทาง: {dx.plan}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
              <div className="flex items-baseline justify-between">
                <h3 className="text-sm font-medium text-[var(--text-primary)]">
                  ตารางนัดหมายพบแพทย์
                </h3>
                <span className="font-mono text-xs text-[var(--text-muted)]">v2.0</span>
              </div>
              <div className="mt-4 space-y-3">
                {APPOINTMENTS_V2.map((apt) => (
                  <div
                    key={apt.id}
                    className="flex items-start gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]/60 p-3.5"
                  >
                    <Calendar
                      size={16}
                      strokeWidth={1.5}
                      className="mt-0.5 shrink-0 text-[var(--accent)]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-medium text-[var(--text-primary)]">
                          {apt.department}
                        </p>
                        <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                          {apt.date} · {apt.time}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        {apt.hospital} · {apt.doctorName}
                      </p>
                      <p className="mt-1.5 text-xs text-[var(--text-muted)]">{apt.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 4: MEDICAL MODE (KILLER FEATURE) */}
      {activeTab === "medical-mode" && (
        <div className="rounded-2xl border border-[var(--accent-border)] bg-[var(--bg-card)] p-6">
          <div className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="font-mono text-xs text-[var(--accent)]">
                Medical Mode · พร้อมยื่นให้สถานพยาบาล
              </span>
              <h2 className="mt-1 text-lg font-medium text-[var(--text-primary)]">
                AI แปลงไดอารี่ {visibleEntries.length} รายการเป็นรายงานสรุปทางการแพทย์แล้ว
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                คัดกรองตามสิทธิ์ PDPA ของคุณแล้ว ({hiddenCount} รายการส่วนตัวถูกซ่อนโดยอัตโนมัติ)
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenNfc}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-raised)]"
              >
                <span>แตะ NFC / แสดง QR</span>
              </button>
              <button
                type="button"
                onClick={onOpenDoctorA4}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)]"
              >
                <FileText size={16} strokeWidth={1.5} />
                <span>เปิดใบสรุป A4 สำหรับแพทย์</span>
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
              <p className="font-mono text-xs text-[var(--text-muted)]">
                Chief Complaint & HPI Summary
              </p>
              <p className="mt-2 text-sm text-[var(--text-primary)] leading-relaxed">
                ผู้ป่วยหญิงอายุ {patient.age} ปี มาด้วยอาการสำคัญ{" "}
                <span className="font-medium">
                  {visibleEntries[0]?.title || "ติดตามอาการทั่วไป"}
                </span>{" "}
                โดยมีประวัติย้อนหลัง {visibleEntries.length} เหตุการณ์สำคัญในช่วง 10 วันล่าสุด
                รวมถึงข้อมูลจาก Smartwatch ที่พบชีพจรขณะพักเพิ่มขึ้นเป็น {latestVital.heartRateBpm} bpm
                และชั่วโมงการนอนลดลงเหลือ {latestVital.sleepHours.toFixed(1)} ชม.
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
              <p className="font-mono text-xs text-[var(--text-muted)]">
                รายการที่เปิดสิทธิ์ส่งต่อให้แพทย์
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-[var(--text-secondary)]">
                {visibleEntries.slice(0, 4).map((e) => (
                  <li key={e.id} className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-[var(--text-primary)]">• {e.title}</span>
                    <span className="shrink-0 font-mono text-[var(--text-muted)] tabular-nums">
                      {e.date}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-4 text-xs text-[var(--text-muted)]">
            หมายเหตุ: รายงานนี้เรียบเรียงจากบันทึกของผู้ป่วยด้วย AI เพื่อช่วยลดเวลาซักประวัติ ไม่ใช่คำวินิจฉัยทางการแพทย์
          </p>
        </div>
      )}
    </div>
  );
}
