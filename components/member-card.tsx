import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
  book_progress?: number;
  book2_progress?: number;
  book3_progress?: number;
  strength_1?: number;
  strength_2?: number;
  strength_3?: number;
  strength_4?: number;
  agility_1?: number;
  agility_2?: number;
  agility_3?: number;
  agility_4?: number;
  intelligence_1?: number;
  intelligence_2?: number;
  intelligence_3?: number;
  intelligence_4?: number;
  artifacts?: Record<string, number>;
}

interface Member {
  id: string;
  name: string;
  power?: number;
  avatar_url?: string | null;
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
    <Card className="border-red-500/30 bg-slate-800/70 backdrop-blur transition-all hover:border-red-600/50 relative overflow-hidden isolate">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap min-w-0">
              {member.avatar_url && (
                <Image
                  src={member.avatar_url}
                  alt={member.name}
                  width={40}
                  height={40}
                  className="rounded-full border-2 border-slate-600"
                />
              )}
              <CardTitle className="text-xl text-slate-100 truncate">
                {member.name}
              </CardTitle>
              {member.power !== undefined && (
                <span className="text-sm text-slate-400">
                  GVG Power {member.power.toLocaleString('en-US')}
                </span>
              )}
            </div>
            {progress.book_progress !== undefined ||
            progress.book2_progress !== undefined ||
            progress.book3_progress !== undefined ? (
              <div className="flex items-center gap-3 mt-2">
                {progress.book_progress !== undefined && (
                  <div className="flex items-center gap-1">
                    <Image
                      src="/assetsoul/book/book.webp"
                      alt="Book of Heroes"
                      width={16}
                      height={16}
                      className="rounded"
                    />
                    <span className="text-xs text-slate-400">
                      {typeof progress.book_progress === "number"
                        ? progress.book_progress.toFixed(2).replace(".", ",")
                        : progress.book_progress}
                      %
                    </span>
                  </div>
                )}
                {progress.book2_progress !== undefined && (
                  <div className="flex items-center gap-1">
                    <Image
                      src="/assetsoul/book/book2.webp"
                      alt="Book of Light"
                      width={16}
                      height={16}
                      className="rounded"
                    />
                    <span className="text-xs text-slate-400">
                      {typeof progress.book2_progress === "number"
                        ? progress.book2_progress.toFixed(2).replace(".", ",")
                        : progress.book2_progress}
                      %
                    </span>
                  </div>
                )}
                {progress.book3_progress !== undefined && (
                  <div className="flex items-center gap-1">
                    <Image
                      src="/assetsoul/book/book3.webp"
                      alt="Book of Darkness"
                      width={16}
                      height={16}
                      className="rounded"
                    />
                    <span className="text-xs text-slate-400">
                      {typeof progress.book3_progress === "number"
                        ? progress.book3_progress.toFixed(2).replace(".", ",")
                        : progress.book3_progress}
                      %
                    </span>
                  </div>
                )}
              </div>
            ) : null}
          </div>
          <Link href={`/dashboard/edit/${member.id}`}>
            <Button
              size="sm"
              variant="outline"
              className="cursor-pointer border-slate-600 bg-slate-800/50 text-slate-300 hover:bg-slate-700 hover:text-slate-100"
            >
              <Edit className="mr-2 h-4 w-4" />
              Update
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
          <p className="text-xs font-semibold uppercase text-slate-400 flex items-center gap-2">
            Mimic Scores (Max)
            <Image
              src="/assetsoul/red.webp"
              alt="red mimic"
              width={20}
              height={20}
              className="rounded"
            />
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

