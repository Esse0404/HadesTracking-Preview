import Link from "next/link";
import Image from "next/image";
import { DashboardHeader } from "@/components/dashboard-header";
import BackgroundImage from "next/image";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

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
  mimic_white: number;
  mimic_red: number;
  mimic_green: number;
  mimic_black: number;
  mimic_blue: number;
  mimic_purple: number;
  updated_at: string;
}

interface MemberWithProgress extends Member {
  progress: Progress | null | Progress[];
}

export default async function RankingsPage() {
  const supabase = await createClient();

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
    const progressData = Array.isArray(progress) ? progress[0] : progress;

    return (
      progressData || {
        id: "",
        member_id: member.id,
        journey_chapter: 1,
        journey_stage: 1,
        tos_level: 1,
        ton_level: 1,
        mimic_white: 0,
        mimic_red: 0,
        mimic_green: 0,
        mimic_black: 0,
        mimic_blue: 0,
        mimic_purple: 0,
        updated_at: "",
      }
    );
  };

  // Top 3 Journey
  const journeyTop3 = [...membersWithProgress]
    .map((m) => ({
      member: m,
      progress: getProgress(m),
    }))
    .sort((a, b) => {
      if (a.progress.journey_chapter !== b.progress.journey_chapter) {
        return b.progress.journey_chapter - a.progress.journey_chapter;
      }
      return b.progress.journey_stage - a.progress.journey_stage;
    })
    .slice(0, 3);

  // Top 3 ToS
  const tosTop3 = [...membersWithProgress]
    .map((m) => ({
      member: m,
      level: getProgress(m).tos_level,
    }))
    .sort((a, b) => b.level - a.level)
    .slice(0, 3);

  // Top 3 ToN
  const tonTop3 = [...membersWithProgress]
    .map((m) => ({
      member: m,
      level: getProgress(m).ton_level,
    }))
    .sort((a, b) => b.level - a.level)
    .slice(0, 3);

  // Bottom 3 Journey - Calculate full ranking to get actual position
  const journeyBottom3 = (() => {
    const sorted = [...membersWithProgress]
      .map((m) => ({
        member: m,
        progress: getProgress(m),
      }))
      .sort((a, b) => {
        if (a.progress.journey_chapter !== b.progress.journey_chapter) {
          return a.progress.journey_chapter - b.progress.journey_chapter;
        }
        return a.progress.journey_stage - b.progress.journey_stage;
      });

    const totalMembers = sorted.length;

    // Take first 3 (worst ones) and calculate their actual position in descending ranking
    const worst3 = sorted.slice(0, 3);

    // Reverse them to show worst at bottom, with their actual ranks
    return worst3
      .map((item, index) => ({
        ...item,
        rank: totalMembers - index, // e.g., if 35 members: 35, 34, 33
      }))
      .reverse();
  })();

  // Bottom 3 ToS - Calculate full ranking to get actual position
  const tosBottom3 = (() => {
    const sorted = [...membersWithProgress]
      .map((m) => ({
        member: m,
        level: getProgress(m).tos_level,
      }))
      .sort((a, b) => a.level - b.level);

    const totalMembers = sorted.length;

    // Take first 3 (worst ones) and calculate their actual position in descending ranking
    const worst3 = sorted.slice(0, 3);

    // Reverse them to show worst at bottom, with their actual ranks
    return worst3
      .map((item, index) => ({
        ...item,
        rank: totalMembers - index, // e.g., if 35 members: 35, 34, 33
      }))
      .reverse();
  })();

  // Bottom 3 ToN - Calculate full ranking to get actual position
  const tonBottom3 = (() => {
    const sorted = [...membersWithProgress]
      .map((m) => ({
        member: m,
        level: getProgress(m).ton_level,
      }))
      .sort((a, b) => a.level - b.level);

    const totalMembers = sorted.length;

    // Take first 3 (worst ones) and calculate their actual position in descending ranking
    const worst3 = sorted.slice(0, 3);

    // Reverse them to show worst at bottom, with their actual ranks
    return worst3
      .map((item, index) => ({
        ...item,
        rank: totalMembers - index, // e.g., if 35 members: 35, 34, 33
      }))
      .reverse();
  })();

  // Top 1 per ogni mimic color in ordine specifico
  const mimicColorsOrder = [
    ["white", "red"],
    ["green", "black"],
    ["blue", "purple"],
  ];
  const mimicTop1 = mimicColorsOrder.flat().map((color) => {
    const ranking = [...membersWithProgress]
      .map((m) => ({
        member: m,
        score: getProgress(m)[`mimic_${color}` as keyof Progress] as number,
      }))
      .sort((a, b) => b.score - a.score)[0];

    return {
      color,
      ...ranking,
    };
  });

  const formatNumber = (num: number) => {
    if (num >= 1000000000) return `${(num / 1000000000).toFixed(2)}B`;
    if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(2)}K`;
    return num.toString();
  };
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
          <div className="max-w-[1800px] mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-slate-100">
                Guild Rankings
              </h1>
              <p className="mt-2 text-slate-300">
                Compare member progress across all game modes
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Left Column - Navigation Cards */}
              <div className="space-y-6">
                {/* Main Rankings Card */}
                <Card className="border-red-500/30 bg-slate-900/50 backdrop-blur">
                  <CardHeader>
                    <CardTitle className="text-2xl text-slate-100">
                      Main
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {/* Journey - Full Width */}
                    <Link href="/rankings/journey" className="block">
                      <Button
                        variant="ghost"
                        className="w-full cursor-pointer justify-center h-auto p-4 hover:bg-slate-800"
                      >
                        <Image
                          src="/assetsoul/journey.webp"
                          alt="Journey"
                          width={48}
                          height={48}
                          className="mr-3 rounded"
                        />
                        <div className="font-semibold text-slate-100">
                          Journey
                        </div>
                      </Button>
                    </Link>

                    {/* ToS and ToN - Side by Side */}
                    <div className="grid grid-cols-2 gap-3">
                      <Link href="/rankings/tos" className="block">
                        <Button
                          variant="ghost"
                          className="w-full cursor-pointer justify-center h-auto p-4 hover:bg-slate-800"
                        >
                          <Image
                            src="/assetsoul/tos.webp"
                            alt="Tower of Souls"
                            width={48}
                            height={48}
                            className="mr-3 rounded"
                          />
                          <div className="font-semibold text-slate-100 text-center leading-tight">
                            <span className="block">Tower</span>
                            <span className="block">of Souls</span>
                          </div>
                        </Button>
                      </Link>
                      <Link href="/rankings/ton" className="block">
                        <Button
                          variant="ghost"
                          className="w-full cursor-pointer justify-center h-auto p-4 hover:bg-slate-800"
                        >
                          <Image
                            src="/assetsoul/ton.webp"
                            alt="Tower of Night"
                            width={48}
                            height={48}
                            className="mr-3 rounded"
                          />
                          <div className="font-semibold text-slate-100 text-center leading-tight">
                            <span className="block">Tower</span>
                            <span className="block">of Night</span>
                          </div>
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>

                {/* Mimics Card */}
                <Card className="border-red-500/30 bg-slate-900/50 backdrop-blur">
                  <CardHeader>
                    <CardTitle className="text-2xl text-slate-100">
                      Mimics
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-2">
                      {["white", "red", "green", "black", "blue", "purple"].map(
                        (color) => (
                          <Link
                            key={color}
                            href={`/rankings/mimic/${color}`}
                            className="block"
                          >
                            <Button
                              variant="ghost"
                              className="w-full cursor-pointer flex-col h-auto p-4 hover:bg-slate-800"
                            >
                              <Image
                                src={`/assetsoul/${color}.webp`}
                                alt={color}
                                width={48}
                                height={48}
                                className="mb-2 rounded"
                              />
                              <div className="font-semibold text-slate-100 capitalize text-xs">
                                {color}
                              </div>
                            </Button>
                          </Link>
                        )
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Tombs Card */}
                <Card className="border-red-500/30 bg-slate-900/50 backdrop-blur">
                  <CardHeader>
                    <CardTitle className="text-2xl text-slate-100">
                      Tombs
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-2">
                      {["elf", "human", "horde", "ld", "undead"].map((race) => (
                        <Link
                          key={race}
                          href={`/rankings/tomb/${race}`}
                          className="block"
                        >
                          <Button
                            variant="ghost"
                            className="w-full cursor-pointer flex-col h-auto p-4 hover:bg-slate-800"
                          >
                            <Image
                              src={`/assetsoul/${race}.webp`}
                              alt={race}
                              width={race === "ld" ? 36 : 48}
                              height={race === "ld" ? 36 : 48}
                              className="mb-2 rounded"
                            />
                            <div className="font-semibold text-slate-100 capitalize text-xs">
                              {race === "ld" ? "L/D" : race}
                            </div>
                          </Button>
                        </Link>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Right Column - Top Rankings */}
              <div className="space-y-6">
                <div className="mb-2">
                  <h3 className="text-xl md:text-2xl font-bold text-slate-100">
                    Top 3 Rankings
                  </h3>
                </div>
                {/* Main Content - 3 columns */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Journey Card */}
                  <Card className="border-red-500/30 bg-slate-900/50 backdrop-blur">
                    <CardHeader>
                      <CardTitle className="text-xl text-slate-100">
                        Journey
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {journeyTop3.map((item, index) => {
                        const badges = ["master", "diamond", "plat"];
                        return (
                          <div
                            key={item.member.id}
                            className="flex items-center gap-2 md:gap-2 p-3 md:p-2"
                          >
                            <Image
                              src={`/assetsoul/${badges[index]}.webp`}
                              alt={badges[index]}
                              width={48}
                              height={48}
                              className="rounded md:w-8 md:h-8"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="text-sm md:text-xs font-bold text-slate-400">
                                #{index + 1}
                              </div>
                              <div className="text-sm md:text-xs font-bold text-slate-100 truncate">
                                {item.member.name}
                              </div>
                              <div className="text-sm md:text-xs font-bold text-slate-200">
                                {item.progress.journey_chapter}-
                                {item.progress.journey_stage}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </CardContent>
                  </Card>

                  {/* ToS Card */}
                  <Card className="border-red-500/30 bg-slate-900/50 backdrop-blur">
                    <CardHeader>
                      <CardTitle className="text-xl text-slate-100">
                        ToS
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {tosTop3.map((item, index) => {
                        const badges = ["master", "diamond", "plat"];
                        return (
                          <div
                            key={item.member.id}
                            className="flex items-center gap-2 md:gap-2 p-3 md:p-2"
                          >
                            <Image
                              src={`/assetsoul/${badges[index]}.webp`}
                              alt={badges[index]}
                              width={48}
                              height={48}
                              className="rounded md:w-8 md:h-8"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="text-sm md:text-xs font-bold text-slate-400">
                                #{index + 1}
                              </div>
                              <div className="text-sm md:text-xs font-bold text-slate-100 truncate">
                                {item.member.name}
                              </div>
                              <div className="text-sm md:text-xs font-bold text-slate-200">
                                {item.level}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </CardContent>
                  </Card>

                  {/* ToN Card */}
                  <Card className="border-red-500/30 bg-slate-900/50 backdrop-blur">
                    <CardHeader>
                      <CardTitle className="text-xl text-slate-100">
                        ToN
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {tonTop3.map((item, index) => {
                        const badges = ["master", "diamond", "plat"];
                        return (
                          <div
                            key={item.member.id}
                            className="flex items-center gap-2 md:gap-2 p-3 md:p-2"
                          >
                            <Image
                              src={`/assetsoul/${badges[index]}.webp`}
                              alt={badges[index]}
                              width={48}
                              height={48}
                              className="rounded md:w-8 md:h-8"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="text-sm md:text-xs font-bold text-slate-400">
                                #{index + 1}
                              </div>
                              <div className="text-sm md:text-xs font-bold text-slate-100 truncate">
                                {item.member.name}
                              </div>
                              <div className="text-sm md:text-xs font-bold text-slate-200">
                                {item.level}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </CardContent>
                  </Card>
                </div>

                {/* Bottom 3 Rankings */}
                <div className="mb-2">
                  <h3 className="text-xl md:text-2xl font-bold text-slate-100">
                    Bottom 3 Rankings
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  {/* Journey Bottom 3 Card */}
                  <Card className="border-red-500/30 bg-slate-900/50 backdrop-blur">
                    <CardHeader>
                      <CardTitle className="text-xl text-slate-100">
                        Journey
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {journeyBottom3.map((item) => (
                        <div
                          key={item.member.id}
                          className="flex items-center gap-2 md:gap-2 p-3 md:p-2"
                        >
                          <Image
                            src="/assetsoul/bronze.webp"
                            alt="bronze"
                            width={48}
                            height={48}
                            className="rounded md:w-8 md:h-8"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm md:text-xs font-bold text-slate-400">
                              #{item.rank}
                            </div>
                            <div className="text-sm md:text-xs font-bold text-slate-100 truncate">
                              {item.member.name}
                            </div>
                            <div className="text-sm md:text-xs font-bold text-slate-200">
                              {item.progress.journey_chapter}-
                              {item.progress.journey_stage}
                            </div>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  {/* ToS Bottom 3 Card */}
                  <Card className="border-red-500/30 bg-slate-900/50 backdrop-blur">
                    <CardHeader>
                      <CardTitle className="text-xl text-slate-100">
                        ToS
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {tosBottom3.map((item) => (
                        <div
                          key={item.member.id}
                          className="flex items-center gap-2 md:gap-2 p-3 md:p-2"
                        >
                          <Image
                            src="/assetsoul/bronze.webp"
                            alt="bronze"
                            width={48}
                            height={48}
                            className="rounded md:w-8 md:h-8"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm md:text-xs font-bold text-slate-400">
                              #{item.rank}
                            </div>
                            <div className="text-sm md:text-xs font-bold text-slate-100 truncate">
                              {item.member.name}
                            </div>
                            <div className="text-sm md:text-xs font-bold text-slate-200">
                              {item.level}
                            </div>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  {/* ToN Bottom 3 Card */}
                  <Card className="border-red-500/30 bg-slate-900/50 backdrop-blur">
                    <CardHeader>
                      <CardTitle className="text-xl text-slate-100">
                        ToN
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {tonBottom3.map((item) => (
                        <div
                          key={item.member.id}
                          className="flex items-center gap-2 md:gap-2 p-3 md:p-2"
                        >
                          <Image
                            src="/assetsoul/bronze.webp"
                            alt="bronze"
                            width={48}
                            height={48}
                            className="rounded md:w-8 md:h-8"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm md:text-xs font-bold text-slate-400">
                              #{item.rank}
                            </div>
                            <div className="text-sm md:text-xs font-bold text-slate-100 truncate">
                              {item.member.name}
                            </div>
                            <div className="text-sm md:text-xs font-bold text-slate-200">
                              {item.level}
                            </div>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>

                {/* Top Mimics */}
                <Card className="border-red-500/30 bg-slate-900/50 backdrop-blur">
                  <CardHeader>
                    <CardTitle className="text-2xl text-slate-100">
                      Top Mimics
                    </CardTitle>
                    <CardDescription className="text-slate-400">
                      Best player on each mimics
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-3">
                      {mimicTop1.map((item) => (
                        <div
                          key={item.color}
                          className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/50 p-3"
                        >
                          <Image
                            src={`/assetsoul/${item.color}.webp`}
                            alt={item.color}
                            width={32}
                            height={32}
                            className="rounded"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-bold text-slate-500 capitalize mb-0.5">
                              {item.color}
                            </div>
                            <div className="text-sm font-bold text-slate-100 truncate">
                              {item.member.name}
                            </div>
                            <div className="text-xs font-bold text-slate-300">
                              {formatNumber(item.score)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
