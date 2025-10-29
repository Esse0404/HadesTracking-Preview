import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/dashboard-header";
import { DashboardContent } from "@/components/dashboard-content";
import Image from "next/image";

interface Member {
  id: string;
  name: string;
  power?: number;
  avatar_url?: string | null;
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

export default async function DashboardPage() {
  const supabase = await createClient();

  // Fetch members and all progress in parallel
  const [membersResult, progressResult] = await Promise.all([
    supabase.from("guild_members").select("*").order("name"),
    supabase.from("progress").select("*"),
  ]);

  const { data: members, error: membersError } = membersResult;
  const { data: allProgress, error: progressError } = progressResult;

  console.log("[Dashboard] Members:", members);
  console.log("[Dashboard] All progress:", allProgress);

  if (membersError) {
    console.error("[Dashboard] Error fetching members:", {
      message: membersError.message,
      details: membersError.details,
      hint: membersError.hint,
      code: membersError.code,
    });
  }

  if (progressError) {
    console.error("[Dashboard] Error fetching progress:", {
      message: progressError.message,
      details: progressError.details,
      hint: progressError.hint,
      code: progressError.code,
    });
  }

  // Join progress to members in memory (no N+1 queries!)
  const membersWithProgress: MemberWithProgress[] = (members || []).map(
    (member) => {
      const progress = (allProgress || []).filter(
        (p) => p.member_id === member.id
      );
      return {
        ...member,
        progress: progress.length > 0 ? progress : null,
      };
    }
  );

  console.log(
    "[Dashboard] Total members with progress:",
    membersWithProgress.length
  );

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
        <DashboardContent members={membersWithProgress} />
      </div>
    </div>
  );
}
