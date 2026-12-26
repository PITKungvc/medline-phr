"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Database,
  HeartHandshake,
  Menu,
  Radio,
  ShieldCheck,
  Stethoscope,
  User,
  X,
} from "lucide-react";
import type {
  DiaryEntry,
  LabReport,
  PatientProfile,
  PatientTab,
  UserRole,
} from "@/lib/types";
import {
  INITIAL_DEPENDENT_ENTRIES,
  INITIAL_DIARY_ENTRIES,
  INITIAL_LAB_REPORTS,
  INITIAL_PATIENT,
  detectRedFlags,
} from "@/lib/mock-data";
import { PatientView } from "./PatientView";
import { DoctorView } from "./DoctorView";
import { CaregiverView } from "./CaregiverView";
import { NfcSecurityView } from "./NfcSecurityView";

const ROLE_ITEMS: {
  id: UserRole;
  label: string;
  desc: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
}[] = [
  {
    id: "patient",
    label: "ผู้ป่วย (Patient)",
    desc: "บันทึกประจำวัน · สแกนผลตรวจ",
    icon: User,
  },
  {
    id: "doctor",
    label: "แพทย์ (Doctor)",
    desc: "สรุป A4 · ไทม์ไลน์ AI",
    icon: Stethoscope,
  },
  {
    id: "caregiver",
    label: "ผู้ดูแล (Caregiver)",
    desc: "ติดตามอาการผู้สูงอายุ",
    icon: HeartHandshake,
  },
  {
    id: "nfc",
    label: "NFC & PDPA",
    desc: "บัตรแตะ · PIN · Pattern",
    icon: Radio,
  },
];

