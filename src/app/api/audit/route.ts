import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";
import { INITIAL_AUDIT_LOGS } from "@/lib/mock-data";
import type { AuditLogEntry } from "@/lib/types";

function mapAuditRow(row: Record<string, unknown>): AuditLogEntry {
  return {
    id: String(row.id),
    actorRole: row.actor_role as AuditLogEntry["actorRole"],
    actorName: String(row.actor_name),
    action: String(row.action),
    target: String(row.target),
    detail: String(row.detail),
    createdAt: String(row.created_at),
  };
}

export async function GET() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return NextResponse.json({
      source: "mock",
      logs: INITIAL_AUDIT_LOGS,
    });
  }

  try {
    const { data, error } = await supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) throw error;

    if (!data || data.length === 0) {
      await supabase.from("audit_logs").upsert(
        INITIAL_AUDIT_LOGS.map((l) => ({
          id: l.id,
          actor_role: l.actorRole,
          actor_name: l.actorName,
          action: l.action,
          target: l.target,
          detail: l.detail,
          created_at: l.createdAt,
        }))
      );
      return NextResponse.json({ source: "supabase", logs: INITIAL_AUDIT_LOGS });
    }

    return NextResponse.json({
      source: "supabase",
      logs: data.map(mapAuditRow),
    });
  } catch (err) {
    console.error("GET /api/audit error:", err);
    return NextResponse.json({
      source: "mock-fallback",
      logs: INITIAL_AUDIT_LOGS,
    });
  }
}

export async function POST(request: Request) {
  const body = (await request.json()) as { log: AuditLogEntry };
  const supabase = getSupabaseClient();

  if (!supabase) {
    return NextResponse.json({ ok: true, source: "mock", log: body.log });
  }

  const l = body.log;
  const { error } = await supabase.from("audit_logs").insert({
    id: l.id,
    actor_role: l.actorRole,
    actor_name: l.actorName,
    action: l.action,
    target: l.target,
    detail: l.detail,
    created_at: l.createdAt,
  });

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true, source: "supabase", log: l });
}
