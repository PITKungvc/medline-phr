"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, Check, Pill, Plus } from "lucide-react";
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

const MED_SLOTS = [
  { id: "morning", label: "มื้อเช้า", time: "08:00" },
  { id: "noon", label: "มื้อกลางวัน", time: "12:00" },
  { id: "evening", label: "มื้อเย็น", time: "18:00" },
  { id: "bedtime", label: "ก่อนนอน", time: "21:00" },
] as const;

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

  // Per-dependent daily medication checklist
  const [medChecks, setMedChecks] = useState<Record<string, Record<string, boolean>>>({
    "PAT-0219": { morning: true, noon: true, evening: false, bedtime: false },
    "PAT-0304": { morning: true, noon: false, evening: false, bedtime: false },
    "PAT-0745": { morning: true, noon: true, evening: true, bedtime: false },
  });

  const selected =
    dependents.find((d) => d.id === selectedDependentId) ?? dependents[0];
  const entries = entriesByPatient[selected.id] ?? [];
  const redFlags = useMemo(() => detectRedFlags(entries), [entries]);
  const currentMedState = medChecks[selected.id] ?? {};
  const completedMedsCount = MED_SLOTS.filter((s) => currentMedState[s.id]).length;

  const toggleMedSlot = (slotId: string, slotLabel: string) => {
    const nextVal = !currentMedState[slotId];
    setMedChecks((prev) => ({
      ...prev,
      [selected.id]: {
        ...(prev[selected.id] ?? {}),
        [slotId]: nextVal,
      },
    }));

    if (nextVal) {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      onAddDependentEntry(selected.id, {
        id: `medchk-${Date.now()}`,
        date: "2026-12-26",
        time: `${hh}:${mm}`,
        category: "medication",
        title: `ทานยา${slotLabel}เรียบร้อย`,
        rawNote: `ผู้ดูแลติ๊กยืนยันการทานยา${slotLabel}ของ${selected.fullName}`,
        clinicalSummary: `Medication adherence verified for ${slotLabel} dose by caregiver.`,
        severity: 1,
        tags: ["ทานยาครบ"],
        visibleToDoctor: true,
        recordedBy: "caregiver",
      });
    }
  };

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
        <p className="mt-0.5 text-sm text-[var(--text-muted)]">
          เลือกผู้ป่วยที่ต้องการติดตามอาการ ติ๊กการทานยา หรือบันทึกข้อมูลแทน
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
              className={`rounded-2xl border p-4 text-left transition-[transform,border-color,background-color] duration-150 active:scale-[0.98] ${
                active
                  ? "border-[var(--accent)] bg-[var(--bg-card)] ring-1 ring-[var(--accent-border)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-card)]/70 hover:bg-[var(--bg-card)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-base font-medium text-[var(--text-primary)]">
                  {hasRf && (
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--critical)]" />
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
              <p className="mt-2 font-mono text-xs text-[var(--accent)] tabular-nums">
                {dep.latestVitalNote ?? `HN ${dep.hn}`}
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Dependent Red Flag Alert */}
      {redFlags.length > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-[rgba(220,38,38,0.22)] bg-[var(--critical-soft)] px-4 py-3.5 text-sm">
          <AlertTriangle
            size={18}
            strokeWidth={1.5}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-[var(--critical)]"
          />
          <div>
            <p className="font-medium text-[var(--critical)]">
              เตือนสัญญาณอันตราย ({selected.fullName}): {redFlags[0].title}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-primary)]">
              {redFlags[0].recommendation}
            </p>
          </div>
        </div>
      )}

      {/* 1-Tap Daily Medication Checklist */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 shadow-[var(--card-shadow)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Pill size={16} strokeWidth={1.5} aria-hidden="true" className="text-[var(--accent)]" />
            <h2 className="text-base font-medium text-[var(--text-primary)]">
              เช็กลิสต์การทานยาวันนี้ ({selected.fullName.split(" ")[0]})
            </h2>
          </div>
          <span className="shrink-0 whitespace-nowrap font-mono text-xs text-[var(--accent)] tabular-nums">
            ครบ {completedMedsCount} / {MED_SLOTS.length} มื้อ
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {MED_SLOTS.map((slot) => {
            const done = Boolean(currentMedState[slot.id]);
            return (
              <button
                key={slot.id}
                type="button"
                aria-pressed={done}
                onClick={() => toggleMedSlot(slot.id, slot.label)}
                className={`flex h-14 items-center justify-between rounded-xl border px-3.5 text-left transition-[transform,background-color,border-color] duration-150 active:scale-[0.97] ${
                  done
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-primary)] hover:bg-[var(--bg-raised)]"
                }`}
              >
                <div>
                  <p className="text-sm font-medium">{slot.label}</p>
                  <p className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                    {slot.time} น.
                  </p>
                </div>
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full border ${
                    done
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                      : "border-[var(--border-strong)] bg-white"
                  }`}
                >
                  {done && <Check size={14} strokeWidth={2} aria-hidden="true" />}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Clean 2-Column Workspace for Selected Dependent */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6 shadow-[var(--card-shadow)]">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            บันทึกอาการแทนคุณ{selected.fullName.split(" ")[0]}
          </h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            แพ้ยา: <span className="font-medium text-[var(--critical)]">{selected.allergies.join(", ")}</span>
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {(["symptom", "medication", "lifestyle"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`h-9 rounded-lg border px-3 text-xs transition-colors duration-150 ${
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
              <label htmlFor="dep-title" className="block text-sm text-[var(--text-secondary)]">
                อาการหรือค่าความดัน / น้ำตาล
              </label>
              <input
                id="dep-title"
                name="dep-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="เช่น ความดันเช้า 134/82 ทานยาครบ…"
                className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] px-3.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="dep-note" className="block text-sm text-[var(--text-secondary)]">
                รายละเอียดเพิ่มเติม
              </label>
              <textarea
                id="dep-note"
                name="dep-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="อาการประกอบ หรืออาหารที่ทาน…"
                className="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-input)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--text-primary)] px-4 text-base font-medium text-white transition-[transform,background-color] duration-150 hover:bg-[#2d3234] active:scale-[0.98]"
            >
              {saved ? (
                <>
                  <Check size={16} strokeWidth={1.5} aria-hidden="true" />
                  <span>บันทึกแล้ว</span>
                </>
              ) : (
                <>
                  <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
                  <span>บันทึกลงประวัติ</span>
                </>
              )}
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] shadow-[var(--card-shadow)]">
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-card-header)] px-6 py-4">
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
                <p className="text-sm text-[var(--text-secondary)]">{entry.rawNote}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
