"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ClipboardList,
  FileText,
  Pill,
  Printer,
  Search,
  ShieldCheck,
} from "lucide-react";
import type { DiaryEntry, LabReport, PatientProfile } from "@/lib/types";
import {
  CATEGORY_LABELS,
  DIAGNOSIS_HISTORY_V15,
  PREVIOUS_MEDICATIONS_V2,
  buildClinicalFactHighlights,
  detectRedFlags,
} from "@/lib/mock-data";

interface DoctorViewProps {
  patients: PatientProfile[];
  entriesByPatient: Record<string, DiaryEntry[]>;
  labsByPatient: Record<string, LabReport[]>;
  selectedPatientId: string;
  onSelectPatient: (patientId: string) => void;
}

type DoctorTab = "a4-summary" | "ai-timeline" | "labs-meds";

export function DoctorView({
  patients,
  entriesByPatient,
  labsByPatient,
  selectedPatientId,
  onSelectPatient,
}: DoctorViewProps) {
  const [tab, setTab] = useState<DoctorTab>("a4-summary");
  const [search, setSearch] = useState("");
  const [onlyRedFlag, setOnlyRedFlag] = useState(false);

  const selectedPatient =
    patients.find((p) => p.id === selectedPatientId) ?? patients[0];
  const entries = entriesByPatient[selectedPatient.id] ?? [];
  const labReports = labsByPatient[selectedPatient.id] ?? [];
  const visibleEntries = entries.filter((e) => e.visibleToDoctor);
  const hiddenCount = entries.length - visibleEntries.length;
  const redFlags = useMemo(() => detectRedFlags(entries), [entries]);
  const factHighlights = useMemo(
    () => buildClinicalFactHighlights(selectedPatient, visibleEntries),
    [selectedPatient, visibleEntries]
  );

  const filteredPatients = useMemo(() => {
    return patients.filter((p) => {
      const pEntries = entriesByPatient[p.id] ?? [];
      const hasRf = detectRedFlags(pEntries).length > 0;
      if (onlyRedFlag && !hasRf) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        p.fullName.toLowerCase().includes(q) ||
        p.hn.toLowerCase().includes(q) ||
        p.chronicConditions.join(" ").toLowerCase().includes(q)
      );
    });
  }, [patients, entriesByPatient, onlyRedFlag, search]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-medium tracking-tight text-[var(--text-primary)]">
            ติดตามอาการผู้ป่วย
          </h1>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            เลือกผู้ป่วยจากรายชื่อด้านซ้ายเพื่อดูประวัติการรักษาและเอกสารสรุป A4
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)]"
        >
          <Printer size={16} strokeWidth={1.5} />
          <span>พิมพ์ A4 / PDF</span>
        </button>
      </div>

      {/* Main Split: Patient Roster (4 cols) + Selected Patient Record (8 cols) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Clean Patient Selector */}
        <aside className="no-print lg:col-span-4">
          <div className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] shadow-[var(--card-shadow)]">
            <div className="space-y-3 border-b border-[var(--border-hairline)] bg-[var(--bg-card-header)] p-4">
              <div className="relative">
                <Search
                  size={15}
                  strokeWidth={1.5}
                  className="pointer-events-none absolute left-3 top-2.5 text-[var(--text-muted)]"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ค้นหาชื่อผู้ป่วย หรือ HN"
                  className="h-9 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:bg-white"
                />
              </div>

              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setOnlyRedFlag(false)}
                  className={`h-7 rounded-md px-2.5 text-xs transition-colors duration-150 ${
                    !onlyRedFlag
                      ? "bg-[var(--text-primary)] text-white"
                      : "bg-[var(--bg-raised)] text-[var(--text-secondary)]"
                  }`}
                >
                  ทั้งหมด ({patients.length})
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyRedFlag(true)}
                  className={`h-7 rounded-md px-2.5 text-xs transition-colors duration-150 ${
                    onlyRedFlag
                      ? "bg-[var(--critical)] text-white"
                      : "bg-[var(--bg-raised)] text-[var(--text-secondary)]"
                  }`}
                >
                  อาการเสี่ยง
                </button>
              </div>
            </div>

            <ul className="divide-y divide-[var(--border-hairline)]">
              {filteredPatients.map((p) => {
                const pEntries = entriesByPatient[p.id] ?? [];
                const hasRf = detectRedFlags(pEntries).length > 0;
                const active = p.id === selectedPatient.id;
                const lastDate = pEntries[0]?.date ?? "-";

                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => onSelectPatient(p.id)}
                      className={`w-full px-4 py-3.5 text-left transition-colors duration-150 ${
                        active
                          ? "border-l-4 border-l-[var(--accent)] bg-[var(--accent-soft)]"
                          : "hover:bg-[var(--bg-card-header)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 truncate text-sm font-medium text-[var(--text-primary)]">
                          {hasRf && (
                            <span
                              className="h-2 w-2 shrink-0 rounded-full bg-[var(--critical)]"
                              title="มีอาการเสี่ยง"
                            />
                          )}
                          <span className="truncate">{p.fullName}</span>
                        </span>
                        <span className="shrink-0 font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                          {p.age} ปี
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-[var(--text-secondary)]">
                        {p.chronicConditions.join(" · ")}
                      </p>
                      <div className="mt-1 flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                        <span>{p.hn}</span>
                        <span>อัปเดต {lastDate}</span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* Right: Selected Patient Detail */}
        <section className="lg:col-span-8 space-y-4">
          {/* Sub-tabs */}
          <div className="no-print flex flex-wrap gap-1 border-b border-[var(--border-hairline)] pb-2">
            {(
              [
                { id: "a4-summary", label: "เอกสารสรุป A4", icon: FileText },
                { id: "ai-timeline", label: `ไทม์ไลน์ (${visibleEntries.length})`, icon: ClipboardList },
                { id: "labs-meds", label: "ผลตรวจ & ยาเดิม", icon: Pill },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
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
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: CLEAN 1-PAGE A4 SUMMARY */}
          {tab === "a4-summary" && (
            <article className="print-a4-sheet rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-6 shadow-[var(--card-shadow)] sm:p-8">
              <header className="flex flex-col gap-2 border-b-2 border-[var(--text-primary)] pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-mono text-xs text-[var(--accent)]">
                    MedLine Clinical Summary · A4
                  </p>
                  <h2 className="mt-1 text-xl font-medium text-[var(--text-primary)]">
                    {selectedPatient.fullName}
                  </h2>
                  <p className="mt-0.5 font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                    HN {selectedPatient.hn} · {selectedPatient.age} ปี ({selectedPatient.gender}) · {selectedPatient.bloodType}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="inline-flex items-center gap-1 text-xs text-[var(--accent)]">
                    <ShieldCheck size={14} strokeWidth={1.5} />
                    PDPA Consented
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                    {selectedPatient.primaryHospital ?? "MedLine Network"}
                  </p>
                </div>
              </header>

              {/* Allergies + Conditions inline */}
              <div className="mt-4 grid grid-cols-1 gap-4 border-b border-[var(--border-hairline)] pb-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="font-mono text-[var(--critical)]">ประวัติแพ้ยา</span>
                  <p className="mt-1 font-medium text-[var(--text-primary)]">
                    {selectedPatient.allergies.join(" · ")}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[var(--text-muted)]">โรคประจำตัว</span>
                  <p className="mt-1 text-[var(--text-primary)]">
                    {selectedPatient.chronicConditions.join(" · ")}
                  </p>
                </div>
              </div>

              {redFlags.length > 0 && (
                <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[rgba(220,38,38,0.28)] bg-[#fff5f5] p-3 text-xs">
                  <AlertTriangle size={15} strokeWidth={1.5} className="mt-0.5 shrink-0 text-[var(--critical)]" />
                  <div>
                    <span className="font-medium text-[var(--critical)]">
                      Red Flag: {redFlags[0].title}
                    </span>
                    <p className="mt-0.5 text-[var(--text-primary)]">{redFlags[0].reason}</p>
                  </div>
                </div>
              )}

              {/* Fact-Only Clinical Pattern Highlights (no diagnostic steering) */}
              {factHighlights.length > 0 && (
                <section className="mt-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)]/70 p-3.5 text-xs">
                  <p className="font-medium text-[var(--text-primary)]">
                    จุดสำคัญจากข้อมูล (Fact-Only · ไม่ชี้นำการวินิจฉัย)
                  </p>
                  <ul className="mt-1.5 space-y-1 text-[var(--text-secondary)] leading-relaxed">
                    {factHighlights.map((fact) => (
                      <li key={fact.id} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                            fact.kind === "allergy"
                              ? "bg-[var(--critical)]"
                              : fact.kind === "temporal"
                              ? "bg-[var(--warning)]"
                              : "bg-[var(--accent)]"
                          }`}
                        />
                        <span>{fact.text}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Timeline rows */}
              <section className="mt-5">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-mono text-xs text-[var(--text-muted)]">
                    1. ประวัติอาการล่าสุด (AI Summary)
                  </h3>
                  {hiddenCount > 0 && (
                    <span className="text-[11px] text-[var(--text-muted)]">
                      ซ่อน {hiddenCount} รายการตาม PDPA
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

              {/* Labs summary */}
              {labReports.length > 0 && (
                <section className="mt-5">
                  <h3 className="font-mono text-xs text-[var(--text-muted)]">
                    2. ผลตรวจทางห้องปฏิบัติการล่าสุด
                  </h3>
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
                <span>สรุปโดย AI เพื่อประกอบการซักประวัติเท่านั้น ไม่ใช่คำวินิจฉัยโรค</span>
                <span className="font-mono tabular-nums">
                  ฉุกเฉิน: {selectedPatient.emergencyContact.phone}
                </span>
              </footer>
            </article>
          )}

          {/* TAB 2: AI TIMELINE */}
          {tab === "ai-timeline" && (
            <div className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] shadow-[var(--card-shadow)]">
              <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-card-header)] px-6 py-4">
                <h2 className="text-base font-medium text-[var(--text-primary)]">
                  ประวัติบันทึกอาการ: {selectedPatient.fullName}
                </h2>
              </div>
              <ul className="divide-y divide-[var(--border-hairline)]">
                {visibleEntries.map((entry) => (
                  <li key={entry.id} className="px-6 py-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-[var(--text-primary)]">
                        {entry.title}
                      </p>
                      <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                        {entry.date} · {CATEGORY_LABELS[entry.category]}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">
                      ผู้ป่วยบันทึก: {entry.rawNote}
                    </p>
                    <p className="text-xs text-[var(--accent)]">
                      AI Clinical: {entry.clinicalSummary}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* TAB 3: LABS & CROSS-HOSPITAL MEDS */}
          {tab === "labs-meds" && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6">
                <h2 className="text-sm font-medium text-[var(--text-primary)]">
                  ใบผลตรวจ ({labReports.length})
                </h2>
                {labReports.length === 0 ? (
                  <p className="mt-3 text-xs text-[var(--text-muted)]">
                    ยังไม่มีใบผลตรวจที่บันทึกไว้สำหรับผู้ป่วยรายนี้
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-[var(--border-hairline)]">
                    {labReports.map((lab) => (
                      <li key={lab.id} className="py-3 text-xs">
                        <div className="flex justify-between gap-2">
                          <span className="font-medium text-[var(--text-primary)]">
                            {lab.title}
                          </span>
                          <span className="font-mono text-[var(--text-muted)]">
                            {lab.hospital} · {lab.date}
                          </span>
                        </div>
                        <p className="mt-1 text-[var(--text-secondary)]">{lab.aiSummary}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6">
                <h2 className="text-sm font-medium text-[var(--text-primary)]">
                  ประวัติการวินิจฉัยและยาเดิม (v2.0)
                </h2>
                <ul className="mt-3 divide-y divide-[var(--border-hairline)] text-xs">
                  {PREVIOUS_MEDICATIONS_V2.map((med) => (
                    <li key={med.id} className="flex justify-between gap-4 py-2.5">
                      <div>
                        <p className="font-medium text-[var(--text-primary)]">{med.name}</p>
                        <p className="text-[var(--text-secondary)]">{med.dosage}</p>
                      </div>
                      <span className="shrink-0 text-[var(--text-muted)]">{med.hospital}</span>
                    </li>
                  ))}
                  {DIAGNOSIS_HISTORY_V15.map((dx) => (
                    <li key={dx.id} className="flex justify-between gap-4 py-2.5">
                      <div>
                        <p className="font-medium text-[var(--text-primary)]">
                          {dx.diagnosis} ({dx.icd10})
                        </p>
                        <p className="text-[var(--text-secondary)]">{dx.doctorName}</p>
                      </div>
                      <span className="shrink-0 font-mono text-[var(--text-muted)]">
                        {dx.date}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
