import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Edit, TrendingUp } from "lucide-react";
import Image from "next/image";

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
  artifacts?: Record<string, number>;
}

interface Member {
  id: string;
  name: string;
  power?: number;
  progress?: Progress[] | null;
}

export function MemberCard({ member }: { member: Member }) {
  const progress = member.progress?.[0] || {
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
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000000) return `${(num / 1000000000).toFixed(2)}B`;
    if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(2)}K`;
    return num.toString();
  };

  return (
    <Card className="border-slate-700/50 bg-slate-900/50 backdrop-blur transition-all hover:border-red-600/50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <CardTitle className="text-xl text-slate-100">
              {member.name}
            </CardTitle>
            {member.power !== undefined && (
              <p className="text-sm text-slate-400 mt-1">
                GVG Power: {member.power.toLocaleString()}
              </p>
            )}
          </div>
          <Link href={`/dashboard/edit/${member.id}`}>
            <Button
              size="sm"
              variant="ghost"
              className="cursor-pointer text-slate-400 hover:bg-slate-700/20 hover:text-slate-200"
            >
              <Edit className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Journey</span>
            <Badge
              variant="secondary"
              className="bg-slate-700/50 text-slate-100 border border-slate-600"
            >
              {progress.journey_chapter}-{progress.journey_stage}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Tower of Souls</span>
            <Badge
              variant="secondary"
              className="bg-slate-700/50 text-slate-100 border border-slate-600"
            >
              {progress.tos_level}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Tower of Nightmare</span>
            <Badge
              variant="secondary"
              className="bg-slate-700/50 text-slate-100 border border-slate-600"
            >
              {progress.ton_level}
            </Badge>
          </div>
        </div>

        <div className="space-y-2 border-t border-slate-700/30 pt-4">
          <p className="text-xs font-semibold uppercase text-slate-400">
            Tomb Progress
          </p>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">Elf</span>
              <span className="text-slate-200">{progress.tomb_elf}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Human</span>
              <span className="text-slate-200">{progress.tomb_human}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Horde</span>
              <span className="text-slate-200">{progress.tomb_horde}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">L/D</span>
              <span className="text-slate-200">{progress.tomb_ld}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Undead</span>
              <span className="text-slate-200">{progress.tomb_undead}</span>
            </div>
          </div>
        </div>

        <div className="space-y-2 border-t border-slate-700/30 pt-4">
          <p className="text-xs font-semibold uppercase text-slate-400">
            Mimic Scores (Max)
          </p>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="flex flex-col">
              <span className="text-slate-400">White</span>
              <span className="text-slate-200">
                {formatNumber(progress.mimic_white)}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-slate-400">Red</span>
              <span className="text-slate-200">
                {formatNumber(progress.mimic_red)}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-slate-400">Green</span>
              <span className="text-slate-200">
                {formatNumber(progress.mimic_green)}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-slate-400">Black</span>
              <span className="text-slate-200">
                {formatNumber(progress.mimic_black)}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-slate-400">Blue</span>
              <span className="text-slate-200">
                {formatNumber(progress.mimic_blue)}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-slate-400">Purple</span>
              <span className="text-slate-200">
                {formatNumber(progress.mimic_purple)}
              </span>
            </div>
          </div>
        </div>

        {progress.artifacts && Object.keys(progress.artifacts).length > 0 && (
          <div className="space-y-2 border-t border-slate-700/30 pt-4">
            <p className="text-xs font-semibold uppercase text-slate-400">
              Artifacts
            </p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(progress.artifacts)
                .filter(([_, count]) => count > 0)
                .map(([artifact, count]) => (
                  <div key={artifact} className="flex items-center gap-1">
                    <Image
                      src={`/assetsoul/artifact/${artifact}.webp`}
                      alt={artifact}
                      width={32}
                      height={32}
                      className="rounded"
                    />
                    {count > 1 && (
                      <span className="text-xs text-slate-400">x{count}</span>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
