"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Database,
  EyeOff,
  FileText,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import type {
  AuditLogEntry,
  AuthRole,
  DiaryEntry,
  LabReport,
  PatientProfile,
  RedFlagAlert,
} from "@/lib/types";
import { DEMO_ACCOUNTS } from "@/lib/mock-data";

interface AdminViewProps {
  patient: PatientProfile;
  entries: DiaryEntry[];
  dependentEntries: DiaryEntry[];
  labReports: LabReport[];
  redFlags: RedFlagAlert[];
  auditLogs: AuditLogEntry[];
  dataSource: "loading" | "supabase" | "mock";
  onRefreshAudit: () => void;
}

const ROLE_BADGE_LABEL: Record<AuthRole, string> = {
  patient: "ผู้ป่วย",
  doctor: "แพทย์",
  caregiver: "ผู้ดูแล",
  admin: "แอดมิน",
};

export function AdminView({
  patient,
  entries,
  dependentEntries,
  labReports,
  redFlags,
  auditLogs,
  dataSource,
  onRefreshAudit,
}: AdminViewProps) {
  const [roleFilter, setRoleFilter] = useState<AuthRole | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const hiddenEntriesCount = entries.filter((e) => !e.visibleToDoctor).length;
  const totalDiaryCount = entries.length + dependentEntries.length;

  const filteredLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      if (roleFilter !== "all" && log.actorRole !== roleFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        log.actorName.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.target.toLowerCase().includes(q) ||
        log.detail.toLowerCase().includes(q)
      );
    });
  }, [auditLogs, roleFilter, searchQuery]);

  const formatTimestamp = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleString("th-TH", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs text-[var(--text-muted)]">
            System Administration · Audit Trail & PDPA Oversight
          </p>
          <h1 className="mt-1 text-2xl font-medium tracking-tight text-[var(--text-primary)]">
            ศูนย์ตรวจสอบระบบและบันทึกการเข้าถึงข้อมูล (Admin)
          </h1>
        </div>

        <button
          type="button"
          onClick={onRefreshAudit}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] px-3.5 text-sm text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-raised)]"
        >
          <RefreshCw size={15} strokeWidth={1.5} />
          <span>รีเฟรช Audit Logs</span>
        </button>
      </div>

      {/* 4 Compact System KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>บันทึกสุขภาพทั้งหมด</span>
            <FileText size={16} strokeWidth={1.5} />
          </div>
          <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[var(--text-primary)]">
            {totalDiaryCount}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            ผู้ป่วย {entries.length} · ผู้ดูแล {dependentEntries.length} · แล็บ {labReports.length}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>สิทธิ์ซ่อนข้อมูล (PDPA)</span>
            <EyeOff size={16} strokeWidth={1.5} />
          </div>
          <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[var(--text-primary)]">
            {hiddenEntriesCount}
          </p>
          <p className="mt-1 text-xs text-[var(--positive)]">
            Consent: {patient.pdpaConsentAccepted ? "ยืนยันแล้ว" : "ยังไม่ยืนยัน"}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Red Flag ที่ตรวจพบ</span>
            <AlertTriangle size={16} strokeWidth={1.5} />
          </div>
          <p
            className={`mt-2 font-mono text-2xl font-medium tabular-nums ${
              redFlags.length > 0 ? "text-[var(--critical)]" : "text-[var(--text-primary)]"
            }`}
          >
            {redFlags.length}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            AI คัดกรองแบบ Real-time
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>ฐานข้อมูล Supabase</span>
            <Database size={16} strokeWidth={1.5} />
          </div>
          <p className="mt-2 font-mono text-lg font-medium text-[var(--text-primary)]">
            {dataSource === "supabase" ? "Connected" : "Local Mock"}
          </p>
          <p className="mt-1 font-mono text-xs text-[var(--text-muted)] tabular-nums">
            Audit Events: {auditLogs.length}
          </p>
        </div>
      </div>

      {/* Main Content Grid: Audit Log Table (8 cols) + Account & PDPA Roster (4 cols) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
          <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-medium text-[var(--text-primary)]">
                บันทึกการตรวจสอบการเข้าถึงข้อมูล (Audit Logs)
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                บันทึกทุกการล็อกอิน การเพิ่มข้อมูล การเปลี่ยนสิทธิ์ PDPA และการเปิดดูเวชระเบียนลง Supabase
              </p>
            </div>

            <div className="relative w-full sm:w-56">
              <Search
                size={15}
                strokeWidth={1.5}
                className="pointer-events-none absolute left-3 top-2.5 text-[var(--text-muted)]"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหา Audit Log"
                className="h-9 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-page)] pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>
          </div>

          {/* Role Filter Pills */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {(["all", "patient", "doctor", "caregiver", "admin"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`h-7 rounded-md border px-2.5 text-xs transition-colors duration-150 ${
                  roleFilter === r
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--accent)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]"
                }`}
              >
                {r === "all" ? "ทุกบทบาท" : ROLE_BADGE_LABEL[r]}
              </button>
            ))}
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                  <th className="py-2 pr-3 font-medium">เวลา</th>
                  <th className="py-2 pr-3 font-medium">ผู้ใช้งาน</th>
                  <th className="py-2 pr-3 font-medium">เหตุการณ์</th>
                  <th className="py-2 font-medium">รายละเอียด</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="align-top">
                    <td className="whitespace-nowrap py-3 pr-3 font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                      {formatTimestamp(log.createdAt)}
                    </td>
                    <td className="whitespace-nowrap py-3 pr-3">
                      <p className="font-medium text-[var(--text-primary)]">{log.actorName}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {ROLE_BADGE_LABEL[log.actorRole]}
                      </p>
                    </td>
                    <td className="whitespace-nowrap py-3 pr-3">
                      <span className="rounded bg-[var(--bg-raised)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-primary)]">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 text-[var(--text-secondary)] leading-relaxed">
                      <span className="font-medium text-[var(--text-primary)]">{log.target}: </span>
                      {log.detail}
                    </td>
                  </tr>
                ))}
                {filteredLogs.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-[var(--text-muted)]">
                      ไม่พบบันทึกที่ตรงกับเงื่อนไขการค้นหา
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right: Active Accounts & Compliance */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5">
            <div className="flex items-center gap-2">
              <Users size={16} strokeWidth={1.5} className="text-[var(--accent)]" />
              <h2 className="text-sm font-medium text-[var(--text-primary)]">
                บัญชีผู้ใช้งานในระบบ (4 บทบาท)
              </h2>
            </div>
            <ul className="mt-4 space-y-3">
              {DEMO_ACCOUNTS.map((acc) => (
                <li
                  key={acc.role}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]/60 p-3"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--text-primary)]">
                      {acc.name}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--accent)]">
                      {ROLE_BADGE_LABEL[acc.role]}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    {acc.departmentOrRelation}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                    {acc.identifier}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 text-xs">
            <div className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
              <ShieldCheck size={16} strokeWidth={1.5} className="text-[var(--accent)]" />
              <span>สถานะความปลอดภัย PDPA</span>
            </div>
            <dl className="mt-3 space-y-2 text-[var(--text-secondary)]">
              <div className="flex justify-between gap-2">
                <dt>การยืนยัน Consent</dt>
                <dd className="font-mono text-[var(--positive)]">
                  {patient.pdpaConsentAccepted ? "Active" : "Revoked"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>NFC Lock Policy</dt>
                <dd className="font-mono text-[var(--text-primary)]">PIN / Pattern / Bio</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>Database Region</dt>
                <dd className="font-mono text-[var(--text-primary)]">sin1 (Singapore)</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
