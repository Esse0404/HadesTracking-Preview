import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { name } = await request.json()

    if (!name || name.trim().length === 0) {
      return NextResponse.json({ error: "Il nome è obbligatorio" }, { status: 400 })
    }

    const supabase = await createClient()

    // Insert new member
    const { data: member, error: memberError } = await supabase
      .from("guild_members")
      .insert({ name: name.trim() })
      .select()
      .single()

    if (memberError) {
      if (memberError.code === "23505") {
        // Unique constraint violation
        return NextResponse.json({ error: "Un membro con questo nome esiste già" }, { status: 400 })
      }
      throw memberError
    }

    // Create default progress record for the new member
    const { error: progressError } = await supabase.from("progress").insert({
      member_id: member.id,
      journey_chapter: 1,
      journey_stage: 1,
      tos_level: 1,
      ton_level: 1,
      tomb_elf: 1,
      tomb_human: 1,
      tomb_horde: 1,
      tomb_ld: 1,
      tomb_undead: 1,
      mimic_score: 0,
    })

    if (progressError) {
      throw progressError
    }

    return NextResponse.json({ success: true, member })
  } catch (error) {
    console.error("[v0] Error creating member:", error)
    return NextResponse.json({ error: "Errore del server" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const memberId = searchParams.get("id")

    if (!memberId) {
      return NextResponse.json({ error: "ID membro mancante" }, { status: 400 })
    }

    const supabase = await createClient()

    // Delete member (progress will be deleted automatically due to CASCADE)
    const { error } = await supabase.from("guild_members").delete().eq("id", memberId)

    if (error) {
      throw error
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error deleting member:", error)
    return NextResponse.json({ error: "Errore del server" }, { status: 500 })
  }
}
