import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/dashboard-header";
import { MonthlyProgressContent } from "@/components/monthly-progress-content";
import Image from "next/image";

interface Member {
  id: string;
  name: string;
  avatar_url?: string | null;
  power?: number;
}

interface MonthlyProgress {
  id: string;
  member_id: string;
  year: number;
  month: number;
  journey_chapter: number;
  journey_stage: number;
  tos_level: number;
  ton_level: number;
  power: number;
  tomb_elf: number;
  tomb_human: number;
  tomb_horde: number;
  tomb_ld: number;
  tomb_undead: number;
  relics: {
    agility: number[];
    intelligence: number[];
    strength: number[];
  };
  guild_members: Member;
}

export default async function MonthlyProgressPage() {
  const supabase = await createClient();

  // Get current year and all members
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const { data: members } = await supabase
    .from("guild_members")
    .select("*")
    .order("name");

  return (
    <div className="min-h-screen relative">
      {/* Background Image */}
      <div className="fixed inset-0 z-0">
        <Image
          src="/assetsoul/hadesbg.webp"
          alt="Hades Background"
          fill
          className="object-cover"
          priority
        />
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-slate-900/95"></div>
      </div>

      {/* Content */}
      <div className="relative z-10">
        <DashboardHeader />
        <MonthlyProgressContent
          members={members || []}
          currentYear={currentYear}
          currentMonth={currentMonth}
        />
      </div>
    </div>
  );
}
