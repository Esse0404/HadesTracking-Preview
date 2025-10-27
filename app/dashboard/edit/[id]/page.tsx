import { createClient } from "@/lib/supabase/server"
import { DashboardHeader } from "@/components/dashboard-header"
import { EditMemberForm } from "@/components/edit-member-form"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditMemberPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data: member, error } = await supabase
    .from("guild_members")
    .select(`
      *,
      progress (*)
    `)
    .eq("id", id)
    .single()

  if (error || !member) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <DashboardHeader />

      <main className="container mx-auto px-4 py-8">
        <Link href="/dashboard">
          <Button variant="ghost" className="mb-6 text-purple-300 hover:bg-purple-500/10 hover:text-purple-100">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Torna alla Dashboard
          </Button>
        </Link>

        <EditMemberForm member={member} />
      </main>
    </div>
  )
}
