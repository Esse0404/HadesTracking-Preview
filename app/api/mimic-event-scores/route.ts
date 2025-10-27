import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { event_id, member_id, day, mimic_name, score } =
      await request.json();

    if (!event_id || !member_id || !day || !mimic_name || score === undefined) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    if (day < 1 || day > 7) {
      return NextResponse.json(
        { error: "Day must be between 1 and 7" },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Insert or update score (using upsert)
    const { data, error } = await supabase
      .from("mimic_event_scores")
      .upsert(
        {
          event_id,
          member_id,
          day,
          mimic_name,
          score,
        },
        {
          onConflict: "event_id,member_id,day,mimic_name",
        }
      )
      .select()
      .single();

    if (error) {
      throw error;
    }

    // Check if this score is higher than the member's max for this mimic
    // and update progress if needed
    const { data: progress } = await supabase
      .from("progress")
      .select("*")
      .eq("member_id", member_id)
      .single();

    if (
      progress &&
      score > progress[`mimic_${mimic_name}` as keyof typeof progress]
    ) {
      await supabase
        .from("progress")
        .update({
          [`mimic_${mimic_name}`]: score,
        })
        .eq("member_id", member_id);
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("[MimicEventScores] Error saving score:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get("event_id");

    if (!eventId) {
      return NextResponse.json(
        { error: "event_id is required" },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    const { data: scores, error } = await supabase
      .from("mimic_event_scores")
      .select("*")
      .eq("event_id", eventId)
      .order("day")
      .order("mimic_name");

    if (error) {
      throw error;
    }

    return NextResponse.json({ scores });
  } catch (error) {
    console.error("[MimicEventScores] Error fetching scores:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
