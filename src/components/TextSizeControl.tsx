"use client";

import React, { useEffect, useState } from "react";
import { ALargeSmall } from "lucide-react";

export type TextScale = "normal" | "large" | "xlarge";

const STORAGE_KEY = "medline_text_scale_v1";

const SCALES: { id: TextScale; sizeClass: string; aria: string }[] = [
  { id: "normal", sizeClass: "text-[11px]", aria: "ขนาดตัวอักษรปกติ" },
  { id: "large", sizeClass: "text-[14px]", aria: "ขนาดตัวอักษรใหญ่" },
  { id: "xlarge", sizeClass: "text-[17px]", aria: "ขนาดตัวอักษรใหญ่มาก" },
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
      className="inline-flex shrink-0 items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] p-0.5"
    >
      <ALargeSmall
        size={15}
        strokeWidth={1.75}
        aria-hidden="true"
        className={`mx-1.5 shrink-0 text-[var(--text-secondary)] ${
          compact ? "hidden sm:block" : "block"
        }`}
      />
      {SCALES.map((s) => {
        const active = scale === s.id;
        return (
          <button
            key={s.id}
            type="button"
            aria-label={s.aria}
            aria-pressed={active}
            onClick={() => handleSelect(s.id)}
            className={`inline-flex items-center justify-center rounded-md font-medium leading-none transition-[transform,background-color,color] duration-150 active:scale-[0.95] ${
              compact ? "h-[30px] w-[26px]" : "h-9 w-8"
            } ${s.sizeClass} ${
              active
                ? "bg-[var(--accent)] text-white"
                : "text-[var(--text-primary)] hover:bg-[var(--bg-raised)]"
            }`}
          >
            ก
          </button>
        );
      })}
    </div>
  );
}
