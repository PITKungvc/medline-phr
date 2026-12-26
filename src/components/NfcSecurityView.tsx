"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Check,
  Fingerprint,
  Grid3X3,
  KeyRound,
  Lock,
  Radio,
  RotateCcw,
  ShieldCheck,
  Unlock,
} from "lucide-react";
import type { DiaryEntry, PatientProfile, RedFlagAlert } from "@/lib/types";

interface NfcSecurityViewProps {
  patient: PatientProfile;
  entries: DiaryEntry[];
  redFlags: RedFlagAlert[];
  onOpenPdpaModal: () => void;
  onOpenDoctorA4: () => void;
}

type AuthMode = "pin" | "pattern" | "biometric";
type UnlockState = "locked" | "full" | "emergency";

const CORRECT_PIN = "1234";
const CORRECT_PATTERN = [1, 4, 7, 8, 9]; // L-shape

const DOT_COORDS: Record<number, { x: number; y: number }> = {
  1: { x: 40, y: 40 },
  2: { x: 110, y: 40 },
  3: { x: 180, y: 40 },
  4: { x: 40, y: 110 },
  5: { x: 110, y: 110 },
  6: { x: 180, y: 110 },
  7: { x: 40, y: 180 },
  8: { x: 110, y: 180 },
  9: { x: 180, y: 180 },
};

