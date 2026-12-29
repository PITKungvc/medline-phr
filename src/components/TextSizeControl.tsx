"use client";

import React, { useEffect, useState } from "react";

export type TextScale = "normal" | "large" | "xlarge";

const STORAGE_KEY = "medline_text_scale_v1";

const SCALES: { id: TextScale; label: string; aria: string }[] = [
  { id: "normal", label: "ก", aria: "ขนาดตัวอักษรปกติ" },
  { id: "large", label: "ก+", aria: "ขนาดตัวอักษรใหญ่" },
  { id: "xlarge", label: "ก++", aria: "ขนาดตัวอักษรใหญ่มาก" },
];

export function TextSizeControl({ compact = false }: { compact?: boolean }) {
  const [scale, setScale] = useState<TextScale>("normal");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as TextScale | null;
      if (saved === "normal" || saved === "large" || saved === "xlarge") {
        setScale(saved);
        document.documentElement.dataset.textScale = saved;
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSelect = (next: TextScale) => {
    setScale(next);
    document.documentElement.dataset.textScale = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  return (
    <div
      role="group"
      aria-label="ปรับขนาดตัวอักษร"
      className="inline-flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] p-0.5"
    >
      {SCALES.map((s) => {
        const active = scale === s.id;
        return (
          <button
            key={s.id}
            type="button"
            aria-label={s.aria}
            aria-pressed={active}
            onClick={() => handleSelect(s.id)}
            className={`inline-flex items-center justify-center rounded-md font-medium transition-[transform,background-color,color] duration-150 active:scale-[0.96] ${
              compact ? "h-[30px] px-[7px] text-[12px]" : "h-9 px-2.5 text-xs"
            } ${
              active
                ? "bg-[var(--accent)] text-white"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
            }`}
          >
            {s.label}
          </button>
        );
      })}
    </div>
  );
}
