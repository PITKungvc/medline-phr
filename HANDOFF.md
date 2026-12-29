# MedLine PHR — Cloud / Mobile Handoff Guide

## Links & Deployment
- **GitHub Repo:** `https://github.com/PITKungvc/medline-phr` (branch `main`)
- **Production URL:** `https://medline-phr.vercel.app` (Vercel project: `medline-phr`, Deployment Protection: disabled / public)
- **Database:** Supabase (`medline-phr-db`, region `sin1` Singapore, connected via Vercel Marketplace)

## Tech Stack & Routes
- **Framework:** Next.js 16 (App Router, Turbopack), TypeScript, Tailwind CSS v4, `lucide-react`, `@supabase/supabase-js`
- **Pages:**
  - `/` — Home Page (Elderly-friendly Hero left/right image slider + 4 visual category cards + starter media cards)
  - `/videos`, `/guides`, `/research`, `/resources` — Dedicated visual media pages with search & `<dialog>` reader
  - `/app` — Main Web App (Role-based Login -> Patient / Doctor / Caregiver / Admin + NFC & PDPA)
- **API Routes (backed by Supabase):**
  - `GET/PATCH /api/phr` — Load/seed 6 patients, diary entries, labs; update PDPA consent
  - `POST/PATCH /api/entries` — Create diary/caregiver/med-check entry; toggle `visible_to_doctor` (PDPA)
  - `POST /api/labs` — Save scanned lab report
  - `GET/POST /api/audit` — Read/write real-time Audit Logs

## Supabase Tables (`supabase/schema.sql`)
- `public.patients` (6 seeded Thai patients: `PAT-0841`, `PAT-0219`, `PAT-0304`, `PAT-0512`, `PAT-0688`, `PAT-0745`)
- `public.diary_entries`
- `public.lab_reports`
- `public.audit_logs`

Required Env Vars (already set on Vercel Production & Development; pull via `vercel env pull .env.local --yes`):
- `NEXT_PUBLIC_SUPABASE_URL` / `SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY`
- `POSTGRES_URL_NON_POOLING` (used by `node scripts/init-supabase.mjs`)

## Design System (Keep Consistent)
- **Palette:** Warm Clinical Paper `#F7F6F2`, Card `#FFFFFF`, Accent Clinical Teal `#0F766E`, Critical `#DC2626`
- **Typography:** `IBM Plex Sans Thai` + `IBM Plex Mono` (`tabular-nums`)
- **Logo:** `src/components/BrandLogo.tsx` & `src/app/icon.svg` (Concept B: Heart + Cross + Pen)
- **Navbar:** Static on desktop (`lg:static`), sticky on mobile (`sticky top-0`) with `TextSizeControl` (`ก / ก+ / ก++`)
- **Placeholder Brand Name:** `"MedLine"` is a working placeholder (not from the original PDFs) — ready to rename once the team picks a final brand name.

## Demo Accounts (Password: `password123`)
- Patient: `patient@medline.th`
- Doctor: `doctor@medline.th`
- Caregiver: `caregiver@medline.th`
- Admin: `admin@medline.th`
- NFC Lock: PIN `1234` | Pattern `1-4-7-8-9` (L-shape) | Emergency Biometric Backup

## Clinical AI & PDPA Safety Features
- **3-Level Non-Diagnostic AI Triage (Patient View):** `assessSymptomTriage()` in `src/lib/mock-data.ts` classifies recorded symptoms into Green / Yellow / Red urgency with suggested clinic department and watch-out advice — never diagnoses or names a disease.
- **Live Doctor View A4 Preview (Patient `medical-mode` tab):** Patients see the exact 1-page A4 sheet doctors will receive alongside a quick PDPA `Eye`/`EyeOff` toggle list that updates the preview immediately.
- **Fact-Only Pattern Highlights (Doctor View A4):** `buildClinicalFactHighlights()` surfaces allergies, temporal links (e.g., headache within 24h of fall), severity counts, and latest vitals without diagnostic steering.

## Suggested Next Steps (Ready for Cloud / Mobile)
1. Replace working brand name `"MedLine"` with final team name (if decided)
2. Replace placeholder photos in `public/hero/` and `public/media/` with real team/product photos
3. Connect real Gemini / AI API for Lab Report OCR & Clinical Summary generation (currently simulated)
4. Migrate prototype role login to real Supabase Auth + per-user RLS policies before real patient use
