import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const year = searchParams.get("year");
    const month = searchParams.get("month");
    const memberId = searchParams.get("member_id");

    if (!year) {
      return NextResponse.json({ error: "Year is required" }, { status: 400 });
    }

    const supabase = await createClient();
    let query = supabase
      .from("monthly_progress")
      .select(
        `
        *,
        guild_members (
          id,
          name,
          avatar_url,
          power
        )
      `
      )
      .eq("year", parseInt(year));

    if (month) {
      query = query.eq("month", parseInt(month));
    }

    if (memberId) {
      query = query.eq("member_id", memberId);
    }

    const { data, error } = await query.order("month");

    if (error) {
      console.error("[MonthlyProgress] Error fetching:", error);
      throw error;
    }

    return NextResponse.json({ progress: data });
  } catch (error) {
    console.error("[MonthlyProgress] Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      member_id,
      year,
      month,
      journey_chapter,
      journey_stage,
      tos_level,
      ton_level,
      power,
      tomb_elf,
      tomb_human,
      tomb_horde,
      tomb_ld,
      tomb_undead,
      relics,
      book_progress,
      book2_progress,
      book3_progress,
      artifacts,
    } = body;

    if (!member_id || !year || !month) {
      return NextResponse.json(
        { error: "member_id, year, and month are required" },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Get previous month's data to validate no degradation
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;

    const { data: prevData } = await supabase
      .from("monthly_progress")
      .select("*")
      .eq("member_id", member_id)
      .eq("year", prevYear)
      .eq("month", prevMonth)
      .single();

    // Validation: ensure no degradation
    if (prevData) {
      const errors = [];

      if (journey_chapter < prevData.journey_chapter) {
        errors.push("Journey chapter cannot decrease");
      } else if (
        journey_chapter === prevData.journey_chapter &&
        journey_stage < prevData.journey_stage
      ) {
        errors.push("Journey stage cannot decrease");
      }

      if (tos_level < prevData.tos_level)
        errors.push("ToS level cannot decrease");
      if (ton_level < prevData.ton_level)
        errors.push("ToN level cannot decrease");
      if (power < prevData.power) errors.push("Power cannot decrease");

      const tombFields = [
        "tomb_elf",
        "tomb_human",
        "tomb_horde",
        "tomb_ld",
        "tomb_undead",
      ];
      tombFields.forEach((field) => {
        if (body[field] < prevData[field]) {
          errors.push(`${field} cannot decrease`);
        }
      });

      if (errors.length > 0) {
        return NextResponse.json({ error: errors.join(", ") }, { status: 400 });
      }
    }

    // Insert or update monthly progress
    const { data, error } = await supabase
      .from("monthly_progress")
      .upsert(
        {
          member_id,
          year: parseInt(year),
          month: parseInt(month),
          journey_chapter,
          journey_stage,
          tos_level,
          ton_level,
          power,
          tomb_elf,
          tomb_human,
          tomb_horde,
          tomb_ld,
          tomb_undead,
          relics,
          book_progress,
          book2_progress,
          book3_progress,
          artifacts,
        },
        {
          onConflict: "member_id,year,month",
        }
      )
      .select(
        `
        *,
        guild_members (
          id,
          name,
          avatar_url,
          power
        )
      `
      )
      .single();

    if (error) {
      console.error("[MonthlyProgress] Error upserting:", error);
      throw error;
    }

    // Update progress table
    const { error: progressError } = await supabase.from("progress").upsert(
      {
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
        agility_1: relics?.agility?.[0] || 0,
        agility_2: relics?.agility?.[1] || 0,
        agility_3: relics?.agility?.[2] || 0,
        agility_4: relics?.agility?.[3] || 0,
        intelligence_1: relics?.intelligence?.[0] || 0,
        intelligence_2: relics?.intelligence?.[1] || 0,
        intelligence_3: relics?.intelligence?.[2] || 0,
        intelligence_4: relics?.intelligence?.[3] || 0,
        strength_1: relics?.strength?.[0] || 0,
        strength_2: relics?.strength?.[1] || 0,
        strength_3: relics?.strength?.[2] || 0,
        strength_4: relics?.strength?.[3] || 0,
        book_progress,
        book2_progress,
        book3_progress,
        artifacts,
      },
      {
        onConflict: "member_id",
      }
    );

    if (progressError) {
      console.error(
        "[MonthlyProgress] Error updating progress:",
        progressError
      );
      // Don't throw, just log - monthly_progress is already saved
    }

    // Update guild_member power
    const { error: memberError } = await supabase
      .from("guild_members")
      .update({ power })
      .eq("id", member_id);

    if (memberError) {
      console.error(
        "[MonthlyProgress] Error updating member power:",
        memberError
      );
      // Don't throw, just log - monthly_progress is already saved
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("[MonthlyProgress] Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
