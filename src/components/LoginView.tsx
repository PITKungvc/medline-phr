"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  HeartHandshake,
  Lock,
  ShieldCheck,
  ShieldEllipsis,
  Stethoscope,
  User,
} from "lucide-react";
import type { AuthRole, AuthSession } from "@/lib/types";
import { DEMO_ACCOUNTS } from "@/lib/mock-data";

interface LoginViewProps {
  onLogin: (session: AuthSession) => void;
}

const ROLE_ICON: Record<
  AuthRole,
  React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>
> = {
  patient: User,
  doctor: Stethoscope,
  caregiver: HeartHandshake,
  admin: ShieldEllipsis,
};

export function LoginView({ onLogin }: LoginViewProps) {
  const [selectedRole, setSelectedRole] = useState<AuthRole>("patient");
  const [identifier, setIdentifier] = useState(DEMO_ACCOUNTS[0].identifier);
  const [password, setPassword] = useState(DEMO_ACCOUNTS[0].password);
  const [error, setError] = useState("");

  const activeDemo =
    DEMO_ACCOUNTS.find((a) => a.role === selectedRole) ?? DEMO_ACCOUNTS[0];

  const handleSelectRoleCard = (role: AuthRole) => {
    const account = DEMO_ACCOUNTS.find((a) => a.role === role);
    setSelectedRole(role);
    setError("");
    if (account) {
      setIdentifier(account.identifier);
      setPassword(account.password);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const matched = DEMO_ACCOUNTS.find(
      (acc) =>
        acc.role === selectedRole &&
        acc.identifier.toLowerCase() === identifier.trim().toLowerCase() &&
        acc.password === password
    );

    if (!matched) {
      setError(
        `อีเมลหรือรหัสผ่านไม่ตรงกับบัญชี ${activeDemo.roleLabel} (ทดลองใช้ ${activeDemo.identifier} / ${activeDemo.password})`
      );
      return;
    }

    onLogin({
      role: matched.role,
      name: matched.name,
      identifier: matched.identifier,
      departmentOrRelation: matched.departmentOrRelation,
      loggedInAt: new Date().toISOString(),
    });
  };

  return (
    <div className="min-h-screen bg-[var(--bg-page)] px-4 py-8 sm:px-6 lg:flex lg:items-center lg:justify-center lg:px-8">
      <div className="mx-auto grid w-full max-w-[1040px] grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left: Product context & 4 Role Selector */}
        <section className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] font-mono text-xs font-medium text-white">
                ML
              </span>
              <div>
                <p className="text-base font-medium leading-none text-[var(--text-primary)]">
                  MedLine
                </p>
                <p className="mt-1 font-mono text-[11px] leading-none text-[var(--text-muted)]">
                  Personal Health Record & Clinical Timeline
                </p>
              </div>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <ArrowLeft size={14} strokeWidth={1.5} />
              <span>กลับหน้าแรก</span>
            </Link>
          </div>

          <div>
            <h1 className="text-2xl font-medium tracking-tight text-[var(--text-primary)] sm:text-3xl">
              เข้าสู่ระบบตามบทบาทผู้ใช้งาน
            </h1>
            <p className="mt-2 max-w-xl text-sm text-[var(--text-secondary)] leading-relaxed">
              แยกสิทธิ์การเข้าถึงข้อมูลสุขภาพอย่างชัดเจนระหว่างผู้ป่วย แพทย์ ผู้ดูแล
              และผู้ดูแลระบบตรวจสอบภายใต้มาตรฐาน PDPA
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {DEMO_ACCOUNTS.map((acc) => {
              const Icon = ROLE_ICON[acc.role];
              const isSelected = selectedRole === acc.role;
              return (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => handleSelectRoleCard(acc.role)}
                  className={`rounded-2xl border p-4 text-left transition-colors duration-150 ${
                    isSelected
                      ? "border-[var(--accent)] bg-[var(--bg-card)] shadow-[0_2px_8px_rgba(26,29,30,0.06)] ring-1 ring-[var(--accent-border)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-card)]/70 hover:bg-[var(--bg-card)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2">
                      <Icon
                        size={16}
                        strokeWidth={1.5}
                        className={
                          isSelected
                            ? "text-[var(--accent)]"
                            : "text-[var(--text-muted)]"
                        }
                      />
                      <span className="text-sm font-medium text-[var(--text-primary)]">
                        {acc.roleLabel}
                      </span>
                    </span>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isSelected ? "bg-[var(--accent)]" : "bg-transparent"
                      }`}
                    />
                  </div>
                  <p className="mt-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                    {acc.description}
                  </p>
                  <p className="mt-2.5 font-mono text-[11px] text-[var(--text-muted)]">
                    {acc.identifier}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Sign-in Card */}
        <section className="lg:col-span-5">
          <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-6 shadow-[0_8px_24px_rgba(26,29,30,0.06)]">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
              <div>
                <p className="font-mono text-xs text-[var(--accent)]">
                  Role-Based Access
                </p>
                <h2 className="mt-0.5 text-lg font-medium text-[var(--text-primary)]">
                  {activeDemo.roleLabel}
                </h2>
              </div>
              <Lock size={18} strokeWidth={1.5} className="text-[var(--text-muted)]" />
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  อีเมลผู้ใช้งาน
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  spellCheck={false}
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] px-3 font-mono text-sm text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  รหัสผ่าน
                </label>
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] px-3 font-mono text-sm text-[var(--text-primary)]"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  aria-live="polite"
                  className="rounded-lg border border-[rgba(220,38,38,0.22)] bg-[var(--critical-soft)] px-3 py-2 text-xs text-[var(--critical)]"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)] active:scale-[0.98]"
              >
                <span>เข้าสู่ระบบในฐานะ {activeDemo.roleLabel}</span>
                <ArrowRight size={16} strokeWidth={1.5} />
              </button>
            </form>

            <div className="mt-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                <ShieldCheck size={14} strokeWidth={1.5} className="text-[var(--accent)]" />
                <span>บัญชีทดสอบสำหรับ Prototype</span>
              </div>
              <p className="mt-1 text-[var(--text-secondary)]">
                ชื่อผู้ใช้: <span className="font-medium text-[var(--text-primary)]">{activeDemo.name}</span> ({activeDemo.departmentOrRelation})
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                คลิกการ์ดบทบาทด้านซ้ายเพื่อกรอกข้อมูลทดสอบอัตโนมัติ (รหัสผ่าน: password123)
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
