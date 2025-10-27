import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/dashboard-header";
import { DashboardContent } from "@/components/dashboard-content";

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

export default async function DashboardPage() {
  const supabase = await createClient();

  // First fetch members
  const { data: members, error: membersError } = await supabase
    .from("guild_members")
    .select("*")
    .order("name");

  console.log("[Dashboard] Members:", members);

  if (membersError) {
    console.error("[Dashboard] Error fetching members:", membersError);
  }

  // Then fetch progress for each member
  const membersWithProgress: MemberWithProgress[] = [];

  for (const member of members || []) {
    const { data: progress, error: progressError } = await supabase
      .from("progress")
      .select("*")
      .eq("member_id", member.id)
      .single();

    console.log(`[Dashboard] Progress for ${member.name}:`, progress);

    membersWithProgress.push({
      ...member,
      progress: progress ? [progress] : null,
    });
  }

  console.log(
    "[Dashboard] Total members with progress:",
    membersWithProgress.length
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-red-900 to-slate-900">
      <DashboardHeader />
      <DashboardContent members={membersWithProgress} />
    </div>
  );
}
