import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();

    const { data: fields, error } = await supabase
      .from("gvg_fields")
      .select("*")
      .eq("event_id", id)
      .order("field_number");

    if (error) {
      throw error;
    }

    return NextResponse.json({ fields: fields || [] });
  } catch (error) {
    console.error("[GVG] Error fetching fields:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
