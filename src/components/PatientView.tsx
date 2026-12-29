"use client";

import React, { useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Bell,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  EyeOff,
  FileSearch,
  FileText,
  Mic,
  MicOff,
  Plus,
  Printer,
  ScanLine,
  ShieldCheck,
  Stethoscope,
  Upload,
  X,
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
  assessSymptomTriage,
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
  1: "bg-[#15803D]",
  2: "bg-[#65A30D]",
  3: "bg-[#CA8A04]",
  4: "bg-[#EA580C]",
  5: "bg-[#B91C1C]",
};

const SEVERITY_BUTTON_STYLES: Record<
  1 | 2 | 3 | 4 | 5,
  { active: string; idle: string }
> = {
  1: {
    active: "border-[#15803D] bg-[#15803D] text-white ring-2 ring-[#15803D]/30",
    idle: "border-[#86EFAC] bg-[#ECFDF3] text-[#166534] hover:bg-[#DCFCE7]",
  },
  2: {
    active: "border-[#65A30D] bg-[#65A30D] text-white ring-2 ring-[#65A30D]/30",
    idle: "border-[#BEF264] bg-[#F7FEE7] text-[#3F6212] hover:bg-[#ECFCCB]",
  },
  3: {
    active: "border-[#CA8A04] bg-[#CA8A04] text-white ring-2 ring-[#CA8A04]/30",
    idle: "border-[#FCD34D] bg-[#FEF9C3] text-[#92400E] hover:bg-[#FEF08A]",
  },
  4: {
    active: "border-[#EA580C] bg-[#EA580C] text-white ring-2 ring-[#EA580C]/30",
    idle: "border-[#FDBA74] bg-[#FFEDD5] text-[#9A3412] hover:bg-[#FED7AA]",
  },
  5: {
    active: "border-[#B91C1C] bg-[#B91C1C] text-white ring-2 ring-[#B91C1C]/30",
    idle: "border-[#FCA5A5] bg-[#FEE2E2] text-[#991B1B] hover:bg-[#FECACA]",
  },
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
  const [category, setCategory] = useState<DiaryCategory>("symptom");
  const [title, setTitle] = useState("");
  const [rawNote, setRawNote] = useState("");
  const [severity, setSeverity] = useState<1 | 2 | 3 | 4 | 5>(2);
  const [visibleToDoctor, setVisibleToDoctor] = useState(true);
  const [justSaved, setJustSaved] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(entries[0]?.id ?? null);
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState("");
  const a4PreviewDialogRef = useRef<HTMLDialogElement>(null);

  const startThaiVoiceInput = () => {
    setVoiceNotice("");
    const SpeechRec =
      typeof window !== "undefined"
        ? (
            window as unknown as {
              SpeechRecognition?: new () => {
                lang: string;
                interimResults: boolean;
                onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
                onerror: () => void;
                onend: () => void;
                start: () => void;
              };
              webkitSpeechRecognition?: new () => {
                lang: string;
                interimResults: boolean;
                onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
                onerror: () => void;
                onend: () => void;
                start: () => void;
              };
            }
          ).SpeechRecognition ||
          (
            window as unknown as {
              webkitSpeechRecognition?: new () => {
                lang: string;
                interimResults: boolean;
                onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
                onerror: () => void;
                onend: () => void;
                start: () => void;
              };
            }
          ).webkitSpeechRecognition
        : undefined;

    if (!SpeechRec) {
      setVoiceNotice("เบราว์เซอร์นี้ไม่รองรับการพิมพ์ด้วยเสียง (แนะนำ Chrome / Edge)");
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = "th-TH";
      rec.interimResults = false;
      setIsListening(true);
      rec.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript ?? "";
        if (spoken) {
          setTitle((prev) => (prev ? `${prev} ${spoken}` : spoken));
        }
      };
      rec.onerror = () => {
        setIsListening(false);
        setVoiceNotice("ไม่สามารถเข้าถึงไมโครโฟนได้ กรุณาอนุญาตการใช้ไมค์");
      };
      rec.onend = () => setIsListening(false);
      rec.start();
    } catch {
      setIsListening(false);
      setVoiceNotice("ไม่สามารถเริ่มการรับเสียงได้");
    }
  };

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
    setExpandedId(newEntry.id);
    setTitle("");
    setRawNote("");
    setSeverity(2);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  const applyRedFlagPreset = () => {
    setCategory("symptom");
    setTitle("มีไข้สูง 38.8°C หัวใจเต้นเร็วและหายใจหอบ");
    setRawNote("ตัวร้อนหนาวสั่น ชีพจร 116 bpm และหอบเหนื่อยเวลาเดิน");
    setSeverity(4);
    setVisibleToDoctor(true);
  };

  const handleSimulateScan = (sampleIdx: number) => {
    setScanningIndex(sampleIdx);
    setScannedPreview(null);
    setTimeout(() => {
      setScanningIndex(null);
      setScannedPreview(SAMPLE_SCANNABLE_LABS[sampleIdx]);
    }, 800);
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
  const latestVital = PASSIVE_VITALS_7D[PASSIVE_VITALS_7D.length - 1];
  const triage = assessSymptomTriage(entries);

  const triageStyles = {
    red: {
      box: "border-[#991B1B] bg-[#B91C1C] text-white shadow-[var(--card-shadow)]",
      label: "text-white",
      dot: "bg-white",
      sub: "text-[#FEE2E2]",
      muted: "text-[#FECACA]",
      btn: "border-white bg-white text-[#991B1B] font-semibold hover:bg-[#FEF2F2]",
    },
    yellow: {
      box: "border-[#92400E] bg-[#B45309] text-white shadow-[var(--card-shadow)]",
      label: "text-white",
      dot: "bg-white",
      sub: "text-[#FEF3C7]",
      muted: "text-[#FDE68A]",
      btn: "border-white bg-white text-[#92400E] font-semibold hover:bg-[#FFFBEB]",
    },
    green: {
      box: "border-[#166534] bg-[#15803D] text-white shadow-[var(--card-shadow)]",
      label: "text-white",
      dot: "bg-white",
      sub: "text-[#DCFCE7]",
      muted: "text-[#BBF7D0]",
      btn: "border-white bg-white text-[#166534] font-semibold hover:bg-[#F0FDF4]",
    },
  }[triage.level];

  return (
    <div className="space-y-6">
      {/* Clean Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-medium tracking-tight text-[var(--text-primary)]">
            {patient.fullName}
          </h1>
          <p className="mt-0.5 font-mono text-xs text-[var(--text-muted)] tabular-nums">
            HN {patient.hn} · หมู่เลือด {patient.bloodType}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleReminder}
            className={`inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3 text-xs transition-colors duration-150 ${
              reminderEnabled
                ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
            }`}
          >
            <Bell size={15} strokeWidth={1.5} aria-hidden="true" />
            <span>{reminderEnabled ? "เตือน 20:00 น." : "ปิดแจ้งเตือน"}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onChangeTab(activeTab === "medical-mode" ? "diary" : "medical-mode")
            }
            className={`inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 text-sm font-medium transition-[transform,background-color,border-color] duration-150 active:scale-[0.97] ${
              activeTab === "medical-mode"
                ? "border-2 border-[var(--accent)] bg-[var(--bg-card)] text-[var(--accent)] hover:bg-[var(--accent-soft)]"
                : "bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]"
            }`}
          >
            {activeTab === "medical-mode" ? (
              <>
                <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>กลับหน้าบันทึก</span>
              </>
            ) : (
              <>
                <Stethoscope size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>โหมดพบแพทย์ (A4)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Sub-tabs */}
      <div
        role="tablist"
        aria-label="หมวดหมู่ผู้ป่วย"
        className="flex flex-wrap gap-1 border-b border-[var(--border-hairline)] pb-2"
      >
        {(
          [
            { id: "diary", label: "บันทึกประจำวัน", icon: Clock },
            { id: "scanner", label: "สแกนผลตรวจ", icon: ScanLine },
            { id: "profile", label: "ประวัติ & สมาร์ทวอทช์", icon: Activity },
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
              className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm transition-colors duration-150 ${
                active
                  ? "bg-[var(--accent)] font-medium text-white shadow-sm"
                  : "border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--bg-raised)]"
              }`}
            >
              <Icon
                size={15}
                strokeWidth={1.75}
                className={active ? "text-white" : "text-[var(--text-muted)]"}
              />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3-Level Non-Diagnostic AI Symptom Triage Card */}
      <section
        aria-label="ผลการประเมินความเร่งด่วนเบื้องต้น"
        className={`rounded-xl border px-4 py-4 sm:px-5 ${triageStyles.box}`}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${triageStyles.dot}`}
                aria-hidden="true"
              />
              <p className={`text-sm font-medium ${triageStyles.label}`}>
                {triage.levelLabel}
              </p>
            </div>
            <p className="text-sm font-medium text-white">
              {triage.headline}
            </p>
            <p className={`text-xs leading-relaxed ${triageStyles.sub}`}>
              {triage.reason}
            </p>
            <div className="flex flex-col gap-1 pt-1 text-xs text-white sm:flex-row sm:flex-wrap sm:gap-x-5">
              <span>
                <strong className="font-semibold">แผนกที่แนะนำ:</strong>{" "}
                {triage.suggestedDepartment}
              </span>
              <span>
                <strong className="font-semibold">ข้อควรสังเกต:</strong>{" "}
                {triage.watchOutFor}
              </span>
            </div>
            <p className={`pt-0.5 text-[11px] ${triageStyles.muted}`}>
              ระบบประเมินความเร่งด่วนเบื้องต้นจากข้อมูลที่บันทึกเท่านั้น ไม่ระบุชื่อโรคและไม่ทดแทนการวินิจฉัยของแพทย์
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (activeTab === "medical-mode") {
                a4PreviewDialogRef.current?.showModal();
              } else {
                onChangeTab("medical-mode");
              }
            }}
            className={`inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-colors duration-150 ${triageStyles.btn}`}
          >
            ดูตัวอย่างใบสรุปที่แพทย์จะเห็น
          </button>
        </div>
      </section>

      {/* TAB 1: DIARY & CLEAN EXPANDABLE TIMELINE */}
      {activeTab === "diary" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Clean Composer */}
          <section className="lg:col-span-5">
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 shadow-[var(--card-shadow)]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-medium text-[var(--text-primary)]">
                  บันทึกอาการวันนี้
                </h2>
                <button
                  type="button"
                  onClick={applyRedFlagPreset}
                  className="text-xs text-[var(--accent)] hover:underline"
                >
                  ทดลองอาการเสี่ยง
                </button>
              </div>

              <form onSubmit={handleDiarySubmit} className="mt-5 space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(CATEGORY_LABELS) as DiaryCategory[]).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`h-8 rounded-lg border px-2.5 text-xs transition-colors duration-150 ${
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
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="diary-title"
                      className="block text-sm text-[var(--text-secondary)]"
                    >
                      อาการหรือเหตุการณ์
                    </label>
                    <button
                      type="button"
                      onClick={startThaiVoiceInput}
                      className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-[transform,background-color] duration-150 active:scale-[0.97] ${
                        isListening
                          ? "border-[var(--critical)] bg-[var(--critical-soft)] text-[var(--critical)]"
                          : "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)]/15"
                      }`}
                    >
                      {isListening ? (
                        <>
                          <MicOff size={14} strokeWidth={1.5} aria-hidden="true" />
                          <span>กำลังฟัง…</span>
                        </>
                      ) : (
                        <>
                          <Mic size={14} strokeWidth={1.5} aria-hidden="true" />
                          <span>พูดเพื่อจด (ไทย)</span>
                        </>
                      )}
                    </button>
                  </div>
                  <input
                    id="diary-title"
                    name="diary-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="เช่น ปวดหัวตุบๆ น้ำมูกใส หรือลื่นล้ม…"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] px-3.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:bg-white"
                  />
                  {voiceNotice && (
                    <p aria-live="polite" className="mt-1 text-xs text-[var(--warning)]">
                      {voiceNotice}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="diary-note"
                    className="block text-xs text-[var(--text-secondary)]"
                  >
                    รายละเอียด (ไม่บังคับ)
                  </label>
                  <textarea
                    id="diary-note"
                    rows={2}
                    value={rawNote}
                    onChange={(e) => setRawNote(e.target.value)}
                    placeholder="เวลาที่เริ่มเป็น หรือยาที่ทานไปแล้ว"
                    className="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:bg-white"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 whitespace-nowrap text-xs text-[var(--text-muted)]">
                      ความรุนแรง
                    </span>
                    {([1, 2, 3, 4, 5] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        aria-pressed={severity === lvl}
                        onClick={() => setSeverity(lvl)}
                        className={`h-9 w-9 rounded-lg border font-mono text-xs font-semibold tabular-nums transition-[transform,background-color,border-color,color] duration-150 active:scale-[0.95] ${
                          severity === lvl
                            ? SEVERITY_BUTTON_STYLES[lvl].active
                            : SEVERITY_BUTTON_STYLES[lvl].idle
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setVisibleToDoctor((v) => !v)}
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--border-hairline)] px-2.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]"
                  >
                    {visibleToDoctor ? (
                      <>
                        <Eye size={14} strokeWidth={1.5} aria-hidden="true" className="text-[var(--accent)]" />
                        <span>แพทย์เห็น</span>
                      </>
                    ) : (
                      <>
                        <EyeOff size={14} strokeWidth={1.5} aria-hidden="true" />
                        <span>ซ่อน</span>
                      </>
                    )}
                  </button>
                </div>

                <button
                  type="submit"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--text-primary)] px-4 text-base font-medium text-white transition-[transform,background-color] duration-150 hover:bg-[#2d3234] active:scale-[0.98]"
                >
                  {justSaved ? (
                    <>
                      <Check size={16} strokeWidth={1.5} />
                      <span>บันทึกแล้ว</span>
                    </>
                  ) : (
                    <>
                      <Plus size={16} strokeWidth={1.5} />
                      <span>บันทึกลงไทม์ไลน์</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </section>

          {/* Right: Flat, Scannable Expandable Timeline (no boxes inside boxes) */}
          <section className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] shadow-[var(--card-shadow)]">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-card-header)] px-6 py-4">
                <h2 className="text-base font-medium text-[var(--text-primary)]">
                  ไทม์ไลน์อาการ ({entries.length})
                </h2>
                <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                  เปิดให้แพทย์ {visibleEntries.length}/{entries.length}
                </span>
              </div>

              <ul className="divide-y divide-[var(--border-hairline)]">
                {entries.map((entry) => {
                  const isOpen = expandedId === entry.id;
                  return (
                    <li
                      key={entry.id}
                      className={`px-6 py-4 transition-colors duration-150 ${
                        !entry.visibleToDoctor ? "bg-[var(--bg-page)]/60 opacity-75" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setExpandedId(isOpen ? null : entry.id)}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left"
                        >
                          <span
                            className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                              entry.isRedFlag
                                ? "bg-[var(--critical)]"
                                : SEVERITY_DOT[entry.severity]
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                              {entry.title}
                            </p>
                            <p className="mt-0.5 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                              {entry.date} · {entry.time} · {CATEGORY_LABELS[entry.category]}
                            </p>
                          </div>
                          {isOpen ? (
                            <ChevronUp size={16} strokeWidth={1.5} className="shrink-0 text-[var(--text-muted)]" />
                          ) : (
                            <ChevronDown size={16} strokeWidth={1.5} className="shrink-0 text-[var(--text-muted)]" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleVisibility(entry.id)}
                          aria-label={entry.visibleToDoctor ? "ซ่อนจากแพทย์" : "แสดงต่อแพทย์"}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]"
                        >
                          {entry.visibleToDoctor ? (
                            <Eye size={14} strokeWidth={1.5} className="text-[var(--accent)]" />
                          ) : (
                            <EyeOff size={14} strokeWidth={1.5} />
                          )}
                        </button>
                      </div>

                      {isOpen && (
                        <div className="mt-3 ml-5 space-y-2 border-l-2 border-[var(--border-hairline)] pl-4 text-sm">
                          <p className="text-[var(--text-secondary)] leading-relaxed">
                            {entry.rawNote}
                          </p>
                          <p className="text-xs text-[var(--accent)] leading-relaxed">
                            สรุปสำหรับแพทย์: {entry.clinicalSummary}
                          </p>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: LAB REPORT SCANNER */}
      {activeTab === "scanner" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="lg:col-span-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 space-y-4 shadow-[var(--card-shadow)]">
            <h2 className="text-base font-medium text-[var(--text-primary)]">
              สแกนใบผลตรวจ
            </h2>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-page)] px-4 py-7 text-center hover:bg-[var(--bg-raised)]">
              <Upload size={18} strokeWidth={1.5} className="text-[var(--text-muted)]" />
              <span className="mt-2 text-sm font-medium text-[var(--text-primary)]">
                อัปโหลดรูปหรือ PDF ใบผลตรวจ
              </span>
              <input
                type="file"
                accept="image/*,.pdf"
                className="sr-only"
                onChange={() => handleSimulateScan(0)}
              />
            </label>

            <div className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)] pt-2">
              {SAMPLE_SCANNABLE_LABS.map((sample, idx) => (
                <button
                  key={sample.title}
                  type="button"
                  disabled={scanningIndex !== null}
                  onClick={() => handleSimulateScan(idx)}
                  className="flex w-full items-center justify-between py-3 text-left hover:text-[var(--accent)] disabled:opacity-60"
                >
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {sample.title}
                    </p>
                    <p className="font-mono text-xs text-[var(--text-muted)]">
                      {sample.hospital} · {sample.date}
                    </p>
                  </div>
                  <FileSearch size={16} strokeWidth={1.5} className="shrink-0 text-[var(--accent)]" />
                </button>
              ))}
            </div>
          </section>

          <section className="lg:col-span-7 space-y-4">
            {scanningIndex !== null && (
              <div className="rounded-2xl border border-[var(--accent-border)] bg-[var(--bg-card)] p-6 text-sm text-[var(--accent)]">
                กำลังอ่านค่าจากใบผลตรวจ…
              </div>
            )}

            {scannedPreview && (
              <div className="rounded-2xl border border-[var(--accent-border)] bg-[var(--bg-card)] p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-medium text-[var(--text-primary)]">
                      {scannedPreview.title}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      {scannedPreview.hospital} · {scannedPreview.date}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleConfirmLabSave}
                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
                  >
                    <Check size={16} strokeWidth={1.5} />
                    <span>บันทึกลงประวัติ</span>
                  </button>
                </div>

                <p className="mt-3 text-sm text-[var(--text-secondary)]">
                  {scannedPreview.aiSummary}
                </p>

                <table className="mt-4 w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-hairline)] text-xs text-[var(--text-muted)]">
                      <th className="py-2 font-medium">รายการ</th>
                      <th className="py-2 text-right font-medium">ผลตรวจ</th>
                      <th className="py-2 text-right font-medium">สถานะ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)]">
                    {scannedPreview.metrics.map((m) => (
                      <tr key={m.name}>
                        <td className="py-2.5 text-[var(--text-primary)]">{m.name}</td>
                        <td className="py-2.5 text-right font-mono tabular-nums">
                          {m.value} {m.unit}
                        </td>
                        <td
                          className={`py-2.5 text-right text-xs font-medium ${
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
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] shadow-[var(--card-shadow)]">
              <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-card-header)] px-6 py-4">
                <h2 className="text-base font-medium text-[var(--text-primary)]">
                  ใบผลตรวจที่บันทึกไว้ ({labReports.length})
                </h2>
              </div>
              <div className="divide-y divide-[var(--border-hairline)]">
                {labReports.map((lab) => (
                  <div key={lab.id} className="px-6 py-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-sm font-medium text-[var(--text-primary)]">
                        {lab.title}
                      </p>
                      <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                        {lab.hospital} · {lab.date}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {lab.aiSummary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: PROFILE & PASSIVE SMARTWATCH */}
      {activeTab === "profile" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
              <p className="text-xs text-[var(--text-muted)]">ชีพจรขณะพัก</p>
              <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums">
                {latestVital.heartRateBpm} <span className="text-xs text-[var(--text-muted)]">bpm</span>
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
              <p className="text-xs text-[var(--text-muted)]">การนอนเมื่อคืน</p>
              <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums">
                {latestVital.sleepHours.toFixed(1)} <span className="text-xs text-[var(--text-muted)]">ชม.</span>
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
              <p className="text-xs text-[var(--text-muted)]">อุณหภูมิร่างกาย</p>
              <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums">
                {latestVital.bodyTempC.toFixed(1)} <span className="text-xs text-[var(--text-muted)]">°C</span>
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
              <p className="text-xs text-[var(--text-muted)]">จำนวนก้าววันนี้</p>
              <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums">
                {latestVital.steps.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="lg:col-span-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6">
              <div className="flex items-baseline justify-between">
                <h2 className="text-sm font-medium text-[var(--text-primary)]">
                  แนวโน้มชีพจร 7 วัน (Smartwatch)
                </h2>
                <span className="font-mono text-xs text-[var(--text-muted)]">20 – 26 ธ.ค.</span>
              </div>

              <svg
                viewBox="0 0 640 190"
                className="mt-4 h-48 w-full overflow-visible"
                role="img"
                aria-label="กราฟชีพจร 7 วัน"
              >
                {[60, 75, 90].map((val) => {
                  const y = 160 - ((val - 60) / 35) * 130;
                  return (
                    <g key={val}>
                      <line x1={36} x2={620} y1={y} y2={y} stroke="rgba(26,29,30,0.07)" />
                      <text x={28} y={y + 4} textAnchor="end" className="fill-[#6c767c] font-mono text-[11px]">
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
                    const y = 160 - ((d.heartRateBpm - 60) / 35) * 130;
                    return `${x},${y}`;
                  }).join(" ")}
                />
                {PASSIVE_VITALS_7D.map((d, i) => {
                  const x = 60 + i * 90;
                  const y = 160 - ((d.heartRateBpm - 60) / 35) * 130;
                  const elevated = d.heartRateBpm >= 84;
                  return (
                    <g key={d.dateLabel}>
                      <circle cx={x} cy={y} r={4} fill={elevated ? "#dc2626" : "#0f766e"} stroke="#fff" strokeWidth="2" />
                      <text x={x} y={182} textAnchor="middle" className="fill-[#6c767c] font-mono text-[11px]">
                        {d.dateLabel}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </section>

            <section className="lg:col-span-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6">
              <h2 className="text-sm font-medium text-[var(--text-primary)]">ข้อมูลทางการแพทย์</h2>
              <dl className="mt-4 space-y-3 text-xs">
                <div className="flex justify-between gap-4 border-b border-[var(--border-hairline)] pb-2">
                  <dt className="text-[var(--text-muted)]">ข้อมูลพื้นฐาน</dt>
                  <dd className="whitespace-nowrap font-mono tabular-nums text-[var(--text-primary)]">
                    {patient.age} ปี · {patient.gender} · {patient.bloodType}
                  </dd>
                </div>
                <div className="border-b border-[var(--border-hairline)] pb-2">
                  <dt className="text-[var(--text-muted)]">แพ้ยา / อาหาร</dt>
                  <dd className="mt-1 font-medium text-[var(--critical)]">
                    {patient.allergies.join(", ")}
                  </dd>
                </div>
                <div className="border-b border-[var(--border-hairline)] pb-2">
                  <dt className="text-[var(--text-muted)]">โรคประจำตัว</dt>
                  <dd className="mt-1 text-[var(--text-primary)]">
                    {patient.chronicConditions.join(", ")}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">ติดต่อฉุกเฉิน</dt>
                  <dd className="whitespace-nowrap font-mono text-[var(--accent)] tabular-nums">
                    {patient.emergencyContact.phone}
                  </dd>
                </div>
              </dl>
            </section>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6">
              <h2 className="text-sm font-medium text-[var(--text-primary)]">
                ประวัติการวินิจฉัย (v1.5)
              </h2>
              <ul className="mt-3 divide-y divide-[var(--border-hairline)]">
                {DIAGNOSIS_HISTORY_V15.map((dx) => (
                  <li key={dx.id} className="py-3 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="font-medium text-[var(--text-primary)]">
                        {dx.diagnosis} ({dx.icd10})
                      </span>
                      <span className="font-mono text-[var(--text-muted)]">{dx.date}</span>
                    </div>
                    <p className="mt-0.5 text-[var(--text-secondary)]">
                      {dx.hospital} · {dx.doctorName}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6">
              <h2 className="text-sm font-medium text-[var(--text-primary)]">
                นัดหมายพบแพทย์ (v2.0)
              </h2>
              <ul className="mt-3 divide-y divide-[var(--border-hairline)]">
                {APPOINTMENTS_V2.map((apt) => (
                  <li key={apt.id} className="flex items-start gap-3 py-3 text-xs">
                    <Calendar size={15} strokeWidth={1.5} className="mt-0.5 shrink-0 text-[var(--accent)]" />
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-2">
                        <span className="font-medium text-[var(--text-primary)]">
                          {apt.department}
                        </span>
                        <span className="font-mono text-[var(--text-muted)]">{apt.date}</span>
                      </div>
                      <p className="mt-0.5 text-[var(--text-secondary)]">
                        {apt.hospital} · {apt.note}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}

      {/* TAB 4: MEDICAL MODE (Clean PDPA Selector + On-Demand A4 Dialog Preview) */}
      {activeTab === "medical-mode" && (
        <div className="no-print space-y-5">
          {/* Header & Actions */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-medium text-[var(--text-primary)]">
                โหมดพบแพทย์ (เลือกข้อมูลก่อนส่งต่อ)
              </h2>
              <p className="mt-0.5 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                เปิดสิทธิ์ {visibleEntries.length}/{entries.length} รายการ (ซ่อน {hiddenCount} รายการ)
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenNfc}
                className="inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-raised)]"
              >
                แตะ NFC / QR
              </button>
              <button
                type="button"
                onClick={() => a4PreviewDialogRef.current?.showModal()}
                className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white transition-[transform,background-color] duration-150 hover:bg-[var(--accent-hover)] active:scale-[0.97]"
              >
                <FileText size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>เปิดดูตัวอย่างเอกสาร A4</span>
              </button>
            </div>
          </div>

          {/* Single Clean PDPA Toggle Card */}
          <div className="max-w-3xl overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] shadow-[var(--card-shadow)]">
            <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-card-header)] px-5 py-4">
              <h3 className="text-sm font-medium text-[var(--text-primary)]">
                เลือกข้อมูลที่ให้แพทย์เห็น
              </h3>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                เปิดหรือซ่อนแต่ละรายการได้ตามต้องการ แล้วกดปุ่ม “เปิดดูตัวอย่างเอกสาร A4” เพื่อตรวจเช็กก่อนยื่นให้แพทย์
              </p>
            </div>

            <ul className="divide-y divide-[var(--border-hairline)]">
              {entries.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-sm font-medium ${
                        entry.visibleToDoctor
                          ? "text-[var(--text-primary)]"
                          : "text-[var(--text-muted)] line-through"
                      }`}
                    >
                      {entry.title}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                      {entry.date} · {CATEGORY_LABELS[entry.category]}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleVisibility(entry.id)}
                    aria-label={entry.visibleToDoctor ? "ซ่อนจากแพทย์" : "แสดงต่อแพทย์"}
                    aria-pressed={entry.visibleToDoctor}
                    className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-colors duration-150 ${
                      entry.visibleToDoctor
                        ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-muted)] hover:bg-[var(--bg-raised)]"
                    }`}
                  >
                    {entry.visibleToDoctor ? (
                      <>
                        <Eye size={14} strokeWidth={1.75} aria-hidden="true" />
                        <span>เปิด</span>
                      </>
                    ) : (
                      <>
                        <EyeOff size={14} strokeWidth={1.75} aria-hidden="true" />
                        <span>ซ่อน</span>
                      </>
                    )}
                  </button>
                </li>
              ))}
            </ul>

            {hiddenCount > 0 && (
              <p className="border-t border-[var(--border-hairline)] bg-[var(--bg-card-header)] px-5 py-3 text-xs text-[var(--text-muted)]">
                รายการที่ตั้งค่าซ่อน ({hiddenCount} รายการ) จะไม่แสดงในหน้าของแพทย์
              </p>
            )}
          </div>
        </div>
      )}

      {/* Native <dialog> A4 Doctor Preview Modal */}
      <dialog
        ref={a4PreviewDialogRef}
        aria-labelledby="a4-preview-dialog-title"
        className="!max-w-[min(860px,calc(100vw-24px))]"
      >
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-card)] px-5 py-3.5">
          <h2
            id="a4-preview-dialog-title"
            className="text-base font-medium text-[var(--text-primary)]"
          >
            ตัวอย่างเอกสาร A4 ที่แพทย์จะได้เห็น
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 text-xs font-medium text-white transition-[transform,background-color] duration-150 hover:bg-[var(--accent-hover)] active:scale-[0.97]"
            >
              <Printer size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>พิมพ์ A4</span>
            </button>
            <button
              type="button"
              onClick={() => a4PreviewDialogRef.current?.close()}
              aria-label="ปิดหน้าต่าง"
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] px-3 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-raised)]"
            >
              <X size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>ปิด</span>
            </button>
          </div>
        </div>

        <div className="max-h-[82vh] overflow-y-auto bg-[var(--bg-page)] p-4 sm:p-6">
          <article className="print-a4-sheet mx-auto max-w-[760px] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-6 shadow-[var(--card-shadow)] sm:p-8">
            <header className="flex flex-col gap-2 border-b-2 border-[var(--text-primary)] pb-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-mono text-xs text-[var(--accent)]">
                  MedLine Clinical Summary · A4 (Preview)
                </p>
                <h3 className="mt-1 text-xl font-medium text-[var(--text-primary)]">
                  {patient.fullName}
                </h3>
                <p className="mt-0.5 font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                  HN {patient.hn} · {patient.age} ปี ({patient.gender}) · {patient.bloodType}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="inline-flex items-center gap-1 text-xs text-[var(--accent)]">
                  <ShieldCheck size={14} strokeWidth={1.5} aria-hidden="true" />
                  PDPA Consented
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                  {patient.primaryHospital ?? "MedLine Network"}
                </p>
              </div>
            </header>

            <div className="mt-4 grid grid-cols-1 gap-4 border-b border-[var(--border-hairline)] pb-4 text-xs sm:grid-cols-2">
              <div>
                <span className="font-mono text-[var(--critical)]">ประวัติแพ้ยา</span>
                <p className="mt-1 font-medium text-[var(--text-primary)]">
                  {patient.allergies.join(" · ")}
                </p>
              </div>
              <div>
                <span className="font-mono text-[var(--text-muted)]">โรคประจำตัว</span>
                <p className="mt-1 text-[var(--text-primary)]">
                  {patient.chronicConditions.join(" · ")}
                </p>
              </div>
            </div>

            {redFlags.length > 0 && (
              <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[rgba(185,28,28,0.35)] bg-[#fff5f5] p-3 text-xs">
                <AlertTriangle
                  size={15}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[var(--critical)]"
                />
                <div>
                  <span className="font-medium text-[var(--critical)]">
                    Red Flag: {redFlags[0].title}
                  </span>
                  <p className="mt-0.5 text-[var(--text-primary)]">{redFlags[0].reason}</p>
                </div>
              </div>
            )}

            <section className="mt-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-mono text-xs text-[var(--text-muted)]">
                  1. ประวัติอาการล่าสุด
                </h4>
                {hiddenCount > 0 && (
                  <span className="text-[11px] text-[var(--text-muted)]">
                    รายการที่ตั้งค่าซ่อน ({hiddenCount} รายการ) จะไม่แสดงในหน้าของแพทย์
                  </span>
                )}
              </div>

              <div className="mt-2 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                {visibleEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="grid grid-cols-1 gap-1 py-3 text-xs sm:grid-cols-12 sm:gap-3"
                  >
                    <div className="font-mono text-[var(--text-muted)] tabular-nums sm:col-span-3">
                      {entry.date} {entry.time}
                    </div>
                    <div className="sm:col-span-9">
                      <p className="font-medium text-[var(--text-primary)]">
                        {entry.title}
                      </p>
                      <p className="mt-0.5 text-[var(--text-secondary)] leading-relaxed">
                        {entry.clinicalSummary}
                      </p>
                    </div>
                  </div>
                ))}
                {visibleEntries.length === 0 && (
                  <p className="py-4 text-xs text-[var(--text-muted)]">
                    ยังไม่มีรายการที่เปิดสิทธิ์ให้แพทย์ดู
                  </p>
                )}
              </div>
            </section>

            {labReports.length > 0 && (
              <section className="mt-5">
                <h4 className="font-mono text-xs text-[var(--text-muted)]">
                  2. ผลตรวจทางห้องปฏิบัติการล่าสุด
                </h4>
                <ul className="mt-2 space-y-2 text-xs">
                  {labReports.slice(0, 2).map((lab) => (
                    <li key={lab.id} className="flex flex-col gap-0.5">
                      <span className="font-medium text-[var(--text-primary)]">
                        {lab.title} ({lab.hospital} · {lab.date})
                      </span>
                      <span className="text-[var(--text-secondary)]">{lab.aiSummary}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <footer className="mt-6 flex flex-wrap justify-between gap-2 border-t border-[var(--border-hairline)] pt-3 text-[11px] text-[var(--text-muted)]">
              <span>
                สรุปจากบันทึกของผู้ป่วยเพื่อประกอบการซักประวัติเท่านั้น ไม่ใช่คำวินิจฉัยโรค
              </span>
              <span className="font-mono tabular-nums">
                ชีพจรล่าสุด {latestVital.heartRateBpm} bpm · นอน {latestVital.sleepHours.toFixed(1)} ชม.
              </span>
            </footer>
          </article>
        </div>
      </dialog>
    </div>
  );
}
