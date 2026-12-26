import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";
import {
  CAREGIVER_DEPENDENT,
  INITIAL_DEPENDENT_ENTRIES,
  INITIAL_DIARY_ENTRIES,
  INITIAL_LAB_REPORTS,
  INITIAL_PATIENT,
} from "@/lib/mock-data";
import type { DiaryEntry, LabReport, PatientProfile } from "@/lib/types";

const PRIMARY_PATIENT_ID = INITIAL_PATIENT.id;
const DEPENDENT_PATIENT_ID = "PAT-0219";

function mapPatientRow(row: Record<string, unknown>): PatientProfile {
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
      patient: INITIAL_PATIENT,
      entries: INITIAL_DIARY_ENTRIES,
      dependentEntries: INITIAL_DEPENDENT_ENTRIES,
      labReports: INITIAL_LAB_REPORTS,
    });
  }

  try {
    // 1. Check / seed primary patient
    const { data: patientRows, error: pErr } = await supabase
      .from("patients")
      .select("*")
      .eq("id", PRIMARY_PATIENT_ID)
      .limit(1);

    if (pErr) throw pErr;

    let patient = INITIAL_PATIENT;
    if (!patientRows || patientRows.length === 0) {
      await supabase.from("patients").upsert({
        id: INITIAL_PATIENT.id,
        hn: INITIAL_PATIENT.hn,
        full_name: INITIAL_PATIENT.fullName,
        age: INITIAL_PATIENT.age,
        gender: INITIAL_PATIENT.gender,
        blood_type: INITIAL_PATIENT.bloodType,
        weight_kg: INITIAL_PATIENT.weightKg,
        height_cm: INITIAL_PATIENT.heightCm,
        allergies: INITIAL_PATIENT.allergies,
        chronic_conditions: INITIAL_PATIENT.chronicConditions,
        emergency_contact: INITIAL_PATIENT.emergencyContact,
        pdpa_consent_accepted: INITIAL_PATIENT.pdpaConsentAccepted,
        pdpa_consent_date: INITIAL_PATIENT.pdpaConsentDate,
      });

      // Seed initial diary entries & dependent entries
      const seedEntries = [
        ...INITIAL_DIARY_ENTRIES.map((e, i) => ({
          id: e.id,
          patient_id: PRIMARY_PATIENT_ID,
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
        })),
        ...INITIAL_DEPENDENT_ENTRIES.map((e, i) => ({
          id: e.id,
          patient_id: DEPENDENT_PATIENT_ID,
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
        })),
      ];
      await supabase.from("diary_entries").upsert(seedEntries);

      await supabase.from("lab_reports").upsert(
        INITIAL_LAB_REPORTS.map((lab) => ({
          id: lab.id,
          patient_id: PRIMARY_PATIENT_ID,
          title: lab.title,
          hospital: lab.hospital,
          date: lab.date,
          ai_summary: lab.aiSummary,
          metrics: lab.metrics,
          visible_to_doctor: lab.visibleToDoctor,
        }))
      );
    } else {
      patient = mapPatientRow(patientRows[0]);
    }

    // 2. Fetch live records
    const [{ data: entryRows }, { data: depRows }, { data: labRows }] =
      await Promise.all([
        supabase
          .from("diary_entries")
          .select("*")
          .eq("patient_id", PRIMARY_PATIENT_ID)
          .order("created_at", { ascending: false }),
        supabase
          .from("diary_entries")
          .select("*")
          .eq("patient_id", DEPENDENT_PATIENT_ID)
          .order("created_at", { ascending: false }),
        supabase
          .from("lab_reports")
          .select("*")
          .eq("patient_id", PRIMARY_PATIENT_ID)
          .order("created_at", { ascending: false }),
      ]);

    return NextResponse.json({
      source: "supabase",
      patient,
      dependentName: CAREGIVER_DEPENDENT.fullName,
      entries: (entryRows ?? []).map(mapDiaryRow),
      dependentEntries: (depRows ?? []).map(mapDiaryRow),
      labReports: (labRows ?? []).map(mapLabRow),
    });
  } catch (err) {
    console.error("Supabase GET /api/phr error:", err);
    return NextResponse.json(
      {
        source: "mock-fallback",
        error: err instanceof Error ? err.message : "Database error",
        patient: INITIAL_PATIENT,
        entries: INITIAL_DIARY_ENTRIES,
        dependentEntries: INITIAL_DEPENDENT_ENTRIES,
        labReports: INITIAL_LAB_REPORTS,
      },
      { status: 200 }
    );
  }
}

export async function PATCH(request: Request) {
  const supabase = getSupabaseClient();
  const body = (await request.json()) as {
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
    .eq("id", PRIMARY_PATIENT_ID);

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true, source: "supabase" });
}
