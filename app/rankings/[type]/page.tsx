import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/dashboard-header";
import Link from "next/link";
import Image from "next/image";

// Helper function to determine tier based on position (1-indexed)
function getTierForPosition(position: number) {
  if (position <= 3) return "master";
  if (position <= 10) return "diamond";
  if (position <= 19) return "plat";
  if (position <= 29) return "gold";
  if (position <= 37) return "silver";
  return "bronze";
}

interface Member {
  id: string;
  name: string;
  created_at: string;
}

interface Progress {
  id: string;
  member_id: string;
  journey_chapter: number;
  journey_stage: number;
  tos_level: number;
  ton_level: number;
  updated_at: string;
  artifacts?: Record<string, number>;
}

interface MemberWithProgress extends Member {
  progress: Progress | null | Progress[];
}

export default async function RankingPage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const supabase = await createClient();
  const { type } = await params;

  const { data: members, error } = await supabase
    .from("guild_members")
    .select(
      `
      *,
      progress (*)
    `
    )
    .order("name");

  if (error) {
    console.error("[Rankings] Error fetching members:", error);
  }

  const membersWithProgress = (members || []) as MemberWithProgress[];

  const getProgress = (member: MemberWithProgress): Progress => {
    const progress = member.progress;

    // If progress is an array, take the first element
    const progressData = Array.isArray(progress) ? progress[0] : progress;

    return (
      progressData || {
        id: "",
        member_id: member.id,
        journey_chapter: 1,
        journey_stage: 1,
        tos_level: 1,
        ton_level: 1,
        updated_at: "",
      }
    );
  };

  // Get ranking based on type
  let ranking: Array<{ member: Member; progress: Progress; value: number }> =
    [];
  let title = "";
  let subtitle = "";

  if (type === "journey") {
    ranking = [...membersWithProgress]
      .map((m) => ({
        member: m,
        progress: getProgress(m),
        value: 0,
      }))
      .sort((a, b) => {
        if (a.progress.journey_chapter !== b.progress.journey_chapter) {
          return b.progress.journey_chapter - a.progress.journey_chapter;
        }
        return b.progress.journey_stage - a.progress.journey_stage;
      })
      .map((item) => ({
        ...item,
        value: 0,
      }));
    title = "Journey";
    subtitle = "Chapter & Stage";
  } else if (type === "tos") {
    ranking = [...membersWithProgress]
      .map((m) => ({
        member: m,
        progress: getProgress(m),
        value: getProgress(m).tos_level,
      }))
      .sort((a, b) => b.value - a.value);
    title = "Tower of Souls";
    subtitle = "Level Rankings";
  } else if (type === "ton") {
    ranking = [...membersWithProgress]
      .map((m) => ({
        member: m,
        progress: getProgress(m),
        value: getProgress(m).ton_level,
      }))
      .sort((a, b) => b.value - a.value);
    title = "Tower of Night";
    subtitle = "Level Rankings";
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-red-900 to-slate-900">
      <DashboardHeader />

      <main className="ml-64 container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link
            href="/rankings"
            className="mb-4 inline-flex items-center text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            ← Back to Rankings
          </Link>
          <h1 className="text-4xl font-bold text-slate-100">{title}</h1>
          <p className="mt-2 text-slate-300">{subtitle}</p>
        </div>

        <div className="space-y-3">
          {ranking.map((item, index) => {
            const position = index + 1;
            const tier = getTierForPosition(position);

            return (
              <div
                key={item.member.id}
                className="flex items-center gap-4 rounded-lg border border-slate-700 bg-slate-900/50 p-4 backdrop-blur hover:bg-slate-800/50 transition-colors"
              >
                <Image
                  src={`/assetsoul/${tier}.webp`}
                  alt={tier}
                  width={56}
                  height={56}
                  className="rounded-lg"
                />
                <span className="text-xl font-bold text-slate-400 w-12 text-right">
                  #{position}
                </span>
                <div className="text-lg font-bold text-slate-100 flex-1 flex items-center gap-2">
                  <span>{item.member.name}</span>
                  {item.progress.artifacts &&
                    Object.keys(item.progress.artifacts).length > 0 && (
                      <>
                        <span className="text-slate-400">-</span>
                        <div className="flex items-center gap-1">
                          {Object.entries(item.progress.artifacts)
                            .filter(([_, count]) => count > 0)
                            .map(([artifact, count]) => (
                              <div
                                key={artifact}
                                className="flex items-center gap-1"
                              >
                                <Image
                                  src={`/assetsoul/artifact/${artifact}.webp`}
                                  alt={artifact}
                                  width={24}
                                  height={24}
                                  className="rounded"
                                />
                                {count > 1 && (
                                  <span className="text-xs text-slate-400">
                                    x{count}
                                  </span>
                                )}
                              </div>
                            ))}
                        </div>
                      </>
                    )}
                </div>
                {type === "journey" ? (
                  <span className="text-2xl font-bold text-slate-100">
                    {item.progress.journey_chapter}-
                    {item.progress.journey_stage}
                  </span>
                ) : (
                  <span className="text-2xl font-bold text-slate-100">
                    {item.value}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
