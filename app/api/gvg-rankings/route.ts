import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limitParam = searchParams.get("limit");
    const parsedLimit = limitParam ? parseInt(limitParam, 10) : null;
    const limit =
      parsedLimit && !Number.isNaN(parsedLimit)
        ? Math.min(Math.max(parsedLimit, 1), 100)
        : 10;

    const supabase = await createClient();

    const { data, error } = await supabase
      .from("gvg_rankings")
      .select("event_id, rank, created_at")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      throw error;
    }

    return NextResponse.json({ rankings: data || [] });
  } catch (error) {
    console.error("[GVG] Error fetching rankings:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
