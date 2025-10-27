"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Swords, Moon, Coffin, Sparkles } from "lucide-react";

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
  updated_at: string;
}

interface MemberWithProgress extends Member {
  progress: Progress | null;
}

interface RankingsTabsProps {
  members: MemberWithProgress[];
}

export function RankingsTabs({ members }: RankingsTabsProps) {
  // Helper to get progress or defaults
  const getProgress = (member: MemberWithProgress) => {
    return (
      member.progress || {
        id: "",
        member_id: member.id,
        journey_chapter: 1,
        journey_stage: 1,
        tos_level: 1,
        ton_level: 1,
        tomb_elf: 1,
        tomb_human: 1,
        tomb_horde: 1,
        tomb_ld: 1,
        tomb_undead: 1,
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

  // Journey ranking (by chapter, then stage)
  const journeyRanking = [...members]
    .map((m) => ({
      member: m,
      progress: getProgress(m),
    }))
    .sort((a, b) => {
      if (a.progress.journey_chapter !== b.progress.journey_chapter) {
        return b.progress.journey_chapter - a.progress.journey_chapter;
      }
      return b.progress.journey_stage - a.progress.journey_stage;
    });

  // ToS ranking
  const tosRanking = [...members]
    .map((m) => ({
      member: m,
      progress: getProgress(m),
    }))
    .sort((a, b) => b.progress.tos_level - a.progress.tos_level);

  // ToN ranking
  const tonRanking = [...members]
    .map((m) => ({
      member: m,
      progress: getProgress(m),
    }))
    .sort((a, b) => b.progress.ton_level - a.progress.ton_level);

  // Tomb rankings helper
  const getTombRanking = (race: string) =>
    [...members]
      .map((m) => ({
        member: m,
        level: getProgress(m)[`tomb_${race}` as keyof Progress] as number,
      }))
      .sort((a, b) => b.level - a.level);

  // Mimic rankings helper
  const getMimicRanking = (color: string) =>
    [...members]
      .map((m) => ({
        member: m,
        score: getProgress(m)[`mimic_${color}` as keyof Progress] as number,
      }))
      .sort((a, b) => b.score - a.score);

  const RankingList = ({
    data,
    render,
  }: {
    data: typeof journeyRanking;
    render: (item: (typeof journeyRanking)[0], index: number) => JSX.Element;
  }) => (
    <div className="space-y-2">
      {data.map((item, index) => render(item, index))}
    </div>
  );

  const RankingCard = ({
    rank,
    member,
    children,
  }: {
    rank: number;
    member: Member;
    children: React.ReactNode;
  }) => (
    <div className="flex items-center gap-4 rounded-lg border border-red-500/20 bg-slate-900/50 p-4 backdrop-blur">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-xl font-bold text-white">
        {rank}
      </div>
      <div className="flex-1">
        <h3 className="text-lg font-semibold text-red-100">{member.name}</h3>
      </div>
      <div className="text-right">{children}</div>
    </div>
  );

  return (
    <Tabs defaultValue="journey" className="w-full">
      <TabsList className="cursor-pointer grid w-full grid-cols-5 bg-slate-800/50">
        <TabsTrigger value="journey" className="data-[state=active]:bg-red-600">
          Journey
        </TabsTrigger>
        <TabsTrigger value="tos" className="data-[state=active]:bg-red-600">
          Tower of Souls
        </TabsTrigger>
        <TabsTrigger value="ton" className="data-[state=active]:bg-red-600">
          Tower of Night
        </TabsTrigger>
        <TabsTrigger value="tomb" className="data-[state=active]:bg-red-600">
          Tomb
        </TabsTrigger>
        <TabsTrigger value="mimic" className="data-[state=active]:bg-red-600">
          Mimic
        </TabsTrigger>
      </TabsList>

      <TabsContent value="journey" className="mt-6">
        <RankingList
          data={journeyRanking}
          render={(item, index) => (
            <RankingCard
              key={item.member.id}
              rank={index + 1}
              member={item.member}
            >
              <div>
                <div className="text-2xl font-bold text-red-100">
                  {item.progress.journey_chapter}-{item.progress.journey_stage}
                </div>
                <div className="text-xs text-red-400">Chapter-Stage</div>
              </div>
            </RankingCard>
          )}
        />
      </TabsContent>

      <TabsContent value="tos" className="mt-6">
        <RankingList
          data={tosRanking}
          render={(item, index) => (
            <RankingCard
              key={item.member.id}
              rank={index + 1}
              member={item.member}
            >
              <div>
                <div className="text-2xl font-bold text-red-100">
                  {item.progress.tos_level}
                </div>
                <div className="text-xs text-red-400">Level</div>
              </div>
            </RankingCard>
          )}
        />
      </TabsContent>

      <TabsContent value="ton" className="mt-6">
        <RankingList
          data={tonRanking}
          render={(item, index) => (
            <RankingCard
              key={item.member.id}
              rank={index + 1}
              member={item.member}
            >
              <div>
                <div className="text-2xl font-bold text-red-100">
                  {item.progress.ton_level}
                </div>
                <div className="text-xs text-red-400">Level</div>
              </div>
            </RankingCard>
          )}
        />
      </TabsContent>

      <TabsContent value="tomb" className="mt-6">
        <Tabs defaultValue="elf" className="w-full">
          <TabsList className="grid w-full grid-cols-5 bg-slate-800/50 mb-4">
            <TabsTrigger value="elf" className="data-[state=active]:bg-red-600">
              Elf
            </TabsTrigger>
            <TabsTrigger
              value="human"
              className="data-[state=active]:bg-red-600"
            >
              Human
            </TabsTrigger>
            <TabsTrigger
              value="horde"
              className="data-[state=active]:bg-red-600"
            >
              Horde
            </TabsTrigger>
            <TabsTrigger value="ld" className="data-[state=active]:bg-red-600">
              L/D
            </TabsTrigger>
            <TabsTrigger
              value="undead"
              className="data-[state=active]:bg-red-600"
            >
              Undead
            </TabsTrigger>
          </TabsList>

          {["elf", "human", "horde", "ld", "undead"].map((race) => (
            <TabsContent key={race} value={race}>
              <RankingList
                data={getTombRanking(race)}
                render={(item, index) => (
                  <RankingCard
                    key={item.member.id}
                    rank={index + 1}
                    member={item.member}
                  >
                    <div>
                      <div className="text-2xl font-bold text-red-100">
                        {item.level}
                      </div>
                      <div className="text-xs text-red-400">Level</div>
                    </div>
                  </RankingCard>
                )}
              />
            </TabsContent>
          ))}
        </Tabs>
      </TabsContent>

      <TabsContent value="mimic" className="mt-6">
        <Tabs defaultValue="white" className="w-full">
          <TabsList className="grid w-full grid-cols-6 bg-slate-800/50 mb-4">
            <TabsTrigger
              value="white"
              className="data-[state=active]:bg-red-600"
            >
              White
            </TabsTrigger>
            <TabsTrigger value="red" className="data-[state=active]:bg-red-600">
              Red
            </TabsTrigger>
            <TabsTrigger
              value="green"
              className="data-[state=active]:bg-red-600"
            >
              Green
            </TabsTrigger>
            <TabsTrigger
              value="black"
              className="data-[state=active]:bg-red-600"
            >
              Black
            </TabsTrigger>
            <TabsTrigger
              value="blue"
              className="data-[state=active]:bg-red-600"
            >
              Blue
            </TabsTrigger>
            <TabsTrigger
              value="purple"
              className="data-[state=active]:bg-red-600"
            >
              Purple
            </TabsTrigger>
          </TabsList>

          {["white", "red", "green", "black", "blue", "purple"].map((color) => (
            <TabsContent key={color} value={color}>
              <RankingList
                data={getMimicRanking(color)}
                render={(item, index) => {
                  const formatNumber = (num: number) => {
                    if (num >= 1000000000)
                      return `${(num / 1000000000).toFixed(2)}B`;
                    if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
                    if (num >= 1000) return `${(num / 1000).toFixed(2)}K`;
                    return num.toString();
                  };

                  return (
                    <RankingCard
                      key={item.member.id}
                      rank={index + 1}
                      member={item.member}
                    >
                      <div>
                        <div className="text-2xl font-bold text-red-100">
                          {formatNumber(item.score)}
                        </div>
                        <div className="text-xs text-red-400">Score</div>
                      </div>
                    </RankingCard>
                  );
                }}
              />
            </TabsContent>
          ))}
        </Tabs>
      </TabsContent>
    </Tabs>
  );
}
