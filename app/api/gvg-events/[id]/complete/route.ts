import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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

    return NextResponse.json({
      success: true,
      event: updatedEvent,
      results: {
        ourWins,
        opponentWins,
        ties,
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
