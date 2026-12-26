-- MedLine PHR Database Schema for Supabase (PostgreSQL)

create table if not exists public.patients (
  id text primary key,
  hn text not null unique,
  full_name text not null,
  age integer not null,
  gender text not null,
  blood_type text not null,
  weight_kg numeric not null,
  height_cm numeric not null,
  allergies jsonb not null default '[]'::jsonb,
  chronic_conditions jsonb not null default '[]'::jsonb,
  emergency_contact jsonb not null default '{}'::jsonb,
  pdpa_consent_accepted boolean not null default true,
  pdpa_consent_date text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.diary_entries (
  id text primary key,
  patient_id text not null,
  date text not null,
  time text not null,
  category text not null,
  title text not null,
  raw_note text not null,
  clinical_summary text not null,
  severity smallint not null check (severity between 1 and 5),
  tags jsonb not null default '[]'::jsonb,
  visible_to_doctor boolean not null default true,
  recorded_by text not null default 'patient',
  is_red_flag boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_diary_entries_patient_created
  on public.diary_entries (patient_id, created_at desc);

create table if not exists public.lab_reports (
  id text primary key,
  patient_id text not null,
  title text not null,
  hospital text not null,
  date text not null,
  ai_summary text not null,
  metrics jsonb not null default '[]'::jsonb,
  visible_to_doctor boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_lab_reports_patient_created
  on public.lab_reports (patient_id, created_at desc);

create table if not exists public.audit_logs (
  id text primary key,
  actor_role text not null,
  actor_name text not null,
  action text not null,
  target text not null,
  detail text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_created
  on public.audit_logs (created_at desc);

-- Enable Row Level Security (prototype open policies for anon/service access)
alter table public.patients enable row level security;
alter table public.diary_entries enable row level security;
alter table public.lab_reports enable row level security;
alter table public.audit_logs enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies where tablename = 'patients' and policyname = 'prototype_all_patients'
  ) then
    create policy prototype_all_patients on public.patients for all using (true) with check (true);
  end if;

  if not exists (
    select 1 from pg_policies where tablename = 'diary_entries' and policyname = 'prototype_all_diary_entries'
  ) then
    create policy prototype_all_diary_entries on public.diary_entries for all using (true) with check (true);
  end if;

  if not exists (
    select 1 from pg_policies where tablename = 'lab_reports' and policyname = 'prototype_all_lab_reports'
  ) then
    create policy prototype_all_lab_reports on public.lab_reports for all using (true) with check (true);
  end if;

  if not exists (
    select 1 from pg_policies where tablename = 'audit_logs' and policyname = 'prototype_all_audit_logs'
  ) then
    create policy prototype_all_audit_logs on public.audit_logs for all using (true) with check (true);
  end if;
end $$;
