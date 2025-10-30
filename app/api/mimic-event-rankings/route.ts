import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get("event_id");
    const limitParam = searchParams.get("limit");
    const parsedLimit = limitParam ? parseInt(limitParam, 10) : null;
    const limit = parsedLimit && !Number.isNaN(parsedLimit) ? Math.min(Math.max(parsedLimit, 1), 100) : undefined;

    let query = supabase
      .from("mimic_event_rankings")
      .select("event_id, mimic_name, rank, created_at")
      .order("created_at", { ascending: false });

    if (eventId) {
      query = query.eq("event_id", eventId).order("mimic_name", { ascending: true });
    }

    if (limit) {
      query = query.limit(limit);
    }

    const { data, error } = await query;

    if (error) {
      throw error;
    }

    return NextResponse.json({ rankings: data || [] });
  } catch (error) {
    console.error("[MimicEvents] Error fetching rankings:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

