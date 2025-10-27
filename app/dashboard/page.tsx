import { createClient } from "@/lib/supabase/server"
import { DashboardHeader } from "@/components/dashboard-header"
import { MemberCard } from "@/components/member-card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Plus } from "lucide-react"

interface Member {
  id: string
  name: string
  created_at: string
}

interface Progress {
  journey_chapter: number
  journey_stage: number
  tos_level: number
  ton_level: number
  tomb_elf: number
  tomb_human: number
  tomb_horde: number
  tomb_ld: number
  tomb_undead: number
  mimic_score: number
}

interface MemberWithProgress extends Member {
  progress: Progress[]
}

export default async function DashboardPage() {
  const supabase = await createClient()

  // Fetch all members with their progress
  const { data: members, error } = await supabase
    .from("guild_members")
    .select(`
      *,
      progress (*)
    `)
    .order("name")

  if (error) {
    console.error("[v0] Error fetching members:", error)
  }

  const membersWithProgress = (members || []) as MemberWithProgress[]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <DashboardHeader />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-purple-100">Guild Dashboard</h1>
            <p className="mt-2 text-purple-300">Traccia i progressi dei membri della gilda</p>
          </div>
          <Link href="/dashboard/add-member">
            <Button className="bg-purple-600 hover:bg-purple-700">
              <Plus className="mr-2 h-4 w-4" />
              Aggiungi Membro
            </Button>
          </Link>
        </div>

        {membersWithProgress.length === 0 ? (
          <div className="rounded-lg border border-purple-500/20 bg-slate-900/50 p-12 text-center backdrop-blur">
            <p className="text-lg text-purple-300">Nessun membro nella gilda</p>
            <p className="mt-2 text-sm text-purple-400">
              Aggiungi il primo membro per iniziare a tracciare i progressi
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {membersWithProgress.map((member) => (
              <MemberCard key={member.id} member={member} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
