import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { date_start, date_end, mimic1, mimic2, mimic3 } =
      await request.json();

    if (!date_start || !date_end || !mimic1 || !mimic2 || !mimic3) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Set all existing events to inactive
    await supabase.from("mimic_events").update({ is_active: false });

    // Insert new event
    const { data: event, error: eventError } = await supabase
      .from("mimic_events")
      .insert({
        date_start,
        date_end,
        mimic1,
        mimic2,
        mimic3,
        is_active: true,
      })
      .select()
      .single();

    if (eventError) {
      throw eventError;
    }

    return NextResponse.json({ success: true, id: event.id, event });
  } catch (error) {
    console.error("[MimicEvents] Error creating event:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get("id");

    if (eventId) {
      const { data: event, error } = await supabase
        .from("mimic_events")
        .select("*")
        .eq("id", eventId)
        .single();

      if (error) {
        throw error;
      }

      return NextResponse.json({ event });
    }

    const { data: events, error } = await supabase
      .from("mimic_events")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    return NextResponse.json({ events });
  } catch (error) {
    console.error("[MimicEvents] Error fetching events:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get("id");

    if (!eventId) {
      return NextResponse.json(
        { error: "Event ID is required" },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Delete all scores associated with this event first
    const { error: scoresError } = await supabase
      .from("mimic_event_scores")
      .delete()
      .eq("event_id", eventId);

    if (scoresError) {
      console.error("[MimicEvents] Error deleting scores:", scoresError);
      throw scoresError;
    }

    // Delete the event
    const { error: eventError } = await supabase
      .from("mimic_events")
      .delete()
      .eq("id", eventId);

    if (eventError) {
      throw eventError;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[MimicEvents] Error deleting event:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
