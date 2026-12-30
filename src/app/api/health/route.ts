import { NextResponse } from "next/server";
import {
  createPublicSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { status: "unauthorized" },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        status: "ok",
        database: "seed-fallback",
        timestamp: new Date().toISOString(),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const supabase = createPublicSupabaseClient();
    if (!supabase) {
      return NextResponse.json(
        { status: "ok", database: "unavailable" },
        { headers: { "Cache-Control": "no-store" } }
      );
    }
    const { error } = await supabase
      .from("site_settings")
      .select("id")
      .limit(1);

    return NextResponse.json(
      {
        status: error ? "degraded" : "ok",
        database: error ? "error" : "supabase-live",
        timestamp: new Date().toISOString(),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { status: "degraded", database: "error" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
