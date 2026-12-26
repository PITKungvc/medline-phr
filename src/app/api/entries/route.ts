import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";
import { INITIAL_PATIENT } from "@/lib/mock-data";
import type { DiaryEntry } from "@/lib/types";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    entry: DiaryEntry;
    target?: "primary" | "dependent";
  };

  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ ok: true, source: "mock", entry: body.entry });
  }

  const patientId = body.target === "dependent" ? "PAT-0219" : INITIAL_PATIENT.id;
  const e = body.entry;

  const { error } = await supabase.from("diary_entries").insert({
    id: e.id,
    patient_id: patientId,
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
  });

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true, source: "supabase", entry: e });
}

export async function PATCH(request: Request) {
  const body = (await request.json()) as {
    id: string;
    visibleToDoctor: boolean;
  };

  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ ok: true, source: "mock" });
  }

  const { error } = await supabase
    .from("diary_entries")
    .update({ visible_to_doctor: body.visibleToDoctor })
    .eq("id", body.id);

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true, source: "supabase" });
}
