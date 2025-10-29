import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { getFieldDisplayName } from "@/lib/gvg-field-names";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    const supabase = await createClient();

    if (id) {
      // Get single event
      const { data: event, error } = await supabase
        .from("gvg_events")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        throw error;
      }

      return NextResponse.json({ event });
    } else {
      // Get all events
      const { data: events, error } = await supabase
        .from("gvg_events")
        .select("*")
        .order("date", { ascending: false });

      if (error) {
        throw error;
      }

      return NextResponse.json({ events: events || [] });
    }
  } catch (error) {
    console.error("[GVG] Error fetching events:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { date, fields, opponent_team_name } = body;

    if (!date) {
      return NextResponse.json({ error: "Date is required" }, { status: 400 });
    }

    // opponent_team_name is optional for backward compatibility
    // If not provided, we'll use null (can be updated later)
    const normalizedOpponentName = opponent_team_name?.trim()
      ? opponent_team_name.trim().toLowerCase()
      : null;

    if (!fields || !Array.isArray(fields) || fields.length !== 5) {
      return NextResponse.json(
        { error: "Exactly 5 fields are required" },
        { status: 400 }
      );
    }

    // Validate each field has 4 players
    for (let i = 0; i < fields.length; i++) {
      const field = fields[i];
      if (
        !field.our_player_ids ||
        !Array.isArray(field.our_player_ids) ||
        field.our_player_ids.length !== 4
      ) {
        return NextResponse.json(
          {
            error: `${getFieldDisplayName(
              i + 1
            )} Battlefield must have exactly 4 players`,
          },
          { status: 400 }
        );
      }
      if (
        !field.opponent_names ||
        !Array.isArray(field.opponent_names) ||
        field.opponent_names.length !== 4
      ) {
        return NextResponse.json(
          {
            error: `${getFieldDisplayName(
              i + 1
            )} Battlefield must have exactly 4 opponents`,
          },
          { status: 400 }
        );
      }
    }

    // Check that each player is only selected once across all fields
    const allPlayerIds: string[] = [];
    for (const field of fields) {
      for (const playerId of field.our_player_ids) {
        if (allPlayerIds.includes(playerId)) {
          return NextResponse.json(
            { error: "Each player can only be assigned to one field" },
            { status: 400 }
          );
        }
        allPlayerIds.push(playerId);
      }
    }

    const supabase = await createClient();

    // Check if an event already exists for this date
    const { data: existingEvent } = await supabase
      .from("gvg_events")
      .select("id")
      .eq("date", date)
      .single();

    if (existingEvent) {
      return NextResponse.json(
        { error: "A war already exists for this date. Only one war per day is allowed." },
        { status: 400 }
      );
    }

    // Create event
    const insertData: any = {
      date,
      status: "active",
    };
    
    // Only add opponent_team_name if provided and column exists
    if (normalizedOpponentName) {
      insertData.opponent_team_name = normalizedOpponentName;
    }
    
    const { data: event, error: eventError } = await supabase
      .from("gvg_events")
      .insert(insertData)
      .select()
      .single();

    if (eventError) {
      if (eventError.code === "23505") {
        return NextResponse.json(
          { error: "An event already exists for this date" },
          { status: 400 }
        );
      }
      throw eventError;
    }

    // Create fields
    const fieldsToInsert = fields.map((field: any, index: number) => ({
      event_id: event.id,
      field_number: index + 1,
      our_player_ids: field.our_player_ids,
      opponent_names: field.opponent_names,
    }));

    const { error: fieldsError } = await supabase
      .from("gvg_fields")
      .insert(fieldsToInsert);

    if (fieldsError) {
      // Rollback: delete the event if fields insertion fails
      await supabase.from("gvg_events").delete().eq("id", event.id);
      throw fieldsError;
    }

    return NextResponse.json({ success: true, id: event.id, event });
  } catch (error: any) {
    console.error("[GVG] Error creating event:", error);
    return NextResponse.json(
      { error: error.message || "Server error" },
      { status: 500 }
    );
  }
}
