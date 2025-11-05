import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const supabase = await createClient();

    const { data: members, error } = await supabase
      .from("guild_members")
      .select("id, name, power, avatar_url, created_at")
      .order("name");

    if (error) {
      throw error;
    }

    return NextResponse.json({ members });
  } catch (error) {
    console.error("[v0] Error fetching members:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const {
      name,
      power,
      avatar_url,
      journey_chapter,
      journey_stage,
      tos_level,
      ton_level,
      tomb_elf,
      tomb_human,
      tomb_horde,
      tomb_ld,
      tomb_undead,
      mimic_white,
      mimic_red,
      mimic_green,
      mimic_black,
      mimic_blue,
      mimic_purple,
      artifacts,
    } = await request.json();

    if (!name || name.trim().length === 0) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const supabase = await createClient();

    // Insert new member
    const { data: member, error: memberError } = await supabase
      .from("guild_members")
      .insert({
        name: name.trim(),
        power: power || 0,
        avatar_url: avatar_url || null,
      })
      .select()
      .single();

    if (memberError) {
      if (memberError.code === "23505") {
        // Unique constraint violation
        return NextResponse.json(
          { error: "A member with this name already exists" },
          { status: 400 }
        );
      }
      throw memberError;
    }

    // Create progress with provided values or defaults
    const { error: progressError } = await supabase.from("progress").insert({
      member_id: member.id,
      journey_chapter: journey_chapter || 1,
      journey_stage: journey_stage || 1,
      tos_level: tos_level || 1,
      ton_level: ton_level || 1,
      tomb_elf: tomb_elf || 1,
      tomb_human: tomb_human || 1,
      tomb_horde: tomb_horde || 1,
      tomb_ld: tomb_ld || 1,
      tomb_undead: tomb_undead || 1,
      mimic_white: mimic_white || 0,
      mimic_red: mimic_red || 0,
      mimic_green: mimic_green || 0,
      mimic_black: mimic_black || 0,
      mimic_blue: mimic_blue || 0,
      mimic_purple: mimic_purple || 0,
      artifacts: artifacts || {},
    });

    if (progressError) {
      throw progressError;
    }

    return NextResponse.json({ success: true, id: member.id, member });
  } catch (error) {
    console.error("[v0] Error creating member:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const data = await request.json();
    const { id, name, power } = data;

    if (!id) {
      return NextResponse.json(
        { error: "Member ID is required" },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    const updateData: any = {};
    if (name !== undefined) updateData.name = name.trim();
    if (power !== undefined) updateData.power = power;
    if (data.avatar_url !== undefined) updateData.avatar_url = data.avatar_url;

    const { error } = await supabase
      .from("guild_members")
      .update(updateData)
      .eq("id", id);

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[v0] Error updating member:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get("id");
    const body = await request.json();
    const { password } = body;

    if (!memberId) {
      return NextResponse.json(
        { error: "Member ID is required" },
        { status: 400 }
      );
    }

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

    const supabase = await createClient();

    // Delete member (progress will be deleted automatically due to CASCADE)
    const { error } = await supabase
      .from("guild_members")
      .delete()
      .eq("id", memberId);

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[v0] Error deleting member:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
