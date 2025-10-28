import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/dashboard-header";
import Link from "next/link";
import Image from "next/image";
import BackgroundImage from "next/image";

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
  power?: number;
  avatar_url?: string | null;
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
    <div className="min-h-screen relative">
      {/* Background Image */}
      <div className="fixed inset-0 z-0">
        <BackgroundImage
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

        <main className="ml-0 md:ml-64 pt-20 md:pt-8 px-4 py-8 transition-all">
          <div className="max-w-[1400px] mx-auto">
            <div className="mb-8">
              <Link
                href="/rankings"
                className="mb-4 inline-flex items-center text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                ← Back to Rankings
              </Link>
              <h1 className="text-3xl md:text-4xl font-bold text-slate-100">
                {title}
              </h1>
              <p className="mt-2 text-slate-300">{subtitle}</p>
            </div>

            <div className="space-y-3">
              {ranking.map((item, index) => {
                const position = index + 1;
                const tier = getTierForPosition(position);

                return (
                  <div
                    key={item.member.id}
                    className="flex items-start gap-2 md:items-center md:gap-4 rounded-lg border border-slate-700 bg-slate-900/50 p-3 md:p-4 backdrop-blur hover:bg-slate-800/50 transition-colors"
                  >
                    <Image
                      src={`/assetsoul/${tier}.webp`}
                      alt={tier}
                      width={40}
                      height={40}
                      className="rounded-lg md:w-14 md:h-14"
                    />
                    <span className="text-base md:text-xl font-bold text-slate-400 w-8 md:w-12 text-right pt-1">
                      #{position}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1 md:gap-2 flex-wrap">
                        {item.member.avatar_url && (
                          <Image
                            src={item.member.avatar_url}
                            alt={item.member.name}
                            width={32}
                            height={32}
                            className="rounded-full border border-slate-600 w-6 h-6 md:w-8 md:h-8"
                          />
                        )}
                        <span className="text-sm md:text-lg font-bold text-slate-100">
                          {item.member.name}
                        </span>
                        {item.progress.artifacts &&
                          Object.keys(item.progress.artifacts).length > 0 && (
                            <div className="flex items-center gap-1 flex-wrap md:flex-nowrap">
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
                                      width={20}
                                      height={20}
                                      className="rounded md:w-6 md:h-6"
                                    />
                                    {count > 1 && (
                                      <span className="text-xs text-slate-400">
                                        x{count}
                                      </span>
                                    )}
                                  </div>
                                ))}
                            </div>
                          )}
                      </div>
                    </div>
                    {type === "journey" ? (
                      <span className="text-base md:text-2xl font-bold text-slate-100 whitespace-nowrap pt-1">
                        {item.progress.journey_chapter}-
                        {item.progress.journey_stage}
                      </span>
                    ) : (
                      <span className="text-base md:text-2xl font-bold text-slate-100 whitespace-nowrap pt-1">
                        {item.value}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
