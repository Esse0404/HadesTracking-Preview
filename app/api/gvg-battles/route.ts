import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const fieldIdsParam = searchParams.get("field_ids");

    if (!fieldIdsParam) {
      return NextResponse.json(
        { error: "field_ids parameter is required" },
        { status: 400 }
      );
    }

    const fieldIds = fieldIdsParam.split(",").filter((id) => id);

    if (fieldIds.length === 0) {
      return NextResponse.json({ battles: [] });
    }

    const supabase = await createClient();

    const { data: battles, error } = await supabase
      .from("gvg_battles")
      .select("*")
      .in("field_id", fieldIds);

    if (error) {
      throw error;
    }

    return NextResponse.json({ battles: battles || [] });
  } catch (error) {
    console.error("[GVG] Error fetching battles:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { field_id, our_player_id, opponent_index, stars } = body;


    if (field_id === undefined || stars === undefined) {
      return NextResponse.json(
        { error: "field_id and stars are required" },
        { status: 400 }
      );
    }

    // Normalize values: convert empty strings to null, undefined to null
    const normalizedOurPlayerId =
      our_player_id && our_player_id !== "" && our_player_id !== "null"
        ? our_player_id
        : null;
    const normalizedOpponentIndex =
      opponent_index !== undefined &&
      opponent_index !== null &&
      opponent_index !== "null" &&
      !(typeof opponent_index === "string" && opponent_index.trim() === "")
        ? opponent_index
        : null;


    // Either our_player_id OR opponent_index must be set, but not both
    if (!normalizedOurPlayerId && normalizedOpponentIndex === null) {
      return NextResponse.json(
        { error: "Either our_player_id or opponent_index must be provided" },
        { status: 400 }
      );
    }

    if (normalizedOurPlayerId && normalizedOpponentIndex !== null) {
      return NextResponse.json(
        { error: "Cannot set both our_player_id and opponent_index" },
        { status: 400 }
      );
    }

    if (stars < 0 || stars > 4) {
      return NextResponse.json(
        { error: "Stars must be between 0 and 4" },
        { status: 400 }
      );
    }

    if (normalizedOpponentIndex !== null) {
      if (normalizedOpponentIndex < 0 || normalizedOpponentIndex > 3) {
        return NextResponse.json(
          { error: "Opponent index must be between 0 and 3" },
          { status: 400 }
        );
      }
    }

    const supabase = await createClient();

    // First, try to find existing battle
    // Need to handle null values properly - use OR conditions
    let query;
    if (normalizedOurPlayerId) {
      // For our players: field_id matches AND our_player_id matches AND opponent_index IS NULL
      query = supabase
        .from("gvg_battles")
        .select("*")
        .eq("field_id", field_id)
        .eq("our_player_id", normalizedOurPlayerId)
        .is("opponent_index", null);
    } else if (normalizedOpponentIndex !== null) {
      // For opponents: field_id matches AND our_player_id IS NULL AND opponent_index matches
      query = supabase
        .from("gvg_battles")
        .select("*")
        .eq("field_id", field_id)
        .is("our_player_id", null)
        .eq("opponent_index", normalizedOpponentIndex);
    } else {
      throw new Error("Either our_player_id or opponent_index must be provided");
    }

    const { data: existingBattles, error: queryError } = await query;

    if (queryError) {
      throw queryError;
    }

    let battle;
    if (existingBattles && existingBattles.length > 0) {
      // If multiple battles exist (shouldn't happen, but handle it), delete duplicates and keep the first one
      if (existingBattles.length > 1) {
        const idsToDelete = existingBattles.slice(1).map((b) => b.id);
        await supabase
          .from("gvg_battles")
          .delete()
          .in("id", idsToDelete);
      }

      // Update existing battle (should only be one now)
      const existingBattle = existingBattles[0];
      const { data: updatedBattle, error: updateError } = await supabase
        .from("gvg_battles")
        .update({
          stars,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingBattle.id)
        .select()
        .single();

      if (updateError) {
        throw updateError;
      }
      battle = updatedBattle;
    } else {
      // Insert new battle only if none exists
      const { data: newBattle, error: insertError } = await supabase
        .from("gvg_battles")
        .insert({
          field_id,
          our_player_id: normalizedOurPlayerId,
          opponent_index: normalizedOpponentIndex,
          stars,
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (insertError) {
        throw insertError;
      }
      battle = newBattle;
    }

    return NextResponse.json({ success: true, battle });
  } catch (error: any) {
    console.error("[GVG] Error saving battle:", error);
    return NextResponse.json(
      { error: error.message || "Server error" },
      { status: 500 }
    );
  }
}
