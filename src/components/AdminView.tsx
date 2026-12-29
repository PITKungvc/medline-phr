"use client";

import React, { useMemo, useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import type {
  AuditLogEntry,
  AuthRole,
  DiaryEntry,
  LabReport,
  PatientProfile,
} from "@/lib/types";
import { detectRedFlags } from "@/lib/mock-data";

interface AdminViewProps {
  patients: PatientProfile[];
  entriesByPatient: Record<string, DiaryEntry[]>;
  labsByPatient: Record<string, LabReport[]>;
  auditLogs: AuditLogEntry[];
  dataSource: "loading" | "supabase" | "mock";
  onRefreshAudit: () => void;
}

const ROLE_LABEL: Record<AuthRole, string> = {
  patient: "ผู้ป่วย",
  doctor: "แพทย์",
  caregiver: "ผู้ดูแล",
  admin: "แอดมิน",
};

export function AdminView({
  patients,
  entriesByPatient,
  labsByPatient,
  auditLogs,
  dataSource,
  onRefreshAudit,
}: AdminViewProps) {
  const [roleFilter, setRoleFilter] = useState<AuthRole | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const allEntries = Object.values(entriesByPatient).flat();
  const totalLabs = Object.values(labsByPatient).flat().length;
  const hiddenCount = allEntries.filter((e) => !e.visibleToDoctor).length;
  const totalRedFlagPatients = patients.filter(
    (p) => detectRedFlags(entriesByPatient[p.id] ?? []).length > 0
  ).length;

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

  const formatTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleString("th-TH", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-medium tracking-tight text-[var(--text-primary)]">
            ศูนย์ตรวจสอบระบบ (Admin)
          </h1>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            ภาพรวมผู้ป่วย สถานะ PDPA และ Audit Logs จาก Supabase
          </p>
        </div>

        <button
          type="button"
          onClick={onRefreshAudit}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-raised)]"
        >
          <RefreshCw size={14} strokeWidth={1.5} />
          <span>รีเฟรช</span>
        </button>
      </div>

      {/* 4 Clean KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 shadow-[var(--card-shadow)]">
          <p className="text-xs text-[var(--text-muted)]">ผู้ป่วยทั้งหมด</p>
          <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums">
            {patients.length}
          </p>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            บันทึก {allEntries.length} · แล็บ {totalLabs}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 shadow-[var(--card-shadow)]">
          <p className="text-xs text-[var(--text-muted)]">ผู้ป่วยมีอาการเสี่ยง</p>
          <p
            className={`mt-1.5 font-mono text-2xl font-medium tabular-nums ${
              totalRedFlagPatients > 0 ? "text-[var(--critical)]" : ""
            }`}
          >
            {totalRedFlagPatients}
          </p>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">คัดกรองจากบันทึกอาการ</p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 shadow-[var(--card-shadow)]">
          <p className="text-xs text-[var(--text-muted)]">ซ่อนตามสิทธิ์ PDPA</p>
          <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums">
            {hiddenCount}
          </p>
          <p className="mt-0.5 text-xs text-[var(--positive)]">Consent ครบทุกราย</p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 shadow-[var(--card-shadow)]">
          <p className="text-xs text-[var(--text-muted)]">ฐานข้อมูล</p>
          <p className="mt-1.5 font-mono text-lg font-medium">
            {dataSource === "supabase" ? "Supabase" : "Local Mock"}
          </p>
          <p className="mt-0.5 font-mono text-xs text-[var(--text-muted)] tabular-nums">
            Logs: {auditLogs.length}
          </p>
        </div>
      </div>

      {/* Audit Logs Table */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] shadow-[var(--card-shadow)]">
        <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-card-header)] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {(["all", "patient", "doctor", "caregiver", "admin"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`h-7 rounded-md px-2.5 text-xs transition-colors duration-150 ${
                  roleFilter === r
                    ? "bg-[var(--text-primary)] text-white"
                    : "bg-[var(--bg-raised)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {r === "all" ? "ทั้งหมด" : ROLE_LABEL[r]}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-56">
            <Search
              size={14}
              strokeWidth={1.5}
              className="pointer-events-none absolute left-3 top-2.5 text-[var(--text-muted)]"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหา Audit Log"
              className="h-9 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] pl-8 pr-3 text-xs text-[var(--text-primary)] focus:bg-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto px-6">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="py-3 pr-4 font-medium">เวลา</th>
                <th className="py-3 pr-4 font-medium">ผู้ใช้งาน</th>
                <th className="py-3 pr-4 font-medium">เหตุการณ์</th>
                <th className="py-3 font-medium">รายละเอียด</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="align-top">
                  <td className="whitespace-nowrap py-3 pr-4 font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                    {formatTime(log.createdAt)}
                  </td>
                  <td className="whitespace-nowrap py-3 pr-4">
                    <span className="font-medium text-[var(--text-primary)]">
                      {log.actorName}
                    </span>{" "}
                    <span className="text-[var(--text-muted)]">
                      ({ROLE_LABEL[log.actorRole]})
                    </span>
                  </td>
                  <td className="whitespace-nowrap py-3 pr-4 font-mono text-[11px] text-[var(--accent)]">
                    {log.action}
                  </td>
                  <td className="py-3 text-[var(--text-secondary)]">
                    {log.target} — {log.detail}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
