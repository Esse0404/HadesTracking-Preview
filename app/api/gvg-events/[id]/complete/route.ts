import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    let rankValue: number | null = null;

    try {
      const body = await request.json();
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

      if (body && body.rank !== undefined && body.rank !== null) {
        const parsed = parseInt(body.rank, 10);
        if (!Number.isNaN(parsed) && parsed > 0) {
          rankValue = parsed;
        }
      }
    } catch (_err) {
      // Ignore JSON parse errors; we validate rank below
    }

    if (rankValue === null) {
      return NextResponse.json(
        { error: "Ranking position is required to complete the war" },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Get all fields for this event
    const { data: fields, error: fieldsError } = await supabase
      .from("gvg_fields")
      .select("id")
      .eq("event_id", id);

    if (fieldsError) {
      throw fieldsError;
    }

    if (!fields || fields.length === 0) {
      return NextResponse.json(
        { error: "No fields found for this event" },
        { status: 400 }
      );
    }

    const fieldIds = fields.map((f) => f.id);

    // Get all battles for all fields
    const { data: battles, error: battlesError } = await supabase
      .from("gvg_battles")
      .select("*")
      .in("field_id", fieldIds);

    if (battlesError) {
      throw battlesError;
    }

    // Calculate winners for each field and overall result
    let ourWins = 0;
    let opponentWins = 0;
    let ties = 0;

    for (const field of fields) {
      const fieldBattles =
        battles?.filter((b) => b.field_id === field.id) || [];

      const ourTotal = fieldBattles
        .filter((b) => b.our_player_id !== null)
        .reduce((sum, b) => sum + (b.stars || 0), 0);

      const opponentTotal = fieldBattles
        .filter((b) => b.opponent_index !== null)
        .reduce((sum, b) => sum + (b.stars || 0), 0);

      if (ourTotal > opponentTotal) {
        ourWins++;
      } else if (opponentTotal > ourTotal) {
        opponentWins++;
      } else {
        ties++;
      }
    }

    // Update event status to completed
    const { data: updatedEvent, error: updateError } = await supabase
      .from("gvg_events")
      .update({ status: "completed", updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (updateError) {
      throw updateError;
    }

    const { error: rankingError } = await supabase.from("gvg_rankings").upsert(
      {
        event_id: id,
        rank: rankValue,
        created_at: new Date().toISOString(),
      },
      { onConflict: "event_id" }
    );

    if (rankingError) {
      throw rankingError;
    }

    const { data: previousRanking } = await supabase
      .from("gvg_rankings")
      .select("rank, created_at")
      .neq("event_id", id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    return NextResponse.json({
      success: true,
      event: updatedEvent,
      results: {
        ourWins,
        opponentWins,
        ties,
      },
      ranking: {
        rank: rankValue,
        previousRank: previousRanking?.rank ?? null,
      },
    });
  } catch (error: any) {
    console.error("[GVG] Error completing event:", error);
    return NextResponse.json(
      { error: error.message || "Server error" },
      { status: 500 }
    );
  }
}
