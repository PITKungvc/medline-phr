"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, Check, Plus } from "lucide-react";
import type { DiaryCategory, DiaryEntry, PatientProfile } from "@/lib/types";
import {
  CATEGORY_LABELS,
  detectRedFlags,
  generateClinicalSummary,
} from "@/lib/mock-data";

interface CaregiverViewProps {
  dependents: PatientProfile[];
  entriesByPatient: Record<string, DiaryEntry[]>;
  selectedDependentId: string;
  onSelectDependent: (patientId: string) => void;
  onAddDependentEntry: (patientId: string, entry: DiaryEntry) => void;
}

export function CaregiverView({
  dependents,
  entriesByPatient,
  selectedDependentId,
  onSelectDependent,
  onAddDependentEntry,
}: CaregiverViewProps) {
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [category, setCategory] = useState<DiaryCategory>("symptom");
  const [saved, setSaved] = useState(false);

  const selected =
    dependents.find((d) => d.id === selectedDependentId) ?? dependents[0];
  const entries = entriesByPatient[selected.id] ?? [];
  const redFlags = useMemo(() => detectRedFlags(entries), [entries]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const raw = note.trim() || title.trim();

    onAddDependentEntry(selected.id, {
      id: `dep-${Date.now()}`,
      date: "2026-12-26",
      time: `${hh}:${mm}`,
      category,
      title: title.trim(),
      rawNote: raw,
      clinicalSummary: generateClinicalSummary(category, title.trim(), raw, 2),
      severity: 2,
      tags: ["บันทึกโดยผู้ดูแล"],
      visibleToDoctor: true,
      recordedBy: "caregiver",
    });

    setTitle("");
    setNote("");
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium tracking-tight text-[var(--text-primary)]">
          ผู้ป่วยในความดูแล ({dependents.length} คน)
        </h1>
        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
          เลือกผู้ป่วยที่ต้องการติดตามอาการหรือบันทึกข้อมูลแทน
        </p>
      </div>

      {/* Multi-Dependent Switcher Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {dependents.map((dep) => {
          const depEntries = entriesByPatient[dep.id] ?? [];
          const hasRf = detectRedFlags(depEntries).length > 0;
          const active = dep.id === selected.id;
          return (
            <button
              key={dep.id}
              type="button"
              onClick={() => onSelectDependent(dep.id)}
              className={`rounded-2xl border p-4 text-left transition-colors duration-150 ${
                active
                  ? "border-[var(--accent)] bg-[var(--bg-card)] ring-1 ring-[var(--accent-border)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-card)]/70 hover:bg-[var(--bg-card)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
                  {hasRf && (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--critical)]" />
                  )}
                  {dep.fullName}
                </span>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  {dep.caregiverRelation ?? `${dep.age} ปี`}
                </span>
              </div>
              <p className="mt-1 truncate text-xs text-[var(--text-secondary)]">
                {dep.chronicConditions.join(" · ")}
              </p>
              <p className="mt-2 font-mono text-[11px] text-[var(--accent)]">
                {dep.latestVitalNote ?? `HN ${dep.hn}`}
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Dependent Red Flag Alert */}
      {redFlags.length > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-[rgba(220,38,38,0.22)] bg-[var(--critical-soft)] px-4 py-3.5 text-xs">
          <AlertTriangle size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-[var(--critical)]" />
          <div>
            <p className="font-medium text-[var(--critical)]">
              เตือนอาการเสี่ยง ({selected.fullName}): {redFlags[0].title}
            </p>
            <p className="mt-0.5 text-[var(--text-primary)]">{redFlags[0].recommendation}</p>
          </div>
        </div>
      )}

      {/* Clean 2-Column Workspace for Selected Dependent */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            บันทึกแทนคุณ{selected.fullName.split(" ")[0]}
          </h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            แพ้ยา: <span className="text-[var(--critical)]">{selected.allergies.join(", ")}</span>
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {(["symptom", "medication", "lifestyle"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`h-8 rounded-lg border px-3 text-xs transition-colors duration-150 ${
                    category === cat
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--accent)]"
                      : "border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]"
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="dep-title" className="block text-xs text-[var(--text-secondary)]">
                อาการหรือการทานยา
              </label>
              <input
                id="dep-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="เช่น ความดันเช้า 134/82 ทานยาครบ"
                className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <div>
              <label htmlFor="dep-note" className="block text-xs text-[var(--text-secondary)]">
                รายละเอียดเพิ่มเติม
              </label>
              <textarea
                id="dep-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="อาการประกอบ หรืออาหารที่ทาน"
                className="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <button
              type="submit"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[var(--text-primary)] px-4 text-sm font-medium text-white hover:bg-[#2d3234]"
            >
              {saved ? (
                <>
                  <Check size={16} strokeWidth={1.5} />
                  <span>บันทึกแล้ว</span>
                </>
              ) : (
                <>
                  <Plus size={16} strokeWidth={1.5} />
                  <span>บันทึกลงประวัติ</span>
                </>
              )}
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)]">
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-6 py-4">
            <h2 className="text-base font-medium text-[var(--text-primary)]">
              ประวัติอาการของ{selected.fullName}
            </h2>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              {selected.primaryHospital}
            </span>
          </div>

          <ul className="divide-y divide-[var(--border-hairline)]">
            {entries.map((entry) => (
              <li key={entry.id} className="px-6 py-4 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    {entry.title}
                  </p>
                  <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                    {entry.date} · {entry.time}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{entry.rawNote}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