        <div className="border-t border-slate-700/30 pt-4">
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="tomb-progress" className="border-none">
              <AccordionTrigger className="text-xs font-semibold uppercase text-slate-400 hover:no-underline">
                <div className="flex items-center gap-1">
                  <span>Tomb Progress</span>
                  <div className="flex gap-1 ml-2">
                    <Image
                      src="/assetsoul/elf.webp"
                      alt="elf"
                      width={16}
                      height={16}
                      className="rounded"
                    />
                    <Image
                      src="/assetsoul/human.webp"
                      alt="human"
                      width={16}
                      height={16}
                      className="rounded"
                    />
                    <Image
                      src="/assetsoul/horde.webp"
                      alt="horde"
                      width={16}
                      height={16}
                      className="rounded"
                    />
                    <Image
                      src="/assetsoul/undead.webp"
                      alt="undead"
                      width={16}
                      height={16}
                      className="rounded"
                    />
                    <Image
                      src="/assetsoul/ld.webp"
                      alt="ld"
                      width={12}
                      height={12}
                      className="rounded"
                    />
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid grid-cols-2 gap-2 text-sm mt-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Elf</span>
                    <span className="text-slate-200">{progress.tomb_elf}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Human</span>
                    <span className="text-slate-200">
                      {progress.tomb_human}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Horde</span>
                    <span className="text-slate-200">
                      {progress.tomb_horde}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">L/D</span>
                    <span className="text-slate-200">{progress.tomb_ld}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Undead</span>
                    <span className="text-slate-200">
                      {progress.tomb_undead}
                    </span>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        {/* Artifacts and Relics */}
        {(progress.artifacts && Object.keys(progress.artifacts).length > 0) ||
        progress.agility_1 !== undefined ||
        progress.agility_2 !== undefined ||
        progress.agility_3 !== undefined ||
        progress.agility_4 !== undefined ||
        progress.intelligence_1 !== undefined ||
        progress.intelligence_2 !== undefined ||
        progress.intelligence_3 !== undefined ||
        progress.intelligence_4 !== undefined ||
        progress.strength_1 !== undefined ||
        progress.strength_2 !== undefined ||
        progress.strength_3 !== undefined ||
        progress.strength_4 !== undefined ? (
          <div className="border-t border-slate-700/30 pt-4">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Artifacts */}
              {progress.artifacts &&
                Object.keys(progress.artifacts).length > 0 && (
                  <div className="flex-1 space-y-2">
                    <p className="text-xs font-semibold uppercase text-slate-400">
                      Artifacts
                      {": "}
                      {Object.values(progress.artifacts).reduce(
                        (sum, count) => sum + count,
                        0
                      )}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(progress.artifacts)
                        .filter(([_, count]) => count > 0)
                        .map(([artifact, count]) => (
                          <div
                            key={artifact}
                            className="flex items-center gap-1"
                          >
                            <Image
                              src={`/assetsoul/artifact/${artifact}.webp`}
                              alt={artifact}
                              width={32}
                              height={32}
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
                  </div>
                )}

              {/* Vertical Divider */}
              {progress.artifacts &&
                Object.keys(progress.artifacts).length > 0 &&
                (progress.agility_1 !== undefined ||
                  progress.agility_2 !== undefined ||
                  progress.agility_3 !== undefined ||
                  progress.agility_4 !== undefined ||
                  progress.intelligence_1 !== undefined ||
                  progress.intelligence_2 !== undefined ||
                  progress.intelligence_3 !== undefined ||
                  progress.intelligence_4 !== undefined ||
                  progress.strength_1 !== undefined ||
                  progress.strength_2 !== undefined ||
                  progress.strength_3 !== undefined ||
                  progress.strength_4 !== undefined) && (
                  <div className="hidden md:block w-px bg-slate-700/30"></div>
                )}

              {/* Relics */}
              {(progress.agility_1 !== undefined ||
                progress.agility_2 !== undefined ||
                progress.agility_3 !== undefined ||
                progress.agility_4 !== undefined ||
                progress.intelligence_1 !== undefined ||
                progress.intelligence_2 !== undefined ||
                progress.intelligence_3 !== undefined ||
                progress.intelligence_4 !== undefined ||
                progress.strength_1 !== undefined ||
                progress.strength_2 !== undefined ||
                progress.strength_3 !== undefined ||
                progress.strength_4 !== undefined) && (
                <div className="flex-1 space-y-3">
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Relics
                  </p>

                  {/* Agility */}
                  {(progress.agility_1 !== undefined ||
                    progress.agility_2 !== undefined ||
                    progress.agility_3 !== undefined ||
                    progress.agility_4 !== undefined) && (
                    <div className="flex items-center gap-2">
                      <Image
                        src="/assetsoul/type/agility.webp"
                        alt="Agility"
                        width={20}
                        height={20}
                        className="rounded"
                      />
                      <div className="flex items-center gap-1">
                        {progress.agility_1 !== undefined && (
                          <div className="flex items-center gap-1">
                            <Image
                              src="/assetsoul/relics/agi1.webp"
                              alt="AGI 1"
                              width={16}
                              height={16}
                              className="rounded"
                            />
                            <span className="text-xs text-slate-300">
                              {progress.agility_1}
                            </span>
                          </div>
                        )}
                        {progress.agility_2 !== undefined && (
                          <div className="flex items-center gap-1">
                            <Image
                              src="/assetsoul/relics/agi2.webp"
                              alt="AGI 2"
                              width={16}
                              height={16}
                              className="rounded"
                            />
                            <span className="text-xs text-slate-300">
                              {progress.agility_2}
                            </span>
                          </div>
                        )}
                        {progress.agility_3 !== undefined && (
                          <div className="flex items-center gap-1">
                            <Image
                              src="/assetsoul/relics/agi3.webp"
                              alt="AGI 3"
                              width={16}
                              height={16}
                              className="rounded"
                            />
                            <span className="text-xs text-slate-300">
                              {progress.agility_3}
                            </span>
                          </div>
                        )}
                        {progress.agility_4 !== undefined && (
                          <div className="flex items-center gap-1">
                            <Image
                              src="/assetsoul/relics/agi4.webp"
                              alt="AGI 4"
                              width={16}
                              height={16}
                              className="rounded"
                            />
                            <span className="text-xs text-slate-300">
                              {progress.agility_4}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Intelligence */}
                  {(progress.intelligence_1 !== undefined ||
                    progress.intelligence_2 !== undefined ||
                    progress.intelligence_3 !== undefined ||
                    progress.intelligence_4 !== undefined) && (
                    <div className="flex items-center gap-2">
                      <Image
                        src="/assetsoul/type/intelligence.webp"
                        alt="Intelligence"
                        width={20}
                        height={20}
                        className="rounded"
                      />
                      <div className="flex items-center gap-1">
                        {progress.intelligence_1 !== undefined && (
                          <div className="flex items-center gap-1">
                            <Image
                              src="/assetsoul/relics/int1.webp"
                              alt="INT 1"
                              width={16}
                              height={16}
                              className="rounded"
                            />
                            <span className="text-xs text-slate-300">
                              {progress.intelligence_1}
                            </span>
                          </div>
                        )}
                        {progress.intelligence_2 !== undefined && (
                          <div className="flex items-center gap-1">
                            <Image
                              src="/assetsoul/relics/int2.webp"
                              alt="INT 2"
                              width={16}
                              height={16}
                              className="rounded"
                            />
                            <span className="text-xs text-slate-300">
                              {progress.intelligence_2}
                            </span>
                          </div>
                        )}
                        {progress.intelligence_3 !== undefined && (
                          <div className="flex items-center gap-1">
                            <Image
                              src="/assetsoul/relics/int3.webp"
                              alt="INT 3"
                              width={16}
                              height={16}
                              className="rounded"
                            />
                            <span className="text-xs text-slate-300">
                              {progress.intelligence_3}
                            </span>
                          </div>
                        )}
                        {progress.intelligence_4 !== undefined && (
                          <div className="flex items-center gap-1">
                            <Image
                              src="/assetsoul/relics/int4.webp"
                              alt="INT 4"
                              width={16}
                              height={16}
                              className="rounded"
                            />
                            <span className="text-xs text-slate-300">
                              {progress.intelligence_4}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Strength */}
                  {(progress.strength_1 !== undefined ||
                    progress.strength_2 !== undefined ||
                    progress.strength_3 !== undefined ||
                    progress.strength_4 !== undefined) && (
                    <div className="flex items-center gap-2">
                      <Image
                        src="/assetsoul/type/strenght.webp"
                        alt="Strength"
                        width={20}
                        height={20}
                        className="rounded"
                      />
                      <div className="flex items-center gap-1">
                        {progress.strength_1 !== undefined && (
                          <div className="flex items-center gap-1">
                            <Image
                              src="/assetsoul/relics/str1.webp"
                              alt="STR 1"
                              width={16}
                              height={16}
                              className="rounded"
                            />
                            <span className="text-xs text-slate-300">
                              {progress.strength_1}
                            </span>
                          </div>
                        )}
                        {progress.strength_2 !== undefined && (
                          <div className="flex items-center gap-1">
                            <Image
                              src="/assetsoul/relics/str2.webp"
                              alt="STR 2"
                              width={16}
                              height={16}
                              className="rounded"
                            />
                            <span className="text-xs text-slate-300">
                              {progress.strength_2}
                            </span>
                          </div>
                        )}
                        {progress.strength_3 !== undefined && (
                          <div className="flex items-center gap-1">
                            <Image
                              src="/assetsoul/relics/str3.webp"
                              alt="STR 3"
                              width={16}
                              height={16}
                              className="rounded"
                            />
                            <span className="text-xs text-slate-300">
                              {progress.strength_3}
                            </span>
                          </div>
                        )}
                        {progress.strength_4 !== undefined && (
                          <div className="flex items-center gap-1">
                            <Image
                              src="/assetsoul/relics/str4.webp"
                              alt="STR 4"
                              width={16}
                              height={16}
                              className="rounded"
                            />
                            <span className="text-xs text-slate-300">
                              {progress.strength_4}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
