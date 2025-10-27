import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const data = await request.json();

    const {
      member_id,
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
    } = data;

    const supabase = await createClient();

    // Insert new progress
    const { error } = await supabase.from("progress").insert({
      member_id,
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
      artifacts: artifacts || {},
    });

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[v0] Error creating progress:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const data = await request.json();

    const {
      member_id,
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
    } = data;

    // Validation
    if (!member_id) {
      return NextResponse.json(
        { error: "Member ID is required" },
        { status: 400 }
      );
    }

    if (journey_chapter < 1 || journey_chapter > 76) {
      return NextResponse.json(
        { error: "Journey chapter must be between 1 and 76" },
        { status: 400 }
      );
    }

    if (journey_stage < 1 || journey_stage > 60) {
      return NextResponse.json(
        { error: "Journey stage must be between 1 and 60" },
        { status: 400 }
      );
    }

    if (tos_level < 1 || tos_level > 1800) {
      return NextResponse.json(
        { error: "ToS level must be between 1 and 1800" },
        { status: 400 }
      );
    }

    if (ton_level < 1 || ton_level > 300) {
      return NextResponse.json(
        { error: "ToN level must be between 1 and 300" },
        { status: 400 }
      );
    }

    const tombLevels = [tomb_elf, tomb_human, tomb_horde, tomb_ld, tomb_undead];
    if (tombLevels.some((level) => level < 1 || level > 1000)) {
      return NextResponse.json(
        { error: "Tomb levels must be between 1 and 1000" },
        { status: 400 }
      );
    }

    const mimicScores = [
      mimic_white,
      mimic_red,
      mimic_green,
      mimic_black,
      mimic_blue,
      mimic_purple,
    ];
    if (mimicScores.some((score) => score < 0 || score > 1000000000000)) {
      return NextResponse.json(
        { error: "Mimic scores must be between 0 and 1,000,000,000,000" },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Update progress
    const { error } = await supabase
      .from("progress")
      .update({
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
        artifacts: artifacts || {},
      })
      .eq("member_id", member_id);

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[v0] Error updating progress:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
