"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Database,
  HeartHandshake,
  Home,
  LogOut,
  Menu,
  Radio,
  ShieldCheck,
  ShieldEllipsis,
  Stethoscope,
  User,
  X,
} from "lucide-react";
import type {
  AuditLogEntry,
  AuthRole,
  AuthSession,
  DiaryEntry,
  LabReport,
  PatientProfile,
  PatientTab,
  UserRole,
} from "@/lib/types";
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_ENTRIES_BY_PATIENT,
  INITIAL_LABS_BY_PATIENT,
  INITIAL_PATIENTS,
  detectRedFlags,
} from "@/lib/mock-data";
import { LoginView } from "./LoginView";
import { PatientView } from "./PatientView";
import { DoctorView } from "./DoctorView";
import { CaregiverView } from "./CaregiverView";
import { NfcSecurityView } from "./NfcSecurityView";
import { AdminView } from "./AdminView";
import { BrandLogo } from "./BrandLogo";
import { TextSizeControl } from "./TextSizeControl";

const SESSION_STORAGE_KEY = "medline_phr_session_v1";

const ALL_NAV_ITEMS: {
  id: UserRole;
  label: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
  allowedFor: AuthRole[];
}[] = [
  { id: "admin", label: "ตรวจสอบระบบ", icon: ShieldEllipsis, allowedFor: ["admin"] },
  { id: "patient", label: "บันทึกสุขภาพ", icon: User, allowedFor: ["patient", "admin"] },
  { id: "doctor", label: "ติดตามผู้ป่วย", icon: Stethoscope, allowedFor: ["doctor", "admin"] },
  { id: "caregiver", label: "ผู้ป่วยในความดูแล", icon: HeartHandshake, allowedFor: ["caregiver", "admin"] },
  { id: "nfc", label: "NFC & PDPA", icon: Radio, allowedFor: ["patient", "doctor", "caregiver", "admin"] },
];

