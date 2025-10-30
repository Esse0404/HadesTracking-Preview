import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const supabase = await createClient();

    const { data: gvgRanking } = await supabase
      .from("gvg_rankings")
      .select("rank")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data: mimicRanking } = await supabase
      .from("mimic_event_rankings")
      .select("rank")
      .order("rank", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    return NextResponse.json({
      gvgRank: gvgRanking?.rank ?? null,
      mimicRank: mimicRanking?.rank ?? null,
    });
  } catch (error) {
    console.error("[Rankings] Error fetching summary:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

