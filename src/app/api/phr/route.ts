import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";
import {
  INITIAL_ENTRIES_BY_PATIENT,
  INITIAL_LABS_BY_PATIENT,
  INITIAL_PATIENTS,
} from "@/lib/mock-data";
import type { DiaryEntry, LabReport, PatientProfile } from "@/lib/types";

function mapPatientRow(row: Record<string, unknown>): PatientProfile {
  const meta = INITIAL_PATIENTS.find((p) => p.id === String(row.id));
  return {
    id: String(row.id),
    hn: String(row.hn),
    fullName: String(row.full_name),
    age: Number(row.age),
    gender: String(row.gender),
    bloodType: String(row.blood_type),
    weightKg: Number(row.weight_kg),
    heightCm: Number(row.height_cm),
    allergies: (row.allergies as string[]) ?? [],
    chronicConditions: (row.chronic_conditions as string[]) ?? [],
    emergencyContact: (row.emergency_contact as PatientProfile["emergencyContact"]) ?? {
      name: "",
      relation: "",
      phone: "",
    },
    pdpaConsentAccepted: Boolean(row.pdpa_consent_accepted),
    pdpaConsentDate: String(row.pdpa_consent_date),
    caregiverManaged: meta?.caregiverManaged,
    caregiverRelation: meta?.caregiverRelation,
    primaryHospital: meta?.primaryHospital,
    latestVitalNote: meta?.latestVitalNote,
  };
}

function mapDiaryRow(row: Record<string, unknown>): DiaryEntry {
  return {
    id: String(row.id),
    date: String(row.date),
    time: String(row.time),
    category: row.category as DiaryEntry["category"],
    title: String(row.title),
    rawNote: String(row.raw_note),
    clinicalSummary: String(row.clinical_summary),
    severity: Number(row.severity) as DiaryEntry["severity"],
    tags: (row.tags as string[]) ?? [],
    visibleToDoctor: Boolean(row.visible_to_doctor),
    recordedBy: (row.recorded_by as DiaryEntry["recordedBy"]) ?? "patient",
    isRedFlag: Boolean(row.is_red_flag),
  };
}

function mapLabRow(row: Record<string, unknown>): LabReport {
  return {
    id: String(row.id),
    title: String(row.title),
    hospital: String(row.hospital),
    date: String(row.date),
    aiSummary: String(row.ai_summary),
    metrics: (row.metrics as LabReport["metrics"]) ?? [],
    visibleToDoctor: Boolean(row.visible_to_doctor),
  };
}

export async function GET() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json({
      source: "mock",
      patients: INITIAL_PATIENTS,
      entriesByPatient: INITIAL_ENTRIES_BY_PATIENT,
      labsByPatient: INITIAL_LABS_BY_PATIENT,
    });
  }

  try {
    const { data: existingPatients, error: pErr } = await supabase
      .from("patients")
      .select("*");

    if (pErr) throw pErr;

    const existingIds = new Set((existingPatients ?? []).map((p) => String(p.id)));
    const missingPatients = INITIAL_PATIENTS.filter((p) => !existingIds.has(p.id));

    if (missingPatients.length > 0) {
      await supabase.from("patients").upsert(
        missingPatients.map((p) => ({
          id: p.id,
          hn: p.hn,
          full_name: p.fullName,
          age: p.age,
          gender: p.gender,
          blood_type: p.bloodType,
          weight_kg: p.weightKg,
          height_cm: p.heightCm,
          allergies: p.allergies,
          chronic_conditions: p.chronicConditions,
          emergency_contact: p.emergencyContact,
          pdpa_consent_accepted: p.pdpaConsentAccepted,
          pdpa_consent_date: p.pdpaConsentDate,
        }))
      );

      const seedEntries = missingPatients.flatMap((p) =>
        (INITIAL_ENTRIES_BY_PATIENT[p.id] ?? []).map((e, i) => ({
          id: e.id,
          patient_id: p.id,
          date: e.date,
          time: e.time,
          category: e.category,
          title: e.title,
          raw_note: e.rawNote,
          clinical_summary: e.clinicalSummary,
          severity: e.severity,
          tags: e.tags,
          visible_to_doctor: e.visibleToDoctor,
          recorded_by: e.recordedBy,
          is_red_flag: Boolean(e.isRedFlag),
          created_at: new Date(Date.now() - i * 60_000).toISOString(),
        }))
      );
      if (seedEntries.length > 0) {
        await supabase.from("diary_entries").upsert(seedEntries);
      }

      const seedLabs = missingPatients.flatMap((p) =>
        (INITIAL_LABS_BY_PATIENT[p.id] ?? []).map((lab) => ({
          id: lab.id,
          patient_id: p.id,
          title: lab.title,
          hospital: lab.hospital,
          date: lab.date,
          ai_summary: lab.aiSummary,
          metrics: lab.metrics,
          visible_to_doctor: lab.visibleToDoctor,
        }))
      );
      if (seedLabs.length > 0) {
        await supabase.from("lab_reports").upsert(seedLabs);
      }
    }

    const [{ data: allPatients }, { data: allEntries }, { data: allLabs }] =
      await Promise.all([
        supabase.from("patients").select("*").order("id", { ascending: true }),
        supabase.from("diary_entries").select("*").order("created_at", { ascending: false }),
        supabase.from("lab_reports").select("*").order("created_at", { ascending: false }),
      ]);

    const patients = (allPatients ?? []).map(mapPatientRow);
    // Keep canonical order with PAT-0841 first
    const orderMap = new Map(INITIAL_PATIENTS.map((p, idx) => [p.id, idx]));
    patients.sort((a, b) => (orderMap.get(a.id) ?? 99) - (orderMap.get(b.id) ?? 99));

    const entriesByPatient: Record<string, DiaryEntry[]> = {};
    const labsByPatient: Record<string, LabReport[]> = {};
    for (const p of patients) {
      entriesByPatient[p.id] = [];
      labsByPatient[p.id] = [];
    }

    for (const row of allEntries ?? []) {
      const pid = String(row.patient_id);
      if (!entriesByPatient[pid]) entriesByPatient[pid] = [];
      entriesByPatient[pid].push(mapDiaryRow(row));
    }

    for (const row of allLabs ?? []) {
      const pid = String(row.patient_id);
      if (!labsByPatient[pid]) labsByPatient[pid] = [];
      labsByPatient[pid].push(mapLabRow(row));
    }

    return NextResponse.json({
      source: "supabase",
      patients,
      entriesByPatient,
      labsByPatient,
    });
  } catch (err) {
    console.error("Supabase GET /api/phr error:", err);
    return NextResponse.json({
      source: "mock-fallback",
      patients: INITIAL_PATIENTS,
      entriesByPatient: INITIAL_ENTRIES_BY_PATIENT,
      labsByPatient: INITIAL_LABS_BY_PATIENT,
    });
  }
}

export async function PATCH(request: Request) {
  const supabase = getSupabaseClient();
  const body = (await request.json()) as {
    patientId?: string;
    pdpaConsentAccepted?: boolean;
  };

  if (!supabase) {
    return NextResponse.json({ ok: true, source: "mock" });
  }

  const { error } = await supabase
    .from("patients")
    .update({
      pdpa_consent_accepted: Boolean(body.pdpaConsentAccepted),
      updated_at: new Date().toISOString(),
    })
    .eq("id", body.patientId ?? "PAT-0841");

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true, source: "supabase" });
}