export function AppShell() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [authHydrated, setAuthHydrated] = useState(false);

  const [role, setRole] = useState<UserRole>("patient");
  const [patientTab, setPatientTab] = useState<PatientTab>("diary");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [patients, setPatients] = useState<PatientProfile[]>(INITIAL_PATIENTS);
  const [entriesByPatient, setEntriesByPatient] = useState<Record<string, DiaryEntry[]>>(
    INITIAL_ENTRIES_BY_PATIENT
  );
  const [labsByPatient, setLabsByPatient] = useState<Record<string, LabReport[]>>(
    INITIAL_LABS_BY_PATIENT
  );
  const [selectedDoctorPatientId, setSelectedDoctorPatientId] = useState<string>("PAT-0841");
  const [selectedDependentId, setSelectedDependentId] = useState<string>("PAT-0219");

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [dataSource, setDataSource] = useState<"loading" | "supabase" | "mock">("loading");

  const pdpaDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AuthSession;
        if (parsed?.role && parsed?.name) {
          setSession(parsed);
          setRole(parsed.role);
        }
      }
    } catch {
      // ignore
    } finally {
      setAuthHydrated(true);
    }
  }, []);

  const fetchAuditLogs = useCallback(() => {
    fetch("/api/audit")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.logs)) setAuditLogs(data.logs);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/phr")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.patients) && data.patients.length > 0) {
          setPatients(data.patients);
        }
        if (data.entriesByPatient) setEntriesByPatient(data.entriesByPatient);
        if (data.labsByPatient) setLabsByPatient(data.labsByPatient);
        setDataSource(data.source === "supabase" ? "supabase" : "mock");
      })
      .catch(() => {
        if (active) setDataSource("mock");
      });

    fetchAuditLogs();
    return () => {
      active = false;
    };
  }, [fetchAuditLogs]);

  const primaryPatient = patients.find((p) => p.id === "PAT-0841") ?? patients[0];
  const primaryEntries = entriesByPatient[primaryPatient.id] ?? [];
  const primaryLabs = labsByPatient[primaryPatient.id] ?? [];
  const primaryRedFlags = useMemo(() => detectRedFlags(primaryEntries), [primaryEntries]);

  const caregiverDependents = useMemo(
    () => patients.filter((p) => p.caregiverManaged),
    [patients]
  );

  const recordAudit = useCallback(
    (
      action: string,
      target: string,
      detail: string,
      overrideActor?: { role: AuthRole; name: string }
    ) => {
      const actorRole = overrideActor?.role ?? session?.role ?? "patient";
      const actorName = overrideActor?.name ?? session?.name ?? primaryPatient.fullName;
      const newLog: AuditLogEntry = {
        id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        actorRole,
        actorName,
        action,
        target,
        detail,
        createdAt: new Date().toISOString(),
      };
      setAuditLogs((prev) => [newLog, ...prev]);
      fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ log: newLog }),
      }).catch(() => {});
    },
    [session, primaryPatient.fullName]
  );

  const handleLogin = (nextSession: AuthSession) => {
    setSession(nextSession);
    setRole(nextSession.role);
    setMobileMenuOpen(false);
    try {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
    } catch {
      // ignore
    }
    recordAudit(
      "USER_LOGIN",
      `Role: ${nextSession.role}`,
      `เข้าสู่ระบบด้วยบัญชี ${nextSession.identifier}`,
      { role: nextSession.role, name: nextSession.name }
    );
  };

  const handleLogout = () => {
    if (session) {
      recordAudit("USER_LOGOUT", `Role: ${session.role}`, `ออกจากระบบ`);
    }
    setSession(null);
    setMobileMenuOpen(false);
    try {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleAddPatientEntry = (patientId: string, entry: DiaryEntry) => {
    setEntriesByPatient((prev) => ({
      ...prev,
      [patientId]: [entry, ...(prev[patientId] ?? [])],
    }));
    fetch("/api/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entry, patientId }),
    }).catch(() => {});
    const targetPatient = patients.find((p) => p.id === patientId);
    recordAudit(
      entry.recordedBy === "caregiver" ? "CAREGIVER_LOG_CREATE" : "DIARY_ENTRY_CREATE",
      targetPatient ? `${targetPatient.fullName}` : patientId,
      entry.title
    );
  };

  const handleToggleVisibility = (id: string) => {
    let nextVisible = true;
    let title = id;
    setEntriesByPatient((prev) => ({
      ...prev,
      [primaryPatient.id]: (prev[primaryPatient.id] ?? []).map((e) => {
        if (e.id === id) {
          nextVisible = !e.visibleToDoctor;
          title = e.title;
          return { ...e, visibleToDoctor: nextVisible };
        }
        return e;
      }),
    }));
    fetch("/api/entries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, visibleToDoctor: nextVisible }),
    }).catch(() => {});
    recordAudit(
      "PDPA_VISIBILITY_UPDATE",
      title,
      nextVisible ? "เปิดสิทธิ์ให้แพทย์เห็น" : "ซ่อนจากแพทย์"
    );
  };

  const handleAddLabReport = (report: LabReport) => {
    setLabsByPatient((prev) => ({
      ...prev,
      [primaryPatient.id]: [report, ...(prev[primaryPatient.id] ?? [])],
    }));
    fetch("/api/labs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ report, patientId: primaryPatient.id }),
    }).catch(() => {});
    recordAudit("LAB_REPORT_SCAN", report.title, `บันทึกใบผลตรวจจาก ${report.hospital}`);
  };

  if (!authHydrated) {
    return <div className="min-h-screen bg-[var(--bg-page)]" />;
  }

  if (!session) {
    return <LoginView onLogin={handleLogin} />;
  }

  const allowedNavItems = ALL_NAV_ITEMS.filter((item) =>
    item.allowedFor.includes(session.role)
  );

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/15 bg-[var(--bg-sidebar)] px-4 text-white lg:hidden">
        <div className="flex items-center gap-2.5">
          <span className="flex items-center justify-center rounded-lg bg-[#f5f3ee] p-0.5">
            <BrandLogo size={26} />
          </span>
          <span className="text-base font-medium text-white">MedLine</span>
        </div>
        <div className="flex items-center gap-2">
          <TextSizeControl compact />
          <button
            type="button"
            aria-label="เปิดเมนู"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white hover:bg-white/20"
          >
            {mobileMenuOpen ? <X size={18} strokeWidth={1.75} /> : <Menu size={18} strokeWidth={1.75} />}
          </button>
        </div>
      </header>

      {/* Deep Clinical Teal Sidebar */}
      <aside
        className={`no-print ${
          mobileMenuOpen ? "flex" : "hidden"
        } fixed inset-x-0 top-14 bottom-0 z-20 flex-col justify-between border-r border-white/10 bg-[var(--bg-sidebar)] p-4 text-white shadow-[4px_0_16px_rgba(15,61,58,0.12)] lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0`}
      >
        <div>
          <div className="hidden items-center gap-2.5 px-2 py-1 lg:flex">
            <span className="flex items-center justify-center rounded-lg bg-[#f5f3ee] p-0.5">
              <BrandLogo size={28} />
            </span>
            <span className="text-base font-semibold tracking-tight text-white">MedLine</span>
          </div>

          <div className="mt-3 rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 lg:mt-5">
            <p className="truncate text-sm font-medium text-white">
              {session.name}
            </p>
            <p className="truncate text-xs text-[#b9deda]">
              {session.departmentOrRelation}
            </p>
          </div>

          <nav aria-label="เมนูหลัก" className="mt-5">
            <ul className="space-y-1.5">
              {allowedNavItems.map((item) => {
                const Icon = item.icon;
                const active = role === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setRole(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex h-10 w-full items-center gap-2.5 rounded-lg px-3 text-sm transition-colors duration-150 ${
                        active
                          ? "bg-white font-semibold text-[#0f3d3a] shadow-sm"
                          : "text-[#d8efec] hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Icon
                        size={17}
                        strokeWidth={1.75}
                        className={active ? "text-[#0b5e58]" : "text-[#9fd3cd]"}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* Clean Footer */}
        <div className="space-y-2 border-t border-white/15 pt-4 pb-10">
          <div className="flex items-center justify-between px-1 pb-1">
            <span className="text-xs text-[#d8efec]">ขนาดอักษร</span>
            <TextSizeControl compact />
          </div>

          <Link
            href="/"
            className="flex h-9 w-full items-center gap-2 rounded-lg px-2.5 text-xs text-[#d8efec] transition-colors duration-150 hover:bg-white/10 hover:text-white"
          >
            <Home size={15} strokeWidth={1.75} className="text-[#9fd3cd]" />
            <span>หน้าแรกและคลังสื่อ</span>
          </Link>

          <button
            type="button"
            onClick={() => pdpaDialogRef.current?.showModal()}
            className="flex h-9 w-full items-center gap-2 rounded-lg px-2.5 text-xs text-[#d8efec] transition-colors duration-150 hover:bg-white/10 hover:text-white"
          >
            <ShieldCheck size={15} strokeWidth={1.75} className="text-[#7ee2d4]" />
            <span>ตั้งค่า PDPA</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="flex h-9 w-full items-center gap-2 rounded-lg px-2.5 text-xs text-[#d8efec] transition-colors duration-150 hover:bg-white/10 hover:text-white"
          >
            <LogOut size={15} strokeWidth={1.75} className="text-[#9fd3cd]" />
            <span>ออกจากระบบ</span>
          </button>

          <div className="flex items-center gap-1.5 px-2.5 pt-1 font-mono text-[11px] text-[#b9deda]">
            <Database
              size={12}
              strokeWidth={1.75}
              className={
                dataSource === "supabase" ? "text-[#6ee7b7]" : "text-[#b9deda]"
              }
            />
            <span>{dataSource === "supabase" ? "Supabase" : "Local Mock"}</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-[1200px]">
          {role === "admin" && (
            <AdminView
              patients={patients}
              entriesByPatient={entriesByPatient}
              labsByPatient={labsByPatient}
              auditLogs={auditLogs}
              dataSource={dataSource}
              onRefreshAudit={fetchAuditLogs}
            />
          )}

          {role === "patient" && (
            <PatientView
              activeTab={patientTab}
              onChangeTab={setPatientTab}
              patient={primaryPatient}
              entries={primaryEntries}
              labReports={primaryLabs}
              redFlags={primaryRedFlags}
              reminderEnabled={reminderEnabled}
              onToggleReminder={() => setReminderEnabled((v) => !v)}
              onAddEntry={(entry) => handleAddPatientEntry(primaryPatient.id, entry)}
              onToggleVisibility={handleToggleVisibility}
              onAddLabReport={handleAddLabReport}
              onOpenDoctorA4={() =>
                setRole(session.role === "patient" ? "nfc" : "doctor")
              }
              onOpenNfc={() => setRole("nfc")}
            />
          )}

          {role === "doctor" && (
            <DoctorView
              patients={patients}
              entriesByPatient={entriesByPatient}
              labsByPatient={labsByPatient}
              selectedPatientId={selectedDoctorPatientId}
              onSelectPatient={(pid) => {
                setSelectedDoctorPatientId(pid);
                const p = patients.find((x) => x.id === pid);
                if (p) {
                  recordAudit("DOCTOR_PATIENT_SELECT", p.fullName, `เปิดดูประวัติ ${p.hn}`);
                }
              }}
            />
          )}

          {role === "caregiver" && (
            <CaregiverView
              dependents={caregiverDependents.length > 0 ? caregiverDependents : patients.slice(1, 4)}
              entriesByPatient={entriesByPatient}
              selectedDependentId={selectedDependentId}
              onSelectDependent={setSelectedDependentId}
              onAddDependentEntry={handleAddPatientEntry}
            />
          )}

          {role === "nfc" && (
            <NfcSecurityView
              patient={primaryPatient}
              entries={primaryEntries}
              redFlags={primaryRedFlags}
              onOpenPdpaModal={() => pdpaDialogRef.current?.showModal()}
              onOpenDoctorA4={() => {
                recordAudit("NFC_UNLOCK_A4", primaryPatient.hn, "ปลดล็อก NFC สำเร็จ");
                setRole("doctor");
              }}
            />
          )}
        </div>
      </main>

      {/* Native <dialog> PDPA Consent Modal */}
      <dialog ref={pdpaDialogRef} aria-labelledby="pdpa-dialog-title">
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <h1 id="pdpa-dialog-title" className="text-base font-medium text-[var(--text-primary)]">
              ข้อตกลงคุ้มครองข้อมูลส่วนบุคคล (PDPA)
            </h1>
            <button
              type="button"
              onClick={() => pdpaDialogRef.current?.close()}
              aria-label="ปิด"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-raised)]"
            >
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>

          <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
            ผู้ป่วยเป็นเจ้าของข้อมูลและควบคุมการเปิดเผยรายรายการด้วยตนเอง การเข้าถึงผ่าน NFC ต้องยืนยันรหัส PIN / Pattern หรือลายนิ้วมือฉุกเฉินทุกครั้ง
          </p>

          <div className="mt-5 flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
            <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--text-primary)]">
              <input
                type="checkbox"
                checked={primaryPatient.pdpaConsentAccepted}
                onChange={(e) => {
                  const accepted = e.target.checked;
                  setPatients((prev) =>
                    prev.map((p) =>
                      p.id === primaryPatient.id ? { ...p, pdpaConsentAccepted: accepted } : p
                    )
                  );
                  fetch("/api/phr", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      patientId: primaryPatient.id,
                      pdpaConsentAccepted: accepted,
                    }),
                  }).catch(() => {});
                  recordAudit(
                    "PDPA_CONSENT_CHANGE",
                    primaryPatient.hn,
                    accepted ? "ยืนยัน PDPA Consent" : "เพิกถอน PDPA Consent"
                  );
                }}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>ยินยอมให้จัดเก็บและสรุปข้อมูลด้วย AI</span>
            </label>

            <button
              type="button"
              onClick={() => pdpaDialogRef.current?.close()}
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