export function NfcSecurityView({
  patient,
  entries,
  redFlags,
  onOpenPdpaModal,
  onOpenDoctorA4,
}: NfcSecurityViewProps) {
  const [nfcTapped, setNfcTapped] = useState(false);
  const [nfcStatusText, setNfcStatusText] = useState(
    "พร้อมแตะบัตร NFC หรือกดปุ่มจำลองการแตะด้านล่าง"
  );
  const [authMode, setAuthMode] = useState<AuthMode>("pin");
  const [unlockState, setUnlockState] = useState<UnlockState>("locked");

  // PIN state
  const [pinInput, setPinInput] = useState("");
  const [authError, setAuthError] = useState("");

  // Pattern 3x3 state
  const [patternPath, setPatternPath] = useState<number[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);

  // Biometric scanning state
  const [bioScanning, setBioScanning] = useState(false);

  const visibleCount = entries.filter((e) => e.visibleToDoctor).length;

  const handleNfcTap = async () => {
    setUnlockState("locked");
    setAuthError("");
    setPinInput("");
    setPatternPath([]);

    // Check real Web NFC API (Chrome Android) with graceful prototype fallback
    if (typeof window !== "undefined" && "NDEFReader" in window) {
      try {
        setNfcStatusText("กำลังเปิดรับสัญญาณ Web NFC จากอุปกรณ์...");
        const NDEFReaderCtor = (window as unknown as { NDEFReader: new () => { scan: () => Promise<void> } }).NDEFReader;
        const reader = new NDEFReaderCtor();
        await reader.scan();
        setNfcTapped(true);
        setNfcStatusText("เชื่อมต่อ Web NFC สำเร็จ — กรุณายืนยันตัวตนเพื่อเปิดข้อมูล");
        return;
      } catch {
        // Fallback to simulator if permission denied or desktop
      }
    }

    setNfcTapped(true);
    setNfcStatusText("ตรวจพบบัตร NFC (HN " + patient.hn + ") — ล็อกไว้ตามมาตรฐาน PDPA");
  };

  const handlePinDigit = (digit: string) => {
    setAuthError("");
    if (pinInput.length >= 4) return;
    const next = pinInput + digit;
    setPinInput(next);
    if (next.length === 4) {
      if (next === CORRECT_PIN) {
        setUnlockState("full");
      } else {
        setAuthError("รหัส PIN ไม่ถูกต้อง (รหัสทดสอบคือ 1234)");
        setTimeout(() => setPinInput(""), 550);
      }
    }
  };

  const addPatternNode = (node: number) => {
    setAuthError("");
    setPatternPath((prev) => (prev.includes(node) ? prev : [...prev, node]));
  };

  const verifyPattern = (path: number[]) => {
    if (path.length === 0) return;
    const match =
      path.length === CORRECT_PATTERN.length &&
      path.every((v, idx) => v === CORRECT_PATTERN[idx]);
    if (match) {
      setUnlockState("full");
    } else {
      setAuthError("รูปแบบไม่ถูกต้อง (ลองลากเป็นรูปตัว L: 1 → 4 → 7 → 8 → 9)");
      setTimeout(() => setPatternPath([]), 700);
    }
  };

  const handleBiometricEmergency = () => {
    setBioScanning(true);
    setAuthError("");
    setTimeout(() => {
      setBioScanning(false);
      setUnlockState("emergency");
    }, 800);
  };

  const resetLock = () => {
    setUnlockState("locked");
    setPinInput("");
    setPatternPath([]);
    setAuthError("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs text-[var(--text-muted)]">
            Near Field Communication & PDPA Access Control
          </p>
          <h1 className="mt-1 text-2xl font-medium tracking-tight text-[var(--text-primary)]">
            NFC Health Pass และระบบความปลอดภัย
          </h1>
        </div>
        <button
          type="button"
          onClick={onOpenPdpaModal}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] px-3.5 text-sm text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-raised)]"
        >
          <ShieldCheck size={16} strokeWidth={1.5} className="text-[var(--accent)]" />
          <span>จัดการข้อตกลง PDPA</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Physical NFC Card Moment + QR Fallback */}
        <section className="lg:col-span-5 space-y-4">
          {/* Rendered Physical NFC Card */}
          <div className="rounded-2xl border border-[#2c3336] bg-[#1e2426] p-6 text-[#f4f3ef] shadow-[0_8px_24px_rgba(26,29,30,0.12)]">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-xs text-[#9aa4a8]">MedLine PHR Pass</p>
                <p className="mt-1 text-base font-medium text-white">{patient.fullName}</p>
              </div>
              <Radio size={18} strokeWidth={1.5} className="text-[#5eead4]" />
            </div>

            {/* Subtle card chip detail */}
            <div className="mt-6 flex items-center justify-between">
              <div className="h-8 w-11 rounded-md border border-white/20 bg-white/10" />
              <div className="text-right font-mono tabular-nums">
                <p className="text-[11px] text-[#9aa4a8]">Blood Type</p>
                <p className="text-sm font-medium text-white">{patient.bloodType}</p>
              </div>
            </div>

            <div className="mt-6 flex items-end justify-between border-t border-white/10 pt-4 font-mono">
              <div>
                <p className="text-[11px] text-[#9aa4a8]">Hospital Number</p>
                <p className="text-sm tabular-nums text-white">{patient.hn}</p>
              </div>
              <span className="text-[11px] text-[#5eead4]">PDPA Protected</span>
            </div>
          </div>

          {/* Tap Trigger & QR Fallback */}
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 space-y-4">
            <div>
              <h2 className="text-sm font-medium text-[var(--text-primary)]">
                แตะอุปกรณ์เพื่อส่งต่อข้อมูลให้แพทย์
              </h2>
              <p className="mt-1 text-xs text-[var(--text-muted)] leading-relaxed">
                {nfcStatusText}
              </p>
            </div>

            <button
              type="button"
              onClick={handleNfcTap}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)] active:scale-[0.98]"
            >
              <Radio size={16} strokeWidth={1.5} />
              <span>จำลองการแตะ NFC (Simulate Tap)</span>
            </button>

            <div className="flex items-center gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5">
              {/* Crisp inline SVG QR fallback for Desktop / iOS */}
              <svg
                viewBox="0 0 64 64"
                className="h-14 w-14 shrink-0 rounded bg-white p-1 border border-[var(--border-hairline)]"
                aria-label="QR Code สำหรับสแกนแทน NFC"
              >
                <rect x="4" y="4" width="16" height="16" fill="#1a1d1e" />
                <rect x="7" y="7" width="10" height="10" fill="#ffffff" />
                <rect x="10" y="10" width="4" height="4" fill="#1a1d1e" />
                <rect x="44" y="4" width="16" height="16" fill="#1a1d1e" />
                <rect x="47" y="7" width="10" height="10" fill="#ffffff" />
                <rect x="50" y="10" width="4" height="4" fill="#1a1d1e" />
                <rect x="4" y="44" width="16" height="16" fill="#1a1d1e" />
                <rect x="7" y="47" width="10" height="10" fill="#ffffff" />
                <rect x="10" y="50" width="4" height="4" fill="#1a1d1e" />
                <rect x="26" y="8" width="6" height="6" fill="#1a1d1e" />
                <rect x="34" y="14" width="6" height="6" fill="#1a1d1e" />
                <rect x="26" y="26" width="12" height="12" fill="#0f766e" />
                <rect x="44" y="28" width="6" height="6" fill="#1a1d1e" />
                <rect x="52" y="36" width="6" height="6" fill="#1a1d1e" />
                <rect x="28" y="46" width="8" height="8" fill="#1a1d1e" />
                <rect x="44" y="48" width="12" height="12" fill="#1a1d1e" />
              </svg>
              <div className="text-xs">
                <p className="font-medium text-[var(--text-primary)]">
                  QR Code สำรอง (รองรับ iOS และ PC)
                </p>
                <p className="mt-0.5 text-[var(--text-muted)]">
                  กรณีเครื่องรับไม่รองรับ Web NFC สามารถสแกน QR เพื่อเปิดหน้ายืนยันรหัสได้เช่นกัน
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]/60 p-3.5 text-xs text-[var(--text-secondary)]">
              <p className="font-medium text-[var(--text-primary)]">สถานะ PDPA ปัจจุบัน</p>
              <p className="mt-1">
                อนุญาตแสดงประวัติ {visibleCount} จาก {entries.length} รายการ · ผู้ป่วยเป็นผู้ส่งมอบข้อมูลด้วยตนเอง
              </p>
            </div>
          </div>
        </section>

        {/* Right: NFC Lock Screen & Unlocked Output */}
        <section className="lg:col-span-7">
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
              <div className="flex items-center gap-2">
                {unlockState === "locked" ? (
                  <Lock size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                ) : (
                  <Unlock size={16} strokeWidth={1.5} className="text-[var(--accent)]" />
                )}
                <h2 className="text-base font-medium text-[var(--text-primary)]">
                  {unlockState === "locked" && "หน้าจอยืนยันตัวตนหลังแตะ NFC"}
                  {unlockState === "full" && "ปลดล็อกข้อมูลสุขภาพครบถ้วนแล้ว"}
                  {unlockState === "emergency" && "โหมดฉุกเฉิน (Biometric Backup)"}
                </h2>
              </div>

              {unlockState !== "locked" && (
                <button
                  type="button"
                  onClick={resetLock}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-2.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]"
                >
                  <RotateCcw size={14} strokeWidth={1.5} />
                  <span>ล็อกหน้าจออีกครั้ง</span>
                </button>
              )}
            </div>

            {unlockState === "locked" && (
              <div className="mt-5">
                {!nfcTapped && (
                  <p className="mb-4 rounded-lg bg-[var(--bg-page)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
                    กดปุ่ม “จำลองการแตะ NFC” ทางซ้าย หรือทดสอบปลดล็อกทั้ง 3 วิธีด้านล่างได้ทันที
                  </p>
                )}

                {/* Lock Method Switcher */}
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "pin", label: "PIN 4 หลัก", icon: KeyRound },
                      { id: "pattern", label: "ลาก Pattern 3×3", icon: Grid3X3 },
                      { id: "biometric", label: "ฉุกเฉิน (ลายนิ้วมือ)", icon: Fingerprint },
                    ] as const
                  ).map((m) => {
                    const Icon = m.icon;
                    const active = authMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setAuthMode(m.id);
                          setAuthError("");
                        }}
                        className={`flex h-10 items-center justify-center gap-2 rounded-lg border text-xs transition-colors duration-150 ${
                          active
                            ? "border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--accent)]"
                            : "border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]"
                        }`}
                      >
                        <Icon size={15} strokeWidth={1.5} />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* MODE 1: PIN 4-digit */}
                {authMode === "pin" && (
                  <div className="mx-auto mt-6 max-w-[260px] text-center">
                    <p className="text-xs text-[var(--text-muted)]">
                      กรอกรหัส PIN 4 หลัก (รหัสทดสอบ: <span className="font-mono text-[var(--text-primary)]">1234</span>)
                    </p>
                    <div className="mt-4 flex justify-center gap-3">
                      {[0, 1, 2, 3].map((idx) => (
                        <span
                          key={idx}
                          className={`h-3.5 w-3.5 rounded-full border transition-colors duration-150 ${
                            pinInput.length > idx
                              ? "border-[var(--accent)] bg-[var(--accent)]"
                              : "border-[var(--border-strong)] bg-transparent"
                          }`}
                        />
                      ))}
                    </div>

                    <div className="mt-5 grid grid-cols-3 gap-2">
                      {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "ลบ"].map(
                        (key) =>
                          key === "" ? (
                            <div key="pin-spacer" />
                          ) : (
                            <button
                              key={`pin-${key}`}
                              type="button"
                              onClick={() =>
                                key === "ลบ"
                                  ? setPinInput((p) => p.slice(0, -1))
                                  : handlePinDigit(key)
                              }
                              className="h-11 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] font-mono text-sm font-medium text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-raised)] active:scale-[0.97]"
                            >
                              {key}
                            </button>
                          )
                      )}
                    </div>
                  </div>
                )}

                {/* MODE 2: Pattern 3x3 */}
                {authMode === "pattern" && (
                  <div className="mx-auto mt-6 max-w-xs text-center">
                    <p className="text-xs text-[var(--text-muted)]">
                      ลากหรือคลิกเชื่อมจุดรูปตัว L ({" "}
                      <span className="whitespace-nowrap font-mono text-[var(--text-primary)]">
                        1 → 4 → 7 → 8 → 9
                      </span>{" "}
                      )
                    </p>

                    <div
                      className="relative mx-auto mt-4 h-[220px] w-[220px] select-none rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]"
                      onPointerUp={() => {
                        if (isDrawing) {
                          setIsDrawing(false);
                          verifyPattern(patternPath);
                        }
                      }}
                      onPointerLeave={() => {
                        if (isDrawing) {
                          setIsDrawing(false);
                          verifyPattern(patternPath);
                        }
                      }}
                    >
                      <svg
                        viewBox="0 0 220 220"
                        className="pointer-events-none absolute inset-0 h-full w-full"
                      >
                        {patternPath.length > 1 && (
                          <polyline
                            fill="none"
                            stroke="#0f766e"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={patternPath
                              .map((id) => `${DOT_COORDS[id].x},${DOT_COORDS[id].y}`)
                              .join(" ")}
                          />
                        )}
                      </svg>

                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((node) => {
                        const pos = DOT_COORDS[node];
                        const selected = patternPath.includes(node);
                        return (
                          <button
                            key={node}
                            type="button"
                            aria-label={`จุดที่ ${node}`}
                            onPointerDown={() => {
                              setIsDrawing(true);
                              setPatternPath([node]);
                              setAuthError("");
                            }}
                            onPointerEnter={() => {
                              if (isDrawing) addPatternNode(node);
                            }}
                            style={{
                              left: pos.x - 18,
                              top: pos.y - 18,
                            }}
                            className={`absolute flex h-9 w-9 items-center justify-center rounded-full border font-mono text-xs transition-colors duration-150 ${
                              selected
                                ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                                : "border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-muted)]"
                            }`}
                          >
                            {node}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-3 flex justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPatternPath([])}
                        className="h-8 rounded-lg border border-[var(--border-hairline)] px-3 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]"
                      >
                        ล้างเส้น
                      </button>
                      <button
                        type="button"
                        onClick={() => verifyPattern(patternPath)}
                        className="h-8 rounded-lg bg-[var(--accent)] px-3 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
                      >
                        ยืนยันรูปแบบ
                      </button>
                    </div>
                  </div>
                )}

                {/* MODE 3: Emergency Biometric Backup */}
                {authMode === "biometric" && (
                  <div className="mx-auto mt-6 max-w-sm text-center">
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      กรณีผู้ป่วยหมดสติหรือไม่สามารถกรอกรหัสได้ เจ้าหน้าที่สามารถใช้ลายนิ้วมือผู้ป่วยเป็น Backup เพื่อเปิดดูเฉพาะข้อมูลฉุกเฉิน
                    </p>
                    <button
                      type="button"
                      disabled={bioScanning}
                      onClick={handleBiometricEmergency}
                      className="mx-auto mt-5 flex h-24 w-24 flex-col items-center justify-center rounded-2xl border border-[rgba(220,38,38,0.28)] bg-[var(--critical-soft)] text-[var(--critical)] transition-colors duration-150 hover:bg-[#fee2e2] active:scale-[0.97]"
                    >
                      <Fingerprint size={32} strokeWidth={1.5} />
                      <span className="mt-1.5 text-[11px] font-medium">
                        {bioScanning ? "กำลังสแกน..." : "แตะสแกนฉุกเฉิน"}
                      </span>
                    </button>
                  </div>
                )}

                {authError && (
                  <p className="mt-4 text-center text-xs font-medium text-[var(--critical)]">
                    {authError}
                  </p>
                )}
              </div>
            )}

            {/* UNLOCKED: FULL ACCESS */}
            {unlockState === "full" && (
              <div className="mt-5 space-y-4">
                <div className="flex items-center gap-2 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3.5 text-sm text-[var(--accent)]">
                  <Check size={16} strokeWidth={1.5} />
                  <span>ยืนยันตัวตนสำเร็จ — พร้อมส่งต่อข้อมูลสุขภาพเข้าสู่หน้าแพทย์</span>
                </div>

                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4 text-sm space-y-2">
                  <p className="font-medium text-[var(--text-primary)]">
                    {patient.fullName} (HN {patient.hn})
                  </p>
                  <p className="text-xs text-[var(--critical)]">
                    แพ้ยา: {patient.allergies.join(", ")}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    ข้อมูลที่เปิดให้แพทย์ดู: ไทม์ไลน์ {visibleCount} รายการ + ใบผลตรวจ + ประวัติยาเดิม
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onOpenDoctorA4}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
                >
                  <span>เปิดเอกสารสรุป 1 หน้า A4 ทันที</span>
                </button>
              </div>
            )}

            {/* UNLOCKED: EMERGENCY ONLY (BIOMETRIC BACKUP) */}
            {unlockState === "emergency" && (
              <div className="mt-5 space-y-4">
                <div className="flex items-start gap-2.5 rounded-xl border border-[rgba(220,38,38,0.28)] bg-[var(--critical-soft)] p-3.5 text-xs text-[var(--critical)]">
                  <AlertTriangle size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium">Emergency Read-Only Mode (จำกัดสิทธิ์ตาม PDPA)</p>
                    <p className="mt-0.5 text-[var(--text-primary)]">
                      แสดงเฉพาะข้อมูลที่จำเป็นต่อการช่วยชีวิต บันทึกส่วนตัวอื่นๆ ยังคงถูกซ่อนไว้
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5">
                    <dt className="text-xs text-[var(--text-muted)]">หมู่เลือด</dt>
                    <dd className="mt-1 font-mono text-lg font-medium text-[var(--text-primary)]">
                      {patient.bloodType}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5">
                    <dt className="text-xs text-[var(--text-muted)]">ผู้ติดต่อฉุกเฉิน</dt>
                    <dd className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                      {patient.emergencyContact.name} ({patient.emergencyContact.relation})
                    </dd>
                    <dd className="font-mono text-xs text-[var(--accent)] tabular-nums">
                      {patient.emergencyContact.phone}
                    </dd>
                  </div>
                  <div className="sm:col-span-2 rounded-xl border border-[rgba(220,38,38,0.2)] bg-[#fff5f5] p-3.5">
                    <dt className="text-xs font-medium text-[var(--critical)]">
                      ประวัติแพ้ยาและโรคประจำตัว
                    </dt>
                    <dd className="mt-1 text-xs text-[var(--text-primary)]">
                      แพ้ยา: {patient.allergies.join(" · ")}
                    </dd>
                    <dd className="mt-1 text-xs text-[var(--text-secondary)]">
                      โรคประจำตัว: {patient.chronicConditions.join(" · ")}
                    </dd>
                  </div>
                </dl>

                {redFlags.length > 0 && (
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5 text-xs">
                    <p className="font-medium text-[var(--critical)]">
                      Red Flag ล่าสุด: {redFlags[0].title}
                    </p>
                    <p className="mt-1 text-[var(--text-secondary)]">{redFlags[0].reason}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
