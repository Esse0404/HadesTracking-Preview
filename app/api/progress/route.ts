import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function PUT(request: Request) {
  try {
    const data = await request.json()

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
      mimic_score,
    } = data

    // Validation
    if (!member_id) {
      return NextResponse.json({ error: "ID membro mancante" }, { status: 400 })
    }

    if (journey_chapter < 1 || journey_chapter > 76) {
      return NextResponse.json({ error: "Journey capitolo deve essere tra 1 e 76" }, { status: 400 })
    }

    if (journey_stage < 1 || journey_stage > 60) {
      return NextResponse.json({ error: "Journey stage deve essere tra 1 e 60" }, { status: 400 })
    }

    if (tos_level < 1 || tos_level > 1800) {
      return NextResponse.json({ error: "ToS level deve essere tra 1 e 1800" }, { status: 400 })
    }

    if (ton_level < 1 || ton_level > 300) {
      return NextResponse.json({ error: "ToN level deve essere tra 1 e 300" }, { status: 400 })
    }

    const tombLevels = [tomb_elf, tomb_human, tomb_horde, tomb_ld, tomb_undead]
    if (tombLevels.some((level) => level < 1 || level > 1000)) {
      return NextResponse.json({ error: "Tomb levels devono essere tra 1 e 1000" }, { status: 400 })
    }

    if (mimic_score < 0 || mimic_score > 1000000000000) {
      return NextResponse.json({ error: "Mimic score deve essere tra 0 e 1,000,000,000,000" }, { status: 400 })
    }

    const supabase = await createClient()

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
        mimic_score,
      })
      .eq("member_id", member_id)

    if (error) {
      throw error
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error updating progress:", error)
    return NextResponse.json({ error: "Errore del server" }, { status: 500 })
  }
}
