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

    console.log("[GVG] Received battle data:", {
      field_id,
      our_player_id,
      opponent_index,
      stars,
    });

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

    console.log("[GVG] Normalized values:", {
      normalizedOurPlayerId,
      normalizedOpponentIndex,
    });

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

    // Upsert battle (insert or update if exists)
    const { data: battle, error } = await supabase
      .from("gvg_battles")
      .upsert(
        {
          field_id,
          our_player_id: normalizedOurPlayerId,
          opponent_index: normalizedOpponentIndex,
          stars,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "field_id,our_player_id,opponent_index",
        }
      )
      .select()
      .single();

    if (error) {
      throw error;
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