export function AppShell() {
  const [role, setRole] = useState<UserRole>("patient");
  const [patientTab, setPatientTab] = useState<PatientTab>("diary");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [patient, setPatient] = useState<PatientProfile>(INITIAL_PATIENT);
  const [entries, setEntries] = useState<DiaryEntry[]>(INITIAL_DIARY_ENTRIES);
  const [labReports, setLabReports] = useState<LabReport[]>(INITIAL_LAB_REPORTS);
  const [dependentEntries, setDependentEntries] = useState<DiaryEntry[]>(
    INITIAL_DEPENDENT_ENTRIES
  );
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [dataSource, setDataSource] = useState<"loading" | "supabase" | "mock">("loading");

  const pdpaDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/phr")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data.patient) setPatient(data.patient);
        if (Array.isArray(data.entries)) setEntries(data.entries);
        if (Array.isArray(data.dependentEntries)) setDependentEntries(data.dependentEntries);
        if (Array.isArray(data.labReports)) setLabReports(data.labReports);
        setDataSource(data.source === "supabase" ? "supabase" : "mock");
      })
      .catch(() => {
        if (active) setDataSource("mock");
      });
    return () => {
      active = false;
    };
  }, []);

  const redFlags = useMemo(() => detectRedFlags(entries), [entries]);

  const handleAddEntry = (entry: DiaryEntry) => {
    setEntries((prev) => [entry, ...prev]);
    fetch("/api/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entry, target: "primary" }),
    }).catch(() => {});
  };

  const handleToggleVisibility = (id: string) => {
    let nextVisible = true;
    setEntries((prev) =>
      prev.map((e) => {
        if (e.id === id) {
          nextVisible = !e.visibleToDoctor;
          return { ...e, visibleToDoctor: nextVisible };
        }
        return e;
      })
    );
    fetch("/api/entries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, visibleToDoctor: nextVisible }),
    }).catch(() => {});
  };

  const handleAddLabReport = (report: LabReport) => {
    setLabReports((prev) => [report, ...prev]);
    fetch("/api/labs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ report }),
    }).catch(() => {});
  };

  const handleAddDependentEntry = (entry: DiaryEntry) => {
    setDependentEntries((prev) => [entry, ...prev]);
    fetch("/api/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entry, target: "dependent" }),
    }).catch(() => {});
  };

  const openPdpaDialog = () => {
    pdpaDialogRef.current?.showModal();
  };

  const closePdpaDialog = () => {
    pdpaDialogRef.current?.close();
  };

  const handleSelectRole = (nextRole: UserRole) => {
    setRole(nextRole);
    setMobileMenuOpen(false);
  };

  const visibleEntriesCount = entries.filter((e) => e.visibleToDoctor).length;

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-sidebar)] px-4 lg:hidden">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent)] font-mono text-xs font-medium text-white">
            ML
          </span>
          <span className="text-base font-medium tracking-tight text-[var(--text-primary)]">
            MedLine
          </span>
        </div>
        <button
          type="button"
          aria-label="เปิดเมนู"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)]"
        >
          {mobileMenuOpen ? (
            <X size={18} strokeWidth={1.5} />
          ) : (
            <Menu size={18} strokeWidth={1.5} />
          )}
        </button>
      </header>

      {/* Sidebar (256px desktop, collapsible on mobile) */}
      <aside
        className={`no-print ${
          mobileMenuOpen ? "flex" : "hidden"
        } fixed inset-x-0 top-14 bottom-0 z-20 flex-col justify-between border-r border-[var(--border-hairline)] bg-[var(--bg-sidebar)] p-4 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0`}
      >
        <div>
          {/* Brand Wordmark (flat mark + clean name) */}
          <div className="hidden items-center gap-2.5 px-2 py-1 lg:flex">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent)] font-mono text-xs font-medium text-white">
              ML
            </span>
            <div>
              <p className="text-base font-medium leading-none text-[var(--text-primary)]">
                MedLine
              </p>
              <p className="mt-1 font-mono text-[11px] leading-none text-[var(--text-muted)]">
                Personal Health Record
              </p>
            </div>
          </div>

          {/* Role Switcher Navigation */}
          <nav aria-label="บทบาทผู้ใช้งาน" className="mt-2 lg:mt-6">
            <p className="px-2 pb-2 text-xs text-[var(--text-muted)]">มุมมองระบบ</p>
            <ul className="space-y-1">
              {ROLE_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = role === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectRole(item.id)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors duration-150 ${
                        active
                          ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.05)] ring-1 ring-[var(--border-hairline)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                        <Icon
                          size={16}
                          strokeWidth={1.5}
                          className={
                            active ? "text-[var(--accent)]" : "text-[var(--text-muted)]"
                          }
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium leading-tight">
                          {item.label}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-[var(--text-muted)]">
                          {item.desc}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Active Red Flag Quick Indicator */}
          {redFlags.length > 0 && (
            <div className="mt-6 rounded-xl border border-[rgba(220,38,38,0.2)] bg-[var(--bg-card)] p-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[var(--critical)]" />
                <span className="text-xs font-medium text-[var(--critical)]">
                  พบอาการเสี่ยง {redFlags.length} รายการ
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[var(--text-secondary)] leading-relaxed">
                {redFlags[0].title}
              </p>
            </div>
          )}
        </div>

        {/* Bottom PDPA Status Card */}
        <div className="mt-6 border-t border-[var(--border-hairline)] pt-4 pb-10 lg:pb-10">
          <button
            type="button"
            onClick={openPdpaDialog}
            className="flex w-full items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 py-2.5 text-left transition-colors duration-150 hover:bg-[var(--bg-page)]"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} strokeWidth={1.5} className="text-[var(--accent)]" />
              <div>
                <p className="text-xs font-medium text-[var(--text-primary)]">
                  PDPA Consent
                </p>
                <p className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                  เปิด {visibleEntriesCount}/{entries.length} รายการ
                </p>
              </div>
            </div>
            <span className="text-xs text-[var(--accent)]">ตั้งค่า</span>
          </button>
          <div className="mt-2 flex items-center gap-1.5 px-1 font-mono text-[11px] text-[var(--text-muted)]">
            <Database
              size={12}
              strokeWidth={1.5}
              className={dataSource === "supabase" ? "text-[var(--positive)]" : "text-[var(--text-muted)]"}
            />
            <span>
              {dataSource === "supabase"
                ? "Supabase Connected"
                : dataSource === "loading"
                ? "Syncing..."
                : "Local Mock Mode"}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content Fluid Area */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-[1280px]">
          {role === "patient" && (
            <PatientView
              activeTab={patientTab}
              onChangeTab={setPatientTab}
              patient={patient}
              entries={entries}
              labReports={labReports}
              redFlags={redFlags}
              reminderEnabled={reminderEnabled}
              onToggleReminder={() => setReminderEnabled((v) => !v)}
              onAddEntry={handleAddEntry}
              onToggleVisibility={handleToggleVisibility}
              onAddLabReport={handleAddLabReport}
              onOpenDoctorA4={() => setRole("doctor")}
              onOpenNfc={() => setRole("nfc")}
            />
          )}

          {role === "doctor" && (
            <DoctorView
              patient={patient}
              entries={entries}
              labReports={labReports}
              redFlags={redFlags}
            />
          )}

          {role === "caregiver" && (
            <CaregiverView
              entries={dependentEntries}
              onAddDependentEntry={handleAddDependentEntry}
            />
          )}

          {role === "nfc" && (
            <NfcSecurityView
              patient={patient}
              entries={entries}
              redFlags={redFlags}
              onOpenPdpaModal={openPdpaDialog}
              onOpenDoctorA4={() => setRole("doctor")}
            />
          )}
        </div>
      </main>

      {/* Native <dialog> PDPA Consent Modal (Modern Web Guidance) */}
      <dialog
        ref={pdpaDialogRef}
        aria-labelledby="pdpa-dialog-title"
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <ShieldCheck size={18} strokeWidth={1.5} className="text-[var(--accent)]" />
              <h1
                id="pdpa-dialog-title"
                className="text-base font-medium text-[var(--text-primary)]"
              >
                ข้อตกลงการคุ้มครองข้อมูลส่วนบุคคล (PDPA)
              </h1>
            </div>
            <button
              type="button"
              onClick={closePdpaDialog}
              aria-label="ปิดหน้าต่าง"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
            >
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>

          <div className="mt-4 space-y-3 text-sm text-[var(--text-secondary)] leading-relaxed">
            <p>
              ข้อมูลสุขภาพทั้งหมดใน MedLine จัดเก็บภายใต้การควบคุมของผู้ป่วยโดยตรง
              สถานพยาบาลไม่ได้แชร์ข้อมูลระหว่างกันโดยพลการ แต่ผู้ป่วยเป็นผู้นำส่งข้อมูลด้วยตนเองเมื่อเข้ารับการรักษา
            </p>
            <ul className="space-y-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5 text-xs text-[var(--text-primary)]">
              <li>• ผู้ป่วยสามารถกดเปิดหรือซ่อนบันทึกแต่ละรายการก่อนยื่นให้แพทย์ได้ตลอดเวลา</li>
              <li>• การแตะ NFC ต้องยืนยันด้วย PIN 4 หลักหรือ Pattern 3×3 ทุกครั้ง</li>
              <li>
                • กรณีฉุกเฉินที่ผู้ป่วยหมดสติ การสแกนลายนิ้วมือสำรองจะเปิดเฉพาะหมู่เลือด ประวัติแพ้ยา โรคประจำตัว และเบอร์ติดต่อฉุกเฉิน
              </li>
            </ul>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
            <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--text-primary)]">
              <input
                type="checkbox"
                checked={patient.pdpaConsentAccepted}
                onChange={(e) => {
                  const accepted = e.target.checked;
                  setPatient((prev) => ({
                    ...prev,
                    pdpaConsentAccepted: accepted,
                  }));
                  fetch("/api/phr", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ pdpaConsentAccepted: accepted }),
                  }).catch(() => {});
                }}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>ยินยอมให้จัดเก็บและสรุปข้อมูลด้วย AI (ยืนยันเมื่อ {patient.pdpaConsentDate})</span>
            </label>

            <button
              type="button"
              onClick={closePdpaDialog}
              className="inline-flex h-9 items-center rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              ตกลง
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
