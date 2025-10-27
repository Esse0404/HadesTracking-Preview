"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Trash2, Save } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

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

export function EditMemberForm({ member }: { member: Member }) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  const initialProgress = member.progress[0] || {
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

  const [progress, setProgress] = useState(initialProgress)

  const handleDelete = async () => {
    setIsDeleting(true)

    try {
      const response = await fetch(`/api/members?id=${member.id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        router.push("/dashboard")
        router.refresh()
      } else {
        alert("Errore durante l'eliminazione del membro")
      }
    } catch (err) {
      alert("Errore di connessione")
    } finally {
      setIsDeleting(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setError("")
    setSuccess(false)

    try {
      const response = await fetch("/api/progress", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          member_id: member.id,
          ...progress,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(true)
        setTimeout(() => setSuccess(false), 3000)
        router.refresh()
      } else {
        setError(data.error || "Errore durante l'aggiornamento")
      }
    } catch (err) {
      setError("Errore di connessione")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card className="mx-auto max-w-3xl border-purple-500/20 bg-slate-900/50 backdrop-blur">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl text-purple-100">{member.name}</CardTitle>
            <CardDescription className="text-purple-300">Aggiorna i progressi del membro</CardDescription>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" disabled={isDeleting}>
                <Trash2 className="mr-2 h-4 w-4" />
                Elimina
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="border-purple-500/20 bg-slate-900">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-purple-100">Sei sicuro?</AlertDialogTitle>
                <AlertDialogDescription className="text-purple-300">
                  Questa azione non può essere annullata. Tutti i progressi di {member.name} verranno eliminati
                  permanentemente.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="border-purple-500/30 bg-slate-800 text-purple-100 hover:bg-slate-700">
                  Annulla
                </AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700" disabled={isDeleting}>
                  {isDeleting ? "Eliminazione..." : "Elimina"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave}>
          <Tabs defaultValue="main" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-slate-800/50">
              <TabsTrigger value="main" className="data-[state=active]:bg-purple-600">
                Principali
              </TabsTrigger>
              <TabsTrigger value="tomb" className="data-[state=active]:bg-purple-600">
                Tomb
              </TabsTrigger>
              <TabsTrigger value="mimic" className="data-[state=active]:bg-purple-600">
                Mimic
              </TabsTrigger>
            </TabsList>

            <TabsContent value="main" className="space-y-4 pt-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="journey_chapter" className="text-purple-200">
                    Journey - Capitolo (1-76)
                  </Label>
                  <Input
                    id="journey_chapter"
                    type="number"
                    min="1"
                    max="76"
                    value={progress.journey_chapter}
                    onChange={(e) =>
                      setProgress({ ...progress, journey_chapter: Number.parseInt(e.target.value) || 1 })
                    }
                    className="border-purple-500/30 bg-slate-800/50 text-purple-100"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="journey_stage" className="text-purple-200">
                    Journey - Stage (1-60)
                  </Label>
                  <Input
                    id="journey_stage"
                    type="number"
                    min="1"
                    max="60"
                    value={progress.journey_stage}
                    onChange={(e) => setProgress({ ...progress, journey_stage: Number.parseInt(e.target.value) || 1 })}
                    className="border-purple-500/30 bg-slate-800/50 text-purple-100"
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="tos_level" className="text-purple-200">
                    Tower of Souls (1-1800)
                  </Label>
                  <Input
                    id="tos_level"
                    type="number"
                    min="1"
                    max="1800"
                    value={progress.tos_level}
                    onChange={(e) => setProgress({ ...progress, tos_level: Number.parseInt(e.target.value) || 1 })}
                    className="border-purple-500/30 bg-slate-800/50 text-purple-100"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ton_level" className="text-purple-200">
                    Tower of Night (1-300)
                  </Label>
                  <Input
                    id="ton_level"
                    type="number"
                    min="1"
                    max="300"
                    value={progress.ton_level}
                    onChange={(e) => setProgress({ ...progress, ton_level: Number.parseInt(e.target.value) || 1 })}
                    className="border-purple-500/30 bg-slate-800/50 text-purple-100"
                    required
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="tomb" className="space-y-4 pt-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="tomb_elf" className="text-purple-200">
                    Tomb - Elf (1-1000)
                  </Label>
                  <Input
                    id="tomb_elf"
                    type="number"
                    min="1"
                    max="1000"
                    value={progress.tomb_elf}
                    onChange={(e) => setProgress({ ...progress, tomb_elf: Number.parseInt(e.target.value) || 1 })}
                    className="border-purple-500/30 bg-slate-800/50 text-purple-100"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tomb_human" className="text-purple-200">
                    Tomb - Human (1-1000)
                  </Label>
                  <Input
                    id="tomb_human"
                    type="number"
                    min="1"
                    max="1000"
                    value={progress.tomb_human}
                    onChange={(e) => setProgress({ ...progress, tomb_human: Number.parseInt(e.target.value) || 1 })}
                    className="border-purple-500/30 bg-slate-800/50 text-purple-100"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tomb_horde" className="text-purple-200">
                    Tomb - Horde (1-1000)
                  </Label>
                  <Input
                    id="tomb_horde"
                    type="number"
                    min="1"
                    max="1000"
                    value={progress.tomb_horde}
                    onChange={(e) => setProgress({ ...progress, tomb_horde: Number.parseInt(e.target.value) || 1 })}
                    className="border-purple-500/30 bg-slate-800/50 text-purple-100"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tomb_ld" className="text-purple-200">
                    Tomb - L/D (1-1000)
                  </Label>
                  <Input
                    id="tomb_ld"
                    type="number"
                    min="1"
                    max="1000"
                    value={progress.tomb_ld}
                    onChange={(e) => setProgress({ ...progress, tomb_ld: Number.parseInt(e.target.value) || 1 })}
                    className="border-purple-500/30 bg-slate-800/50 text-purple-100"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tomb_undead" className="text-purple-200">
                    Tomb - Undead (1-1000)
                  </Label>
                  <Input
                    id="tomb_undead"
                    type="number"
                    min="1"
                    max="1000"
                    value={progress.tomb_undead}
                    onChange={(e) => setProgress({ ...progress, tomb_undead: Number.parseInt(e.target.value) || 1 })}
                    className="border-purple-500/30 bg-slate-800/50 text-purple-100"
                    required
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="mimic" className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="mimic_score" className="text-purple-200">
                  Mimic Score (0-1,000,000,000,000)
                </Label>
                <Input
                  id="mimic_score"
                  type="number"
                  min="0"
                  max="1000000000000"
                  value={progress.mimic_score}
                  onChange={(e) => setProgress({ ...progress, mimic_score: Number.parseInt(e.target.value) || 0 })}
                  className="border-purple-500/30 bg-slate-800/50 text-purple-100"
                  required
                />
                <p className="text-xs text-purple-400">Score attuale: {progress.mimic_score.toLocaleString("it-IT")}</p>
              </div>
            </TabsContent>
          </Tabs>

          {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
          {success && <p className="mt-4 text-sm text-green-400">Progressi aggiornati con successo!</p>}

          <Button type="submit" className="mt-6 w-full bg-purple-600 hover:bg-purple-700" disabled={isSaving}>
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? "Salvataggio..." : "Salva Progressi"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
