import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Edit, TrendingUp } from "lucide-react"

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

interface Member {
  id: string
  name: string
  progress: Progress[]
}

export function MemberCard({ member }: { member: Member }) {
  const progress = member.progress[0] || {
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
  }

  const formatNumber = (num: number) => {
    if (num >= 1000000000) return `${(num / 1000000000).toFixed(2)}B`
    if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(2)}K`
    return num.toString()
  }

  return (
    <Card className="border-purple-500/20 bg-slate-900/50 backdrop-blur transition-all hover:border-purple-500/40">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl text-purple-100">{member.name}</CardTitle>
          <Link href={`/dashboard/edit/${member.id}`}>
            <Button size="sm" variant="ghost" className="text-purple-300 hover:bg-purple-500/10 hover:text-purple-100">
              <Edit className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-purple-300">Journey</span>
            <Badge variant="secondary" className="bg-purple-500/20 text-purple-100">
              {progress.journey_chapter}-{progress.journey_stage}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-purple-300">Tower of Souls</span>
            <Badge variant="secondary" className="bg-purple-500/20 text-purple-100">
              {progress.tos_level}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-purple-300">Tower of Night</span>
            <Badge variant="secondary" className="bg-purple-500/20 text-purple-100">
              {progress.ton_level}
            </Badge>
          </div>
        </div>

        <div className="space-y-2 border-t border-purple-500/20 pt-4">
          <p className="text-xs font-semibold uppercase text-purple-400">Tomb Progress</p>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-purple-300">Elf</span>
              <span className="text-purple-100">{progress.tomb_elf}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-purple-300">Human</span>
              <span className="text-purple-100">{progress.tomb_human}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-purple-300">Horde</span>
              <span className="text-purple-100">{progress.tomb_horde}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-purple-300">L/D</span>
              <span className="text-purple-100">{progress.tomb_ld}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-purple-300">Undead</span>
              <span className="text-purple-100">{progress.tomb_undead}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-purple-500/20 pt-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-purple-400" />
            <span className="text-sm text-purple-300">Mimic Score</span>
          </div>
          <span className="text-lg font-bold text-purple-100">{formatNumber(progress.mimic_score)}</span>
        </div>
      </CardContent>
    </Card>
  )
}
