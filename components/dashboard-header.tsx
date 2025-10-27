"use client"

import { Swords } from "lucide-react"

export function DashboardHeader() {
  return (
    <header className="border-b border-purple-500/20 bg-slate-900/50 backdrop-blur">
      <div className="container mx-auto flex items-center justify-between px-4 py-4">
        <div className="flex items-center gap-2">
          <Swords className="h-6 w-6 text-purple-400" />
          <span className="text-xl font-bold text-purple-100">Souls Guild Tracker</span>
        </div>
      </div>
    </header>
  )
}
