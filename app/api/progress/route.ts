import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get("member_id");
    const limitParam = searchParams.get("limit");

    if (!memberId) {
      return NextResponse.json(
        { error: "member_id is required" },
        { status: 400 }
      );
    }

    const parsedLimit = limitParam ? parseInt(limitParam, 10) : null;
    const limit =
      parsedLimit && !Number.isNaN(parsedLimit)
        ? Math.min(Math.max(parsedLimit, 1), 100)
        : 1;

    const supabase = await createClient();

    const { data, error } = await supabase
      .from("progress")
      .select("member_id, artifacts, updated_at, created_at")
      .eq("member_id", memberId)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      throw error;
    }

    return NextResponse.json({ progress: data || [] });
  } catch (error) {
    console.error("[progress] Error fetching:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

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
      book_progress,
      book2_progress,
      book3_progress,
      strength_1,
      strength_2,
      strength_3,
      strength_4,
      agility_1,
      agility_2,
      agility_3,
      agility_4,
      intelligence_1,
      intelligence_2,
      intelligence_3,
      intelligence_4,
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
      book_progress: parseFloat(book_progress) || 0,
      book2_progress: parseFloat(book2_progress) || 0,
      book3_progress: parseFloat(book3_progress) || 0,
      strength_1: parseInt(strength_1) || 0,
      strength_2: parseInt(strength_2) || 0,
      strength_3: parseInt(strength_3) || 0,
      strength_4: parseInt(strength_4) || 0,
      agility_1: parseInt(agility_1) || 0,
      agility_2: parseInt(agility_2) || 0,
      agility_3: parseInt(agility_3) || 0,
      agility_4: parseInt(agility_4) || 0,
      intelligence_1: parseInt(intelligence_1) || 0,
      intelligence_2: parseInt(intelligence_2) || 0,
      intelligence_3: parseInt(intelligence_3) || 0,
      intelligence_4: parseInt(intelligence_4) || 0,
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
      book_progress,
      book2_progress,
      book3_progress,
      strength_1,
      strength_2,
      strength_3,
      strength_4,
      agility_1,
      agility_2,
      agility_3,
      agility_4,
      intelligence_1,
      intelligence_2,
      intelligence_3,
      intelligence_4,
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
    const updateData: any = {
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
    };

    if (book_progress !== undefined)
      updateData.book_progress = parseFloat(book_progress);
    if (book2_progress !== undefined)
      updateData.book2_progress = parseFloat(book2_progress);
    if (book3_progress !== undefined)
      updateData.book3_progress = parseFloat(book3_progress);

    // Stats fields
    if (strength_1 !== undefined) updateData.strength_1 = parseInt(strength_1);
    if (strength_2 !== undefined) updateData.strength_2 = parseInt(strength_2);
    if (strength_3 !== undefined) updateData.strength_3 = parseInt(strength_3);
    if (strength_4 !== undefined) updateData.strength_4 = parseInt(strength_4);
    if (agility_1 !== undefined) updateData.agility_1 = parseInt(agility_1);
    if (agility_2 !== undefined) updateData.agility_2 = parseInt(agility_2);
    if (agility_3 !== undefined) updateData.agility_3 = parseInt(agility_3);
    if (agility_4 !== undefined) updateData.agility_4 = parseInt(agility_4);
    if (intelligence_1 !== undefined)
      updateData.intelligence_1 = parseInt(intelligence_1);
    if (intelligence_2 !== undefined)
      updateData.intelligence_2 = parseInt(intelligence_2);
    if (intelligence_3 !== undefined)
      updateData.intelligence_3 = parseInt(intelligence_3);
    if (intelligence_4 !== undefined)
      updateData.intelligence_4 = parseInt(intelligence_4);

    const { error } = await supabase
      .from("progress")
      .update(updateData)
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
