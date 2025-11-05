import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

interface CompleteRequestBody {
  rankings?: Record<string, number>;
  password?: string;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();

    const body = (await request
      .json()
      .catch(() => ({}))) as CompleteRequestBody;
    const rankings = body.rankings || {};
    const password = body.password;

    // Verify password - must be set in environment variables
    const requiredPassword = process.env.DELETE_PASSWORD;
    if (!requiredPassword) {
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }
    if (!password || password !== requiredPassword) {
      return NextResponse.json(
        { error: "Incorrect password" },
        { status: 403 }
      );
    }

    // Ensure event exists to know mimic names
    const { data: event, error: eventError } = await supabase
      .from("mimic_events")
      .select("id, mimic1, mimic2, mimic3")
      .eq("id", id)
      .single();

    if (eventError || !event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const requiredMimics = [event.mimic1, event.mimic2, event.mimic3];

    const missingRank = requiredMimics.some((mimic) => {
      const value = rankings[mimic];
      return value === undefined || value === null;
    });

    if (missingRank) {
      return NextResponse.json(
        {
          error: "Ranking for each mimic is required to complete the event",
        },
        { status: 400 }
      );
    }

    const invalidRank = requiredMimics.some((mimic) => {
      const value = rankings[mimic];
      const parsed = Number(value);
      return Number.isNaN(parsed) || parsed <= 0;
    });

    if (invalidRank) {
      return NextResponse.json(
        { error: "Rankings must be positive numbers" },
        { status: 400 }
      );
    }

    // Update event status
    const { error: updateError } = await supabase
      .from("mimic_events")
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (updateError) {
      throw updateError;
    }

    // Upsert rankings
    const upsertPayload = requiredMimics.map((mimic) => ({
      event_id: id,
      mimic_name: mimic,
      rank: Number(rankings[mimic]),
      created_at: new Date().toISOString(),
    }));

    const { error: rankingError } = await supabase
      .from("mimic_event_rankings")
      .upsert(upsertPayload, { onConflict: "event_id,mimic_name" });

    if (rankingError) {
      throw rankingError;
    }

    return NextResponse.json({
      success: true,
      rankings: upsertPayload.map(({ mimic_name, rank }) => ({
        mimic_name,
        rank,
      })),
    });
  } catch (error: any) {
    console.error("[MimicEvents] Error completing event:", error);
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}
