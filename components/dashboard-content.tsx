"use client";

import { useState } from "react";
import { MemberCard } from "@/components/member-card";
import { MemberSearch } from "@/components/member-search";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

interface Member {
  id: string;
  name: string;
  created_at: string;
}

interface Progress {
  journey_chapter: number;
  journey_stage: number;
  tos_level: number;
  ton_level: number;
  tomb_elf: number;
  tomb_human: number;
  tomb_horde: number;
  tomb_ld: number;
  tomb_undead: number;
  mimic_white: number;
  mimic_red: number;
  mimic_green: number;
  mimic_black: number;
  mimic_blue: number;
  mimic_purple: number;
}

interface MemberWithProgress extends Member {
  progress?: Progress[] | null;
}

interface DashboardContentProps {
  members: MemberWithProgress[];
}

export function DashboardContent({ members }: DashboardContentProps) {
  const [searchQuery, setSearchQuery] = useState("");

  // Filter members based on search query
  const filteredMembers = searchQuery
    ? members.filter((member) =>
        member.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : members;

  return (
    <main className="ml-0 md:ml-64 pt-20 md:pt-8 px-4 py-8 transition-all">
      <div className="max-w-[1400px] mx-auto">
        <div className="mb-8">
          <div className="mb-4">
            <h1 className="text-3xl md:text-4xl font-bold text-slate-100">
              Guild Dashboard
            </h1>
            <p className="mt-2 text-slate-300">Guild member Progress Tracker</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <div className="flex-1 max-w-md">
              <MemberSearch onSearch={setSearchQuery} />
            </div>
            <Link href="/dashboard/add-member" className="w-full sm:w-auto">
              <Button className="cursor-pointer bg-slate-600 hover:bg-slate-700 w-full sm:w-auto">
                <Plus className="mr-2 h-4 w-4" />
                Add Member
              </Button>
            </Link>
          </div>
        </div>

        {filteredMembers.length === 0 ? (
          <div className="rounded-lg border border-red-500/20 bg-slate-900/50 p-12 text-center backdrop-blur">
            {searchQuery ? (
              <>
                <p className="text-lg text-slate-300">No members found</p>
                <p className="mt-2 text-sm text-slate-400">
                  No members match &quot;{searchQuery}&quot;
                </p>
              </>
            ) : (
              <>
                <p className="text-lg text-slate-300">No guild members yet</p>
                <p className="mt-2 text-sm text-slate-400">
                  Add the first member to start tracking progress
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredMembers.map((member) => (
              <MemberCard key={member.id} member={member} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
