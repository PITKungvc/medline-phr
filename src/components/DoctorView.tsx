"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Building2,
  ClipboardList,
  FileText,
  Pill,
  Printer,
  ShieldCheck,
} from "lucide-react";
import type {
  DiaryEntry,
  LabReport,
  PatientProfile,
  RedFlagAlert,
} from "@/lib/types";
import {
  CATEGORY_LABELS,
  DIAGNOSIS_HISTORY_V15,
  PASSIVE_VITALS_7D,
  PREVIOUS_MEDICATIONS_V2,
} from "@/lib/mock-data";

interface DoctorViewProps {
  patient: PatientProfile;
  entries: DiaryEntry[];
  labReports: LabReport[];
  redFlags: RedFlagAlert[];
}

type DoctorTab = "a4-summary" | "ai-timeline" | "cross-hospital";

export function DoctorView({
  patient,
  entries,
  labReports,
  redFlags,
}: DoctorViewProps) {
  const [tab, setTab] = useState<DoctorTab>("a4-summary");

  // Respect patient PDPA visibility toggle
  const visibleEntries = entries.filter((e) => e.visibleToDoctor);
  const hiddenCount = entries.length - visibleEntries.length;
  const latestVital = PASSIVE_VITALS_7D[PASSIVE_VITALS_7D.length - 1];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="no-print flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs text-[var(--text-muted)]">
            มุมมองบุคลากรทางการแพทย์ · Patient-Consented PHR
          </p>
          <h1 className="mt-1 text-2xl font-medium tracking-tight text-[var(--text-primary)]">
            เวชระเบียนสรุปผู้ป่วย: {patient.fullName}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)] active:scale-[0.98]"
        >
          <Printer size={16} strokeWidth={1.5} />
          <span>พิมพ์ / บันทึก PDF (A4)</span>
        </button>
      </div>

      {/* Sub-tabs */}
      <div
        role="tablist"
        aria-label="มุมมองแพทย์"
        className="no-print flex flex-wrap gap-1 border-b border-[var(--border-hairline)] pb-2"
      >
        {(
          [
            { id: "a4-summary", label: "เอกสารสรุป 1 หน้า A4", icon: FileText },
            { id: "ai-timeline", label: "บันทึกประจำวัน (AI สรุป)", icon: ClipboardList },
            { id: "cross-hospital", label: "ประวัติการรักษาและยาเดิม (v2.0)", icon: Pill },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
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
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: 1-PAGE A4 CLINICAL SUMMARY (Signature Moment) */}
      {tab === "a4-summary" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <article className="print-a4-sheet lg:col-span-9 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-6 shadow-[0_6px_24px_rgba(26,29,30,0.06)] sm:p-8">
          {/* A4 Document Header */}
          <header className="flex flex-col gap-3 border-b-2 border-[var(--text-primary)] pb-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="font-mono text-xs text-[var(--accent)]">
                MedLine Clinical Summary · 1-Page A4 Patient Brief
              </p>
              <h2 className="mt-1 text-xl font-medium text-[var(--text-primary)]">
                {patient.fullName}
              </h2>
              <p className="mt-0.5 font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                HN {patient.hn} · อายุ {patient.age} ปี ({patient.gender}) · หมู่เลือด{" "}
                {patient.bloodType} · {patient.weightKg} kg / {patient.heightCm} cm
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                สร้างเอกสาร: 2026-12-26 13:20
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-xs text-[var(--accent)]">
                <ShieldCheck size={14} strokeWidth={1.5} />
                PDPA Consented ({patient.pdpaConsentDate})
              </p>
            </div>
          </header>

          {/* Critical Safety Strip: Allergies + Red Flags */}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-[rgba(220,38,38,0.25)] bg-[var(--critical-soft)] p-3">
              <p className="font-mono text-[11px] font-medium text-[var(--critical)]">
                Drug & Food Allergies
              </p>
              <ul className="mt-1 space-y-0.5 text-xs font-medium text-[var(--text-primary)]">
                {patient.allergies.map((a) => (
                  <li key={a}>• {a}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3">
              <p className="font-mono text-[11px] font-medium text-[var(--text-secondary)]">
                Underlying Conditions
              </p>
              <ul className="mt-1 space-y-0.5 text-xs text-[var(--text-primary)]">
                {patient.chronicConditions.map((c) => (
                  <li key={c}>• {c}</li>
                ))}
              </ul>
            </div>
          </div>

          {redFlags.length > 0 && (
            <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-[rgba(220,38,38,0.3)] bg-[#fff5f5] p-3">
              <AlertTriangle
                size={16}
                strokeWidth={1.5}
                className="mt-0.5 shrink-0 text-[var(--critical)]"
              />
              <div className="text-xs">
                <p className="font-medium text-[var(--critical)]">
                  AI Red Flag Alert: {redFlags[0].title}
                </p>
                <p className="mt-0.5 text-[var(--text-primary)]">{redFlags[0].reason}</p>
              </div>
            </div>
          )}

          {/* Passive Vitals Strip */}
          <section className="mt-5">
            <h3 className="font-mono text-xs font-medium text-[var(--text-secondary)]">
              1. Recent Vital Trends (Smartwatch Passive Sync)
            </h3>
            <div className="mt-2 grid grid-cols-4 divide-x divide-[var(--border-hairline)] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)]/50">
              <div className="p-2.5">
                <span className="block text-[11px] text-[var(--text-muted)]">Resting HR</span>
                <span className="font-mono text-sm font-medium tabular-nums text-[var(--text-primary)]">
                  {latestVital.heartRateBpm} bpm
                </span>
              </div>
              <div className="p-2.5">
                <span className="block text-[11px] text-[var(--text-muted)]">Body Temp</span>
                <span className="font-mono text-sm font-medium tabular-nums text-[var(--text-primary)]">
                  {latestVital.bodyTempC.toFixed(1)} °C
                </span>
              </div>
              <div className="p-2.5">
                <span className="block text-[11px] text-[var(--text-muted)]">Sleep (Last Night)</span>
                <span className="font-mono text-sm font-medium tabular-nums text-[var(--text-primary)]">
                  {latestVital.sleepHours.toFixed(1)} hrs
                </span>
              </div>
              <div className="p-2.5">
                <span className="block text-[11px] text-[var(--text-muted)]">Steps Today</span>
                <span className="font-mono text-sm font-medium tabular-nums text-[var(--text-primary)]">
                  {latestVital.steps.toLocaleString()}
                </span>
              </div>
            </div>
          </section>

          {/* AI-Synthesized HPI Timeline */}
          <section className="mt-5">
            <div className="flex items-baseline justify-between">
              <h3 className="font-mono text-xs font-medium text-[var(--text-secondary)]">
                2. AI-Synthesized Present Illness Timeline ({visibleEntries.length} entries)
              </h3>
              {hiddenCount > 0 && (
                <span className="text-[11px] text-[var(--text-muted)]">
                  ผู้ป่วยซ่อน {hiddenCount} รายการส่วนตัวตามสิทธิ์ PDPA
                </span>
              )}
            </div>
            <div className="mt-2 divide-y divide-[var(--border-hairline)] rounded-lg border border-[var(--border-hairline)]">
              {visibleEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="grid grid-cols-1 gap-1 px-3 py-2.5 text-xs sm:grid-cols-12 sm:gap-3"
                >
                  <div className="font-mono text-[var(--text-muted)] tabular-nums sm:col-span-3">
                    {entry.date} {entry.time}
                  </div>
                  <div className="sm:col-span-9">
                    <p className="font-medium text-[var(--text-primary)]">
                      {entry.title}{" "}
                      <span className="font-mono font-normal text-[var(--text-muted)]">
                        (Severity {entry.severity}/5)
                      </span>
                    </p>
                    <p className="mt-0.5 text-[var(--text-secondary)] leading-relaxed">
                      {entry.clinicalSummary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Lab Results + Active Medications side-by-side */}
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <section>
              <h3 className="font-mono text-xs font-medium text-[var(--text-secondary)]">
                3. Latest Lab Results ({labReports.length})
              </h3>
              <div className="mt-2 space-y-2">
                {labReports.slice(0, 2).map((lab) => (
                  <div
                    key={lab.id}
                    className="rounded-lg border border-[var(--border-hairline)] p-3 text-xs"
                  >
                    <div className="flex justify-between gap-2">
                      <span className="font-medium text-[var(--text-primary)]">
                        {lab.hospital}
                      </span>
                      <span className="font-mono text-[var(--text-muted)] tabular-nums">
                        {lab.date}
                      </span>
                    </div>
                    <p className="mt-1 text-[var(--text-secondary)] leading-relaxed">
                      {lab.aiSummary}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h3 className="font-mono text-xs font-medium text-[var(--text-secondary)]">
                4. Active Medications (Cross-Hospital v2.0)
              </h3>
              <div className="mt-2 space-y-2">
                {PREVIOUS_MEDICATIONS_V2.filter((m) => m.status === "active").map((med) => (
                  <div
                    key={med.id}
                    className="rounded-lg border border-[var(--border-hairline)] p-3 text-xs"
                  >
                    <div className="flex justify-between gap-2">
                      <span className="font-medium text-[var(--text-primary)]">{med.name}</span>
                      <span className="text-[var(--text-muted)]">{med.hospital}</span>
                    </div>
                    <p className="mt-0.5 text-[var(--text-secondary)]">{med.dosage}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <footer className="mt-6 border-t border-[var(--border-hairline)] pt-3 text-[11px] text-[var(--text-muted)] flex flex-wrap justify-between gap-2">
            <span>
              Disclaimer: เอกสารนี้สรุปจากข้อมูลที่ผู้ป่วยบันทึกด้วย AI เพื่อช่วยประกอบการซักประวัติเท่านั้น
            </span>
            <span className="font-mono tabular-nums">Emergency: {patient.emergencyContact.phone}</span>
          </footer>
        </article>

          {/* Desktop Clinical Quick-Summary Rail (hidden on print) */}
          <aside className="no-print lg:col-span-3 space-y-4">
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
              <p className="text-xs font-medium text-[var(--text-primary)]">
                สถานะข้อมูลที่ส่งต่อ
              </p>
              <dl className="mt-3 space-y-2.5 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">บันทึกที่เปิดเผย</dt>
                  <dd className="font-mono tabular-nums text-[var(--text-primary)]">
                    {visibleEntries.length} / {entries.length} รายการ
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">ใบผลตรวจแนบ</dt>
                  <dd className="font-mono tabular-nums text-[var(--text-primary)]">
                    {labReports.length} ฉบับ
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">อาการเสี่ยง (Red Flag)</dt>
                  <dd
                    className={`font-mono tabular-nums ${
                      redFlags.length > 0 ? "text-[var(--critical)]" : "text-[var(--positive)]"
                    }`}
                  >
                    {redFlags.length} รายการ
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 text-xs text-[var(--text-secondary)] leading-relaxed">
              <p className="font-medium text-[var(--text-primary)]">การส่งต่อข้ามสถานพยาบาล</p>
              <p className="mt-1.5">
                เอกสารฉบับนี้จัดรูปแบบมาตรฐาน A4 สำหรับพิมพ์แนบเวชระเบียนหรือบันทึกเป็นไฟล์ PDF ผ่านปุ่มพิมพ์ด้านบน
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* TAB 2: AI TIMELINE COMPARISON */}
      {tab === "ai-timeline" && (
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            เปรียบเทียบบันทึกผู้ป่วยกับข้อความสรุปมาตรฐานทางการแพทย์
          </h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            แสดงเฉพาะ {visibleEntries.length} รายการที่ผู้ป่วยอนุญาตให้เปิดเผยตามสิทธิ์ PDPA
          </p>

          <div className="mt-4 space-y-3">
            {visibleEntries.map((entry) => (
              <div
                key={entry.id}
                className="grid grid-cols-1 gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]/50 p-4 lg:grid-cols-2"
              >
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-muted)] tabular-nums">
                    <span>{entry.date}</span>
                    <span>·</span>
                    <span>{entry.time}</span>
                    <span>·</span>
                    <span>{CATEGORY_LABELS[entry.category]}</span>
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-[var(--text-primary)]">
                    {entry.title}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                    บันทึกผู้ป่วย: {entry.rawNote}
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--accent-border)] bg-[var(--bg-card)] p-3">
                  <span className="font-mono text-[11px] text-[var(--accent)]">
                    AI Standardized Summary
                  </span>
                  <p className="mt-1 text-sm text-[var(--text-primary)] leading-relaxed">
                    {entry.clinicalSummary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CROSS-HOSPITAL TREATMENTS & MEDICATIONS (v2.0) */}
      {tab === "cross-hospital" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
            <div className="flex items-center gap-2">
              <Building2 size={16} strokeWidth={1.5} className="text-[var(--accent)]" />
              <h2 className="text-base font-medium text-[var(--text-primary)]">
                บันทึกการรักษาจากแพทย์คนก่อน (ต่างโรงพยาบาล)
              </h2>
            </div>
            <div className="mt-4 space-y-3">
              {DIAGNOSIS_HISTORY_V15.map((dx) => (
                <div
                  key={dx.id}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]/60 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--accent)]">
                      {dx.hospital}
                    </span>
                    <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                      {dx.date}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                    {dx.diagnosis} ({dx.icd10})
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{dx.doctorName}</p>
                  <p className="mt-2 text-xs text-[var(--text-muted)]">แผนการรักษา: {dx.plan}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
            <div className="flex items-center gap-2">
              <Pill size={16} strokeWidth={1.5} className="text-[var(--accent)]" />
              <h2 className="text-base font-medium text-[var(--text-primary)]">
                รายการยาที่แพทย์คนก่อนหน้าจ่าย
              </h2>
            </div>
            <div className="mt-4 space-y-3">
              {PREVIOUS_MEDICATIONS_V2.map((med) => (
                <div
                  key={med.id}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]/60 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-[var(--text-primary)]">{med.name}</p>
                    <span
                      className={`font-mono text-xs ${
                        med.status === "active"
                          ? "text-[var(--positive)]"
                          : "text-[var(--text-muted)]"
                      }`}
                    >
                      {med.status === "active" ? "ใช้อยู่" : "จบคอร์สแล้ว"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{med.dosage}</p>
                  <p className="mt-2 font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                    {med.hospital} · {med.prescribedBy} · {med.date}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
