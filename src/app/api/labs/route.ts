import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";
import { INITIAL_PATIENT } from "@/lib/mock-data";
import type { LabReport } from "@/lib/types";

export async function POST(request: Request) {
  const body = (await request.json()) as { report: LabReport };
  const supabase = getSupabaseClient();

  if (!supabase) {
    return NextResponse.json({ ok: true, source: "mock", report: body.report });
  }

  const lab = body.report;
  const { error } = await supabase.from("lab_reports").insert({
    id: lab.id,
    patient_id: INITIAL_PATIENT.id,
    title: lab.title,
    hospital: lab.hospital,
    date: lab.date,
    ai_summary: lab.aiSummary,
    metrics: lab.metrics,
    visible_to_doctor: lab.visibleToDoctor,
  });

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true, source: "supabase", report: lab });
}
