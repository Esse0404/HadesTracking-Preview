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

export default async function MonthlyProgressPage() {
  const supabase = await createClient();

  // Get current year and all members
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const { data: members } = await supabase
    .from("guild_members")
    .select("*")
    .order("name");

  const memberIds = (members || []).map((member) => member.id);
  let baselineArtifacts: Record<string, Record<string, number>> = {};

  if (memberIds.length > 0) {
    const { data: progressRows } = await supabase
      .from("progress")
      .select("member_id, artifacts")
      .in("member_id", memberIds);

    if (progressRows) {
      progressRows.forEach((row) => {
        baselineArtifacts[row.member_id] =
          (row.artifacts as Record<string, number>) || {};
      });
    }
  }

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
          baselineArtifacts={baselineArtifacts}
        />
      </div>
    </div>
  );
}
