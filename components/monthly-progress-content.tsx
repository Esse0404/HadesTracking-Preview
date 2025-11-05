"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ChevronLeft,
  ChevronRight,
  Save,
  ChevronDown,
  ArrowUpRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ARTIFACTS = [
  "branch_of_beginnings",
  "codex_of_flame_rites_vol1_fervor",
  "codex_of_flame_rites_vol3_serenity",
  "death",
  "demonic_beast_fang",
  "eternal_bond",
  "eternal_pain",
  "evidence_of_miracle",
  "giant's_boomerang",
  "gloves_of_resonance",
  "golden_ornament_cloak",
  "harmony",
  "helmet_of_silence",
  "mace_of_judgment",
  "mask_of_madness",
  "orb_of_priests",
  "reaping_scythe",
  "serpent's_emblem",
  "shield_of_earth",
  "staff_of_the_bloodlord",
  "steel_bishop",
  "tome_of_the_sun",
  "turbulent_lamp_of_wrath",
];

const initializeArtifactCounts = (
  artifacts?: Record<string, number>
): Record<string, number> => {
  const initial: Record<string, number> = {};
  ARTIFACTS.forEach((artifact) => {
    initial[artifact] = artifacts?.[artifact] ?? 0;
  });
  return initial;
};

const artifactsAreEqual = (
  a: Record<string, number>,
  b: Record<string, number>
) => {
  for (const artifact of ARTIFACTS) {
    if ((a[artifact] ?? 0) !== (b[artifact] ?? 0)) {
      return false;
    }
  }
  return true;
};

const deriveArtifacts = (
  progress: { artifacts?: Record<string, number> } | null,
  fallback: Record<string, number>
) => {
  if (progress?.artifacts) {
    return initializeArtifactCounts(progress.artifacts);
  }
  return initializeArtifactCounts(fallback);
};

interface Member {
  id: string;
  name: string;
  avatar_url?: string | null;
  power?: number;
}

interface MonthlyProgressData {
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
  book_progress?: number;
  book2_progress?: number;
  book3_progress?: number;
  artifacts?: Record<string, number>;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

interface MonthlyProgressContentProps {
  members: Member[];
  currentYear: number;
  currentMonth: number;
  baselineArtifacts: Record<string, Record<string, number>>;
}

export function MonthlyProgressContent({
  members,
  currentYear,
  currentMonth,
  baselineArtifacts,
}: MonthlyProgressContentProps) {
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [progressData, setProgressData] = useState<
    Record<string, MonthlyProgressData>
  >({});
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadProgressData();
  }, [selectedYear, selectedMonth]);

  const loadProgressData = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/monthly-progress?year=${selectedYear}&month=${selectedMonth}`
      );
      const { progress } = await response.json();

      const dataMap: Record<string, MonthlyProgressData> = {};
      (progress || []).forEach((p: any) => {
        dataMap[p.member_id] = p;
      });

      setProgressData(dataMap);
    } catch (error) {
      console.error("Error loading progress:", error);
    } finally {
      setLoading(false);
    }
  };

  const canGoPrevious = () => {
    if (selectedYear === 2025) {
      return selectedMonth > 10; // Allow going back to October 2025
    }
    return true;
  };

  const handlePreviousMonth = () => {
    if (!canGoPrevious()) return;

    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear(selectedYear - 1);
    } else {
      setSelectedMonth(selectedMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedMonth(1);
      setSelectedYear(selectedYear + 1);
    } else {
      setSelectedMonth(selectedMonth + 1);
    }
  };

  const getProgressForMember = (
    memberId: string
  ): MonthlyProgressData | null => {
    return progressData[memberId] || null;
  };

  const filteredMembers = members.filter((member) =>
    member.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Calculate improvements for current month vs previous month
  const [improvements, setImprovements] = useState<Record<string, any[]>>({});

  useEffect(() => {
    calculateImprovements();
  }, [selectedYear, selectedMonth, progressData]);

  const calculateImprovements = async () => {
    if (!progressData || Object.keys(progressData).length === 0) return;

    const prevMonth = selectedMonth === 1 ? 12 : selectedMonth - 1;
    const prevYear = selectedMonth === 1 ? selectedYear - 1 : selectedYear;

    try {
      const response = await fetch(
        `/api/monthly-progress?year=${prevYear}&month=${prevMonth}`
      );
      const { progress } = await response.json();

      const prevMonthData: Record<string, any> = {};
      if (progress) {
        progress.forEach((p: any) => {
          prevMonthData[p.member_id] = p;
        });
      }

      const imps: Record<string, any[]> = {
        journey: [],
        tos: [],
        ton: [],
        tombs_elf: [],
        tombs_human: [],
        tombs_horde: [],
        tombs_ld: [],
        tombs_undead: [],
        power: [],
        book1: [],
        book2: [],
        book3: [],
      };

      // Calculate journey improvements
      Object.entries(progressData).forEach(([memberId, current]) => {
        const prev = prevMonthData[memberId];
        if (!prev) return;

        // Calculate total stages: each chapter has 60 stages
        const currentJourney =
          (current.journey_chapter - 1) * 60 + current.journey_stage;
        const prevJourney =
          ((prev as any).journey_chapter - 1) * 60 + (prev as any).journey_stage;
        const diff = currentJourney - prevJourney;

        if (diff > 0) {
          // Convert total stages to chapter-stage format
          const chaptersCompleted = Math.floor(diff / 60);
          const remainingStages = diff % 60;
          const displayImprovement = `${chaptersCompleted}-${remainingStages}`;

          imps.journey.push({
            memberId,
            member: members.find((m) => m.id === memberId),
            improvement: diff,
            improvementDisplay: displayImprovement,
            value: `${current.journey_chapter}-${current.journey_stage}`,
          });
        }
      });

      // Calculate ToS improvements
      Object.entries(progressData).forEach(([memberId, current]) => {
        const prev = prevMonthData[memberId];
        if (!prev) return;

        const diff = current.tos_level - (prev as any).tos_level;
        if (diff > 0) {
          imps.tos.push({
            memberId,
            member: members.find((m) => m.id === memberId),
            improvement: diff,
            value: current.tos_level,
          });
        }
      });

      // Calculate ToN improvements
      Object.entries(progressData).forEach(([memberId, current]) => {
        const prev = prevMonthData[memberId];
        if (!prev) return;

        const diff = current.ton_level - (prev as any).ton_level;
        if (diff > 0) {
          imps.ton.push({
            memberId,
            member: members.find((m) => m.id === memberId),
            improvement: diff,
            value: current.ton_level,
          });
        }
      });

      // Calculate Tombs improvements
      ["elf", "human", "horde", "ld", "undead"].forEach((race) => {
        Object.entries(progressData).forEach(([memberId, current]) => {
          const prev = prevMonthData[memberId];
          if (!prev) return;

          const tombKey = `tomb_${race}` as keyof MonthlyProgressData;
          const diff =
            Number(current[tombKey] || 0) - Number((prev as any)[tombKey] || 0);
          if (diff > 0) {
            imps[`tombs_${race}`].push({
              memberId,
              member: members.find((m) => m.id === memberId),
              improvement: diff,
              value: current[tombKey],
            });
          }
        });
      });

      // Calculate Power improvements
      Object.entries(progressData).forEach(([memberId, current]) => {
        const prev = prevMonthData[memberId];
        if (!prev) return;

        const diff = current.power - (prev as any).power;
        if (diff > 0) {
          imps.power.push({
            memberId,
            member: members.find((m) => m.id === memberId),
            improvement: diff,
            value: current.power,
          });
        }
      });

      // Calculate Books improvements
      ["book_progress", "book2_progress", "book3_progress"].forEach(
        (book, index) => {
          Object.entries(progressData).forEach(([memberId, current]) => {
            const prev = prevMonthData[memberId];
            if (!prev) return;

            const bookKey = book as keyof MonthlyProgressData;
            const diff =
              Number(current[bookKey] || 0) -
              Number((prev as any)[bookKey] || 0);
            if (diff > 0) {
              imps[`book${index + 1}`].push({
                memberId,
                member: members.find((m) => m.id === memberId),
                improvement: diff,
                value: current[bookKey],
              });
            }
          });
        }
      );

      // Sort and take top 3 for each category (handle ties)
      Object.keys(imps).forEach((key) => {
        // Sort by improvement descending, then by name alphabetically
        const sorted = imps[key].sort((a, b) => {
          if (b.improvement !== a.improvement) {
            return b.improvement - a.improvement;
          }
          // If tied, sort alphabetically by name
          return (a.member?.name || "").localeCompare(b.member?.name || "");
        });

        // Take top 3, but if there are ties at position 3, include all tied members
        if (sorted.length > 0) {
          const thirdPlaceValue = sorted[2]?.improvement;
          if (thirdPlaceValue !== undefined) {
            // Include all members with value >= third place value
            imps[key] = sorted.filter(
              (item) => item.improvement >= thirdPlaceValue
            );
            // Limit to max 4 to avoid too many ties
            if (imps[key].length > 4) {
              imps[key] = sorted.slice(0, 3);
            }
          } else {
            imps[key] = sorted;
          }
        }
      });

      setImprovements(imps);
    } catch (error) {
      console.error("Error calculating improvements:", error);
    }
  };

  return (
    <main className="ml-0 md:ml-64 pt-20 md:pt-8 px-4 py-8 transition-all">
      <div className="max-w-[1400px] mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-100">
            Monthly Progress
          </h1>
          <p className="mt-2 text-slate-300">
            Track and compare monthly guild member progress
          </p>
        </div>

        {/* Month Navigation & Search */}
        <div className="max-w-5xl mx-auto mb-6">
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardContent className="p-3">
              <div className="flex flex-col md:flex-row items-center gap-3">
                {/* Month/Year Navigation */}
                <div className="flex items-center gap-2 flex-1">
                  <Button
                    onClick={handlePreviousMonth}
                    variant="outline"
                    disabled={!canGoPrevious()}
                    size="sm"
                    className="cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed h-9"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>

                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <select
                        value={selectedMonth}
                        onChange={(e) =>
                          setSelectedMonth(parseInt(e.target.value))
                        }
                        className="appearance-none bg-slate-800 border border-slate-600 rounded-md px-3 py-1.5 pr-7 text-slate-100 cursor-pointer hover:bg-slate-700 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-600 text-sm font-medium min-w-[110px]"
                      >
                        {MONTHS.map((month, index) => (
                          <option key={index + 1} value={index + 1}>
                            {month}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 h-3 w-3" />
                    </div>
                    <div className="relative">
                      <select
                        value={selectedYear}
                        onChange={(e) =>
                          setSelectedYear(parseInt(e.target.value))
                        }
                        className="appearance-none bg-slate-800 border border-slate-600 rounded-md px-3 py-1.5 pr-7 text-slate-100 cursor-pointer hover:bg-slate-700 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-600 text-sm font-medium min-w-[80px]"
                      >
                        {Array.from(
                          { length: 5 },
                          (_, i) => selectedYear - 2 + i
                        ).map((year) => (
                          <option key={year} value={year}>
                            {year}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 h-3 w-3" />
                    </div>
                  </div>

                  <Button
                    onClick={handleNextMonth}
                    variant="outline"
                    size="sm"
                    className="cursor-pointer h-9"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>

                {/* Search Bar */}
                <div className="flex-1 max-w-xs">
                  <Input
                    type="text"
                    placeholder="Search members..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="border-slate-600 bg-slate-900/50 text-slate-100 placeholder:text-slate-400 h-9 text-sm"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Two Column Layout */}
        {loading ? (
          <div className="text-center text-slate-400 py-12">Loading...</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Member Cards */}
            <div className="lg:col-span-2 space-y-6">
              {filteredMembers.length === 0 ? (
                <div className="text-center text-slate-400 py-12">
                  No members found matching &quot;{searchQuery}&quot;
                </div>
              ) : (
                filteredMembers.map((member) => (
                  <MonthlyProgressCard
                    key={member.id}
                    member={member}
                    currentData={getProgressForMember(member.id)}
                    selectedYear={selectedYear}
                    selectedMonth={selectedMonth}
                    onSave={() => loadProgressData()}
                    memberBaselineArtifacts={baselineArtifacts[member.id]}
                  />
                ))
              )}
            </div>

            {/* Right Column - Top Improvements */}
            {selectedYear > 2025 ||
            (selectedYear === 2025 && selectedMonth > 10) ? (
              <div className="lg:col-span-1 space-y-4">
                <Card className="border-slate-700 bg-slate-800/50 backdrop-blur sticky top-4">
                  <CardHeader>
                    <CardTitle className="text-xl text-slate-100">
                      Top Improvements
                    </CardTitle>
                    <p className="text-xs text-slate-400">Best monthly gains</p>
                  </CardHeader>
                  <CardContent className="space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
                    {/* Journey Top 3 */}
                    <ImprovementSection
                      title="Journey"
                      icon="/assetsoul/journey.webp"
                      improvements={improvements.journey || []}
                      formatValue={(imp) => imp.value}
                    />

                    {/* ToS Top 3 */}
                    <ImprovementSection
                      title="ToS"
                      icon="/assetsoul/tos.webp"
                      improvements={improvements.tos || []}
                      formatValue={(imp) => imp.value}
                    />

                    {/* ToN Top 3 */}
                    <ImprovementSection
                      title="ToN"
                      icon="/assetsoul/ton.webp"
                      improvements={improvements.ton || []}
                      formatValue={(imp) => imp.value}
                    />

                    {/* Tombs Top 3 */}
                    {["elf", "human", "horde", "ld", "undead"].map((race) => (
                      <div
                        key={race}
                        className="border-t border-slate-700 pt-3"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <Image
                            src={`/assetsoul/${race}.webp`}
                            alt={race}
                            width={18}
                            height={18}
                            className={`rounded ${
                              race === "ld" ? "w-4 h-4" : ""
                            }`}
                          />
                          <h3 className="text-sm font-bold text-slate-200">
                            Tomb {race === "ld" ? "L/D" : race.toUpperCase()}
                          </h3>
                        </div>
                        <div className="space-y-1.5">
                          {(improvements[`tombs_${race}`] || []).length > 0 ? (
                            (improvements[`tombs_${race}`] || []).map(
                              (imp: any, index: number) => (
                                <div
                                  key={imp.memberId}
                                  className="flex items-center gap-2 text-sm"
                                >
                                  <div className="flex items-center gap-1">
                                    {(() => {
                                      let badgeSrc = "";
                                      if (index === 0)
                                        badgeSrc = "/assetsoul/master.webp";
                                      else if (index === 1)
                                        badgeSrc = "/assetsoul/diamond.webp";
                                      else if (index === 2)
                                        badgeSrc = "/assetsoul/plat.webp";

                                      return badgeSrc ? (
                                        <>
                                          <Image
                                            src={badgeSrc}
                                            alt={`Position ${index + 1}`}
                                            width={18}
                                            height={18}
                                            className="rounded"
                                          />
                                          <span className="text-green-400 font-bold text-xs">
                                            #{index + 1}
                                          </span>
                                        </>
                                      ) : (
                                        <span className="text-green-400 font-bold w-6">
                                          {index + 1}
                                        </span>
                                      );
                                    })()}
                                  </div>
                                  {imp.member?.avatar_url && (
                                    <Image
                                      src={imp.member.avatar_url}
                                      alt={imp.member.name}
                                      width={20}
                                      height={20}
                                      className="rounded-full border border-slate-600"
                                    />
                                  )}
                                  <span className="text-slate-300 flex-1 truncate">
                                    {imp.member?.name}
                                  </span>
                                  <span className="text-green-400 font-bold">
                                    +{imp.improvement}
                                  </span>
                                </div>
                              )
                            )
                          ) : (
                            <div className="text-xs text-slate-500 italic">
                              No improvements this month
                            </div>
                          )}
                        </div>
                      </div>
                    ))}

                    {/* Power Top 3 */}
                    <ImprovementSection
                      title="GvG Power"
                      improvements={improvements.power || []}
                      formatValue={(imp) => imp.value.toLocaleString()}
                    />

                    {/* Books Top 3 */}
                    {[
                      {
                        key: "book1",
                        icon: "/assetsoul/book/book.webp",
                        title: "Book of Heroes",
                      },
                      {
                        key: "book2",
                        icon: "/assetsoul/book/book2.webp",
                        title: "Book of Light",
                      },
                      {
                        key: "book3",
                        icon: "/assetsoul/book/book3.webp",
                        title: "Book of Darkness",
                      },
                    ].map((book) => (
                      <ImprovementSection
                        key={book.key}
                        title={book.title}
                        icon={book.icon}
                        improvements={improvements[book.key] || []}
                        formatValue={(imp) =>
                          imp.value.toFixed(2).replace(".", ",") + "%"
                        }
                      />
                    ))}
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="lg:col-span-1"></div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function ImprovementSection({
  title,
  icon,
  improvements,
  formatValue,
}: {
  title: string;
  icon?: string;
  improvements: any[];
  formatValue: (imp: any) => string;
}) {
  return (
    <div className="border-t border-slate-700 pt-3">
      <div className="flex items-center gap-2 mb-2">
        {icon && (
          <Image
            src={icon}
            alt={title}
            width={18}
            height={18}
            className="rounded"
          />
        )}
        <h3 className="text-sm font-bold text-slate-200">{title}</h3>
      </div>
      <div className="space-y-1.5">
        {improvements.length > 0 ? (
          improvements.map((imp, index) => (
            <div key={imp.memberId} className="flex items-center gap-2 text-sm">
              <div className="flex items-center gap-1">
                {(() => {
                  let badgeSrc = "";
                  if (index === 0) badgeSrc = "/assetsoul/master.webp";
                  else if (index === 1) badgeSrc = "/assetsoul/diamond.webp";
                  else if (index === 2) badgeSrc = "/assetsoul/plat.webp";

                  return badgeSrc ? (
                    <>
                      <Image
                        src={badgeSrc}
                        alt={`Position ${index + 1}`}
                        width={18}
                        height={18}
                        className="rounded"
                      />
                      <span className="text-green-400 font-bold text-xs">
                        #{index + 1}
                      </span>
                    </>
                  ) : (
                    <span className="text-green-400 font-bold w-6">
                      {index + 1}
                    </span>
                  );
                })()}
              </div>
              {imp.member?.avatar_url && (
                <Image
                  src={imp.member.avatar_url}
                  alt={imp.member.name}
                  width={20}
                  height={20}
                  className="rounded-full border border-slate-600"
                />
              )}
              <span className="text-slate-300 flex-1 truncate">
                {imp.member?.name}
              </span>
              <span className="text-green-400 font-bold">
                +{imp.improvementDisplay || imp.improvement}
              </span>
            </div>
          ))
        ) : (
          <div className="text-xs text-slate-500 italic">
            No improvements this month
          </div>
        )}
      </div>
    </div>
  );
}

function MonthlyProgressCard({
  member,
  currentData,
  selectedYear,
  selectedMonth,
  onSave,
  memberBaselineArtifacts,
}: {
  member: Member;
  currentData: MonthlyProgressData | null;
  selectedYear: number;
  selectedMonth: number;
  onSave: () => void;
  memberBaselineArtifacts?: Record<string, number>;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [prevMonthData, setPrevMonthData] =
    useState<MonthlyProgressData | null>(null);

  const buildFormState = (
    progress: MonthlyProgressData | null,
    artifacts: Record<string, number>
  ) => ({
    journey_chapter: progress?.journey_chapter ?? 1,
    journey_stage: progress?.journey_stage ?? 1,
    tos_level: progress?.tos_level ?? 1,
    ton_level: progress?.ton_level ?? 1,
    power: progress?.power ?? 0,
    tomb_elf: progress?.tomb_elf ?? 0,
    tomb_human: progress?.tomb_human ?? 0,
    tomb_horde: progress?.tomb_horde ?? 0,
    tomb_ld: progress?.tomb_ld ?? 0,
    tomb_undead: progress?.tomb_undead ?? 0,
    relics: {
      agility: progress?.relics?.agility ?? [0, 0, 0, 0],
      intelligence: progress?.relics?.intelligence ?? [0, 0, 0, 0],
      strength: progress?.relics?.strength ?? [0, 0, 0, 0],
    },
    book_progress: progress?.book_progress ?? 0,
    book2_progress: progress?.book2_progress ?? 0,
    book3_progress: progress?.book3_progress ?? 0,
    artifacts: initializeArtifactCounts(artifacts),
  });
  const emptyArtifacts = useMemo(() => initializeArtifactCounts(), []);
  const baselineFromProps = useMemo(
    () =>
      memberBaselineArtifacts
        ? initializeArtifactCounts(memberBaselineArtifacts)
        : emptyArtifacts,
    [memberBaselineArtifacts, emptyArtifacts]
  );
  const initialArtifacts = deriveArtifacts(currentData, baselineFromProps);
  const [artifactBaseline, setArtifactBaseline] =
    useState<Record<string, number>>(initialArtifacts);
  const [formData, setFormData] = useState(() =>
    buildFormState(currentData, initialArtifacts)
  );
  const previousArtifacts = useMemo(() => {
    if (prevMonthData?.artifacts) {
      return initializeArtifactCounts(prevMonthData.artifacts);
    }
    return baselineFromProps;
  }, [prevMonthData, baselineFromProps]);

  useEffect(() => {
    // Load previous month data to calculate new artifacts
    const loadPrevMonth = async () => {
      const prevMonth = selectedMonth === 1 ? 12 : selectedMonth - 1;
      const prevYear = selectedMonth === 1 ? selectedYear - 1 : selectedYear;

      try {
        const response = await fetch(
          `/api/monthly-progress?year=${prevYear}&month=${prevMonth}&member_id=${member.id}`
        );
        const { progress } = await response.json();
        if (progress && progress.length > 0) {
          setPrevMonthData(progress[0]);
        }
      } catch (error) {
        console.error("Error loading prev month:", error);
      }
    };

    loadPrevMonth();
  }, [selectedYear, selectedMonth, member.id]);
  const adjustArtifactCount = (artifact: string, delta: number) => {
    setFormData((prev) => {
      const current = prev.artifacts?.[artifact] ?? 0;
      return {
        ...prev,
        artifacts: {
          ...prev.artifacts,
          [artifact]: Math.max(0, current + delta),
        },
      };
    });
  };

  // Update form data when currentData changes (for editing existing data)
  useEffect(() => {
    if (currentData && !isEditing) {
      const nextArtifacts = deriveArtifacts(currentData, baselineFromProps);
      if (!artifactsAreEqual(artifactBaseline, nextArtifacts)) {
        setArtifactBaseline(nextArtifacts);
      }
      setFormData(buildFormState(currentData, nextArtifacts));
    }
  }, [currentData, isEditing, artifactBaseline, baselineFromProps]);

  useEffect(() => {
    if (isEditing && !currentData && prevMonthData) {
      const nextArtifacts = deriveArtifacts(prevMonthData, baselineFromProps);
      if (!artifactsAreEqual(artifactBaseline, nextArtifacts)) {
        setArtifactBaseline(nextArtifacts);
      }
      setFormData(buildFormState(prevMonthData, nextArtifacts));
    }
  }, [
    isEditing,
    currentData,
    prevMonthData,
    artifactBaseline,
    baselineFromProps,
  ]);

  // Calculate improvement for any field
  const getImprovement = (
    fieldName: string,
    current: any,
    prev: any
  ): string | undefined => {
    if (!prev) return undefined;

    let improvement = "";
    if (fieldName === "journey") {
      // Calculate total stages: each chapter has 60 stages
      const currentTotal =
        ((current?.journey_chapter || 0) - 1) * 60 + (current?.journey_stage || 0);
      const prevTotal =
        ((prev.journey_chapter || 0) - 1) * 60 + (prev.journey_stage || 0);
      const diff = currentTotal - prevTotal;
      if (diff > 0) {
        const chapterDiff = current?.journey_chapter - prev.journey_chapter;
        const stageDiff = current?.journey_stage - prev.journey_stage;
        if (chapterDiff > 0) {
          improvement = `${chapterDiff}-${stageDiff}`;
        } else {
          improvement = `0-${stageDiff}`;
        }
      }
    } else if (
      fieldName === "tos" ||
      fieldName === "ton" ||
      fieldName === "power"
    ) {
      const prevKey =
        fieldName === "tos"
          ? "tos_level"
          : fieldName === "ton"
          ? "ton_level"
          : fieldName;
      const prevValue = prev[prevKey];
      if (prevValue !== undefined && prevValue !== null) {
        const diff = (current || 0) - (prevValue || 0);
        if (diff > 0) improvement = diff.toString();
      }
    } else if (fieldName.startsWith("tomb_")) {
      // Check if the field exists in previous data
      if (prev[fieldName] !== undefined && prev[fieldName] !== null) {
        const diff = (current || 0) - (prev[fieldName] || 0);
        if (diff > 0) improvement = `+${diff}`;
      }
    } else if (fieldName.startsWith("book")) {
      // Check if the field exists in previous data
      if (prev[fieldName] !== undefined && prev[fieldName] !== null) {
        const diff =
          parseFloat(current || 0) - parseFloat(prev[fieldName] || 0);
        if (diff > 0) {
          improvement = diff.toFixed(2).replace(".", ",");
        }
      }
    }

    return improvement || undefined;
  };

  // Calculate new artifacts (artifacts added in this month)
  const getNewArtifacts = (): Array<{ name: string; count: number }> => {
    if (!currentData?.artifacts) return [];

    // For October 2025 (first month), show all current artifacts (baseline)
    if (selectedYear === 2025 && selectedMonth === 10) {
      const allArtifacts: Array<{ name: string; count: number }> = [];
      ARTIFACTS.forEach((a) => {
        if (currentData.artifacts?.[a] && currentData.artifacts[a] > 0) {
          allArtifacts.push({ name: a, count: currentData.artifacts[a] });
        }
      });
      return allArtifacts;
    }

    // Calculate difference between current and previous month/baseline
    const newArtifacts: Array<{ name: string; count: number }> = [];
    ARTIFACTS.forEach((artifact) => {
      const current = currentData.artifacts?.[artifact] ?? 0;
      const prev = previousArtifacts[artifact] ?? 0;
      const diff = current - prev;
      if (diff > 0) {
        newArtifacts.push({ name: artifact, count: diff });
      }
    });
    return newArtifacts;
  };

  const incrementArtifactCount = (artifact: string) => {
    adjustArtifactCount(artifact, 1);
  };

  const handleSave = async () => {
    try {
      const response = await fetch("/api/monthly-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          member_id: member.id,
          year: selectedYear,
          month: selectedMonth,
          ...formData,
        }),
      });

      if (!response.ok) {
        const { error } = await response.json();
        alert(error || "Error saving progress");
        return;
      }

      setIsEditing(false);
      onSave();
    } catch (error) {
      console.error("Error saving:", error);
      alert("Error saving progress");
    }
  };

  if (!isEditing) {
    const isEmpty = !currentData;

    return (
      <Card className="border-slate-700 bg-slate-800/50 backdrop-blur hover:border-slate-600 transition-colors">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {member.avatar_url && (
                <Image
                  src={member.avatar_url}
                  alt={member.name}
                  width={48}
                  height={48}
                  className="rounded-full border-2 border-slate-600"
                />
              )}
              <div>
                <CardTitle className="text-xl text-slate-100">
                  {member.name}
                </CardTitle>
                {isEmpty && (
                  <p className="text-xs text-slate-400 mt-1">
                    No data for this month
                  </p>
                )}
              </div>
            </div>
            <Button
              onClick={() => {
                // If adding new data and we have previous month data, pre-fill the form
                if (isEmpty && prevMonthData) {
                  const nextArtifacts = deriveArtifacts(
                    prevMonthData,
                    artifactBaseline
                  );
                  if (!artifactsAreEqual(artifactBaseline, nextArtifacts)) {
                    setArtifactBaseline(nextArtifacts);
                  }
                  setFormData(buildFormState(prevMonthData, nextArtifacts));
                }
                setIsEditing(true);
              }}
              variant="outline"
              size="sm"
              className="cursor-pointer border-slate-600 bg-slate-800/50 hover:bg-slate-700 text-slate-200"
            >
              {isEmpty ? "Add" : "Edit"}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
            <ProgressRow
              label="Journey"
              value={`${currentData?.journey_chapter || "-"}-${
                currentData?.journey_stage || "-"
              }`}
              icon="/assetsoul/journey.webp"
              improvement={getImprovement(
                "journey",
                currentData,
                prevMonthData
              )}
              hasPreviousData={!!prevMonthData?.journey_chapter}
            />
            <ProgressRow
              label="ToS"
              value={currentData?.tos_level || "-"}
              icon="/assetsoul/tos.webp"
              improvement={getImprovement(
                "tos",
                currentData?.tos_level,
                prevMonthData
              )}
              hasPreviousData={prevMonthData?.tos_level !== undefined}
            />
            <ProgressRow
              label="ToN"
              value={currentData?.ton_level || "-"}
              icon="/assetsoul/ton.webp"
              improvement={getImprovement(
                "ton",
                currentData?.ton_level,
                prevMonthData
              )}
              hasPreviousData={prevMonthData?.ton_level !== undefined}
            />
            <div className="flex items-center justify-between p-3 rounded-lg border border-slate-700/50 bg-slate-800/20 hover:bg-slate-800/30 transition-colors min-w-0">
              <span className="text-sm font-semibold text-slate-300">
                Power
                <span className="text-sm font-bold text-slate-100 ml-1">
                  {currentData?.power
                    ? currentData.power.toLocaleString()
                    : "-"}
                </span>
              </span>
              {getImprovement("power", currentData?.power, prevMonthData) ? (
                <span className="text-xs text-green-400 font-bold flex items-center gap-0.5">
                  <ArrowUpRight className="h-3 w-3" />
                  {getImprovement("power", currentData?.power, prevMonthData)}
                </span>
              ) : prevMonthData?.power !== undefined ? (
                <span className="text-xs text-slate-500 font-bold">=</span>
              ) : null}
            </div>
            {/* Tombs + Relics side-by-side */}
            <div className="col-span-2 grid md:grid-cols-2 gap-3 items-start">
              {/* Tombs: 2x3 grid (5 items) */}
              <div className="p-3 rounded-lg border border-slate-700/50 bg-slate-800/20 overflow-hidden">
                <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-300">
                Tombs
              </span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-3 gap-2">
                <div className="flex items-center gap-1">
                  <Image
                    src="/assetsoul/elf.webp"
                    alt="Elf"
                    width={16}
                    height={16}
                    className="rounded"
                  />
                  <span className="text-sm font-bold text-slate-100">
                    {currentData?.tomb_elf || 0}
                  </span>
                  {getImprovement(
                    "tomb_elf",
                    currentData?.tomb_elf,
                    prevMonthData
                  ) ? (
                    <span className="text-xs text-green-400 font-bold flex items-center">
                      <ArrowUpRight className="h-3 w-3" />
                      {getImprovement(
                        "tomb_elf",
                        currentData?.tomb_elf,
                        prevMonthData
                      )}
                    </span>
                  ) : prevMonthData?.tomb_elf !== undefined ? (
                      <span className="text-xs text-slate-500 font-bold">
                        =
                      </span>
                  ) : null}
                </div>
                <div className="flex items-center gap-1">
                  <Image
                    src="/assetsoul/human.webp"
                    alt="Human"
                    width={16}
                    height={16}
                    className="rounded"
                  />
                  <span className="text-sm font-bold text-slate-100">
                    {currentData?.tomb_human || 0}
                  </span>
                  {getImprovement(
                    "tomb_human",
                    currentData?.tomb_human,
                    prevMonthData
                  ) ? (
                    <span className="text-xs text-green-400 font-bold flex items-center">
                      <ArrowUpRight className="h-3 w-3" />
                      {getImprovement(
                        "tomb_human",
                        currentData?.tomb_human,
                        prevMonthData
                      )}
                    </span>
                  ) : prevMonthData?.tomb_human !== undefined ? (
                      <span className="text-xs text-slate-500 font-bold">
                        =
                      </span>
                  ) : null}
                </div>
                <div className="flex items-center gap-1">
                  <Image
                    src="/assetsoul/horde.webp"
                    alt="Horde"
                    width={16}
                    height={16}
                    className="rounded"
                  />
                  <span className="text-sm font-bold text-slate-100">
                    {currentData?.tomb_horde || 0}
                  </span>
                  {getImprovement(
                    "tomb_horde",
                    currentData?.tomb_horde,
                    prevMonthData
                  ) ? (
                    <span className="text-xs text-green-400 font-bold flex items-center">
                      <ArrowUpRight className="h-3 w-3" />
                      {getImprovement(
                        "tomb_horde",
                        currentData?.tomb_horde,
                        prevMonthData
                      )}
                    </span>
                  ) : prevMonthData?.tomb_horde !== undefined ? (
                      <span className="text-xs text-slate-500 font-bold">
                        =
                      </span>
                  ) : null}
                </div>
                <div className="flex items-center gap-1">
                  <Image
                    src="/assetsoul/ld.webp"
                    alt="L/D"
                    width={12}
                    height={12}
                    className="rounded"
                  />
                  <span className="text-sm font-bold text-slate-100">
                    {currentData?.tomb_ld || 0}
                  </span>
                  {getImprovement(
                    "tomb_ld",
                    currentData?.tomb_ld,
                    prevMonthData
                  ) ? (
                    <span className="text-xs text-green-400 font-bold flex items-center">
                      <ArrowUpRight className="h-3 w-3" />
                      {getImprovement(
                        "tomb_ld",
                        currentData?.tomb_ld,
                        prevMonthData
                      )}
                    </span>
                  ) : prevMonthData?.tomb_ld !== undefined ? (
                      <span className="text-xs text-slate-500 font-bold">
                        =
                      </span>
                  ) : null}
                </div>
                <div className="flex items-center gap-1">
                  <Image
                    src="/assetsoul/undead.webp"
                    alt="Undead"
                    width={16}
                    height={16}
                    className="rounded"
                  />
                  <span className="text-sm font-bold text-slate-100">
                    {currentData?.tomb_undead || 0}
                  </span>
                  {getImprovement(
                    "tomb_undead",
                    currentData?.tomb_undead,
                    prevMonthData
                  ) ? (
                    <span className="text-xs text-green-400 font-bold flex items-center">
                      <ArrowUpRight className="h-3 w-3" />
                      {getImprovement(
                        "tomb_undead",
                        currentData?.tomb_undead,
                        prevMonthData
                      )}
                    </span>
                  ) : prevMonthData?.tomb_undead !== undefined ? (
                      <span className="text-xs text-slate-500 font-bold">
                        =
                      </span>
                  ) : null}
                </div>
              </div>
            </div>

              {/* Relics summary (AGI, INT, STR) */}
              <div className="p-3 rounded-lg border border-slate-700/50 bg-slate-800/20 overflow-hidden">
                <span className="text-sm font-semibold text-slate-300">
                  Relics
                </span>
                <div className="mt-2 space-y-2">
                  <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Image
                  src="/assetsoul/type/agility.webp"
                  alt="Agility"
                  width={16}
                  height={16}
                  className="rounded"
                />
                      <span className="text-xs text-slate-400">AGI</span>
              </div>
              <div className="flex items-center gap-2">
                      {Array.from({ length: 4 }).map((_, idx) => (
                        <div
                          key={`agi-${idx}`}
                          className="flex items-center gap-1"
                        >
                  <Image
                            src={`/assetsoul/relics/agi${idx + 1}.webp`}
                            alt={`AGI ${idx + 1}`}
                    width={14}
                    height={14}
                    className="rounded"
                  />
                          <span className="text-xs font-bold text-slate-100">
                            {currentData?.relics?.agility?.[idx] || 0}
                  </span>
                </div>
                      ))}
                </div>
                </div>
                  <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Image
                  src="/assetsoul/type/intelligence.webp"
                  alt="Intelligence"
                  width={16}
                  height={16}
                  className="rounded"
                />
                      <span className="text-xs text-slate-400">INT</span>
              </div>
              <div className="flex items-center gap-2">
                      {Array.from({ length: 4 }).map((_, idx) => (
                        <div
                          key={`int-${idx}`}
                          className="flex items-center gap-1"
                        >
                  <Image
                            src={`/assetsoul/relics/int${idx + 1}.webp`}
                            alt={`INT ${idx + 1}`}
                    width={14}
                    height={14}
                    className="rounded"
                  />
                          <span className="text-xs font-bold text-slate-100">
                            {currentData?.relics?.intelligence?.[idx] || 0}
                  </span>
                </div>
                      ))}
                </div>
                </div>
                  <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Image
                  src="/assetsoul/type/strenght.webp"
                  alt="Strength"
                  width={16}
                  height={16}
                  className="rounded"
                />
                      <span className="text-xs text-slate-400">STR</span>
              </div>
              <div className="flex items-center gap-2">
                      {Array.from({ length: 4 }).map((_, idx) => (
                        <div
                          key={`str-${idx}`}
                          className="flex items-center gap-1"
                        >
                  <Image
                            src={`/assetsoul/relics/str${idx + 1}.webp`}
                            alt={`STR ${idx + 1}`}
                    width={14}
                    height={14}
                    className="rounded"
                  />
                          <span className="text-xs font-bold text-slate-100">
                            {currentData?.relics?.strength?.[idx] || 0}
                  </span>
                </div>
                      ))}
                </div>
                </div>
                </div>
              </div>
            </div>

            {/* Books & New Artifacts */}
            <div className="col-span-2 grid grid-cols-1 md:grid-cols-2 gap-3 min-w-0">
              {/* Books */}
              <div className="flex items-center justify-between p-3 rounded-lg border border-slate-700/50 bg-slate-800/20 overflow-hidden min-w-0">
                <span className="text-sm font-semibold text-slate-300">
                  Books
                </span>
                <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
                  <div className="flex items-center gap-1">
                    <Image
                      src="/assetsoul/book/book.webp"
                      alt="Book of Heroes"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    <span className="text-sm font-bold text-slate-100">
                      {currentData?.book_progress
                        ? currentData.book_progress
                            .toFixed(2)
                            .replace(".", ",") + "%"
                        : "0%"}
                    </span>
                    {getImprovement(
                      "book_progress",
                      currentData?.book_progress,
                      prevMonthData
                    ) ? (
                      <span className="text-xs text-green-400 font-bold flex items-center">
                        <ArrowUpRight className="h-3 w-3" />
                        {getImprovement(
                          "book_progress",
                          currentData?.book_progress,
                          prevMonthData
                        )}
                        %
                      </span>
                    ) : prevMonthData?.book_progress !== undefined ? (
                      <span className="text-xs text-slate-500 font-bold">
                        =
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-1">
                    <Image
                      src="/assetsoul/book/book2.webp"
                      alt="Book of Light"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    <span className="text-sm font-bold text-slate-100">
                      {currentData?.book2_progress
                        ? currentData.book2_progress
                            .toFixed(2)
                            .replace(".", ",") + "%"
                        : "0%"}
                    </span>
                    {getImprovement(
                      "book2_progress",
                      currentData?.book2_progress,
                      prevMonthData
                    ) ? (
                      <span className="text-xs text-green-400 font-bold flex items-center">
                        <ArrowUpRight className="h-3 w-3" />
                        {getImprovement(
                          "book2_progress",
                          currentData?.book2_progress,
                          prevMonthData
                        )}
                        %
                      </span>
                    ) : prevMonthData?.book2_progress !== undefined ? (
                      <span className="text-xs text-slate-500 font-bold">
                        =
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-1">
                    <Image
                      src="/assetsoul/book/book3.webp"
                      alt="Book of Darkness"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    <span className="text-sm font-bold text-slate-100">
                      {currentData?.book3_progress
                        ? currentData.book3_progress
                            .toFixed(2)
                            .replace(".", ",") + "%"
                        : "0%"}
                    </span>
                    {getImprovement(
                      "book3_progress",
                      currentData?.book3_progress,
                      prevMonthData
                    ) ? (
                      <span className="text-xs text-green-400 font-bold flex items-center">
                        <ArrowUpRight className="h-3 w-3" />
                        {getImprovement(
                          "book3_progress",
                          currentData?.book3_progress,
                          prevMonthData
                        )}
                        %
                      </span>
                    ) : prevMonthData?.book3_progress !== undefined ? (
                      <span className="text-xs text-slate-500 font-bold">
                        =
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              {/* New Artifacts */}
              <div className="flex flex-col p-3 rounded-lg border border-slate-700/50 bg-slate-800/20 overflow-hidden min-w-0">
                <span className="text-sm font-semibold text-slate-300 mb-2">
                  New Artifacts
                </span>
                <div className="flex flex-wrap items-center gap-2 max-h-24 overflow-y-auto">
                  {getNewArtifacts().length > 0 ? (
                    getNewArtifacts().map((artifact) => (
                      <div
                        key={artifact.name}
                        className="flex items-center gap-1"
                      >
                        <Image
                          src={`/assetsoul/artifact/${artifact.name}.webp`}
                          alt={artifact.name}
                          width={20}
                          height={20}
                          className="rounded"
                        />
                        <span className="text-xs font-bold text-green-400">
                          +{artifact.count}
                          </span>
                      </div>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400">None</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-slate-600 bg-slate-800/60 backdrop-blur shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {member.avatar_url && (
              <Image
                src={member.avatar_url}
                alt={member.name}
                width={48}
                height={48}
                className="rounded-full border-2 border-slate-600"
              />
            )}
            <CardTitle className="text-xl text-slate-100">
              {member.name}
            </CardTitle>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setIsEditing(false)}
              variant="outline"
              size="sm"
              className="cursor-pointer border-slate-600 hover:bg-slate-700"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              size="sm"
              className="cursor-pointer bg-slate-600 hover:bg-slate-700"
            >
              <Save className="mr-2 h-4 w-4" />
              Save
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-slate-200">Journey Chapter</Label>
            <Input
              type="text"
              value={formData.journey_chapter || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  journey_chapter:
                    e.target.value === "" ? 0 : parseInt(e.target.value) || 0,
                })
              }
              className="border-slate-600 bg-slate-800/50 text-slate-100"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-200">Journey Stage</Label>
            <Input
              type="text"
              value={formData.journey_stage || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  journey_stage:
                    e.target.value === "" ? 0 : parseInt(e.target.value) || 0,
                })
              }
              onBlur={(e) => {
                if (e.target.value === "") {
                  setFormData({ ...formData, journey_stage: 0 });
                }
              }}
              className="border-slate-600 bg-slate-800/50 text-slate-100"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-200 flex items-center gap-2">
              <Image
                src="/assetsoul/tos.webp"
                alt="ToS"
                width={18}
                height={18}
                className="rounded"
              />
              ToS Level
            </Label>
            <Input
              type="text"
              value={formData.tos_level || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  tos_level:
                    e.target.value === "" ? 0 : parseInt(e.target.value) || 0,
                })
              }
              className="border-slate-600 bg-slate-800/50 text-slate-100"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-200 flex items-center gap-2">
              <Image
                src="/assetsoul/ton.webp"
                alt="ToN"
                width={18}
                height={18}
                className="rounded"
              />
              ToN Level
            </Label>
            <Input
              type="text"
              value={formData.ton_level || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  ton_level:
                    e.target.value === "" ? 0 : parseInt(e.target.value) || 0,
                })
              }
              className="border-slate-600 bg-slate-800/50 text-slate-100"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-200">GvG Power</Label>
            <Input
              type="text"
              value={formData.power || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  power:
                    e.target.value === "" ? 0 : parseInt(e.target.value) || 0,
                })
              }
              className="border-slate-600 bg-slate-800/50 text-slate-100"
            />
          </div>
          {/* Tombs */}
          <div className="space-y-2">
            <Label className="text-slate-200 flex items-center gap-2">
              <Image
                src="/assetsoul/elf.webp"
                alt="Elf"
                width={18}
                height={18}
                className="rounded"
              />
              Tomb Elf
            </Label>
            <Input
              type="text"
              value={formData.tomb_elf || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  tomb_elf:
                    e.target.value === "" ? 0 : parseInt(e.target.value) || 0,
                })
              }
              className="border-slate-600 bg-slate-800/50 text-slate-100"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-200 flex items-center gap-2">
              <Image
                src="/assetsoul/human.webp"
                alt="Human"
                width={18}
                height={18}
                className="rounded"
              />
              Tomb Human
            </Label>
            <Input
              type="text"
              value={formData.tomb_human || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  tomb_human:
                    e.target.value === "" ? 0 : parseInt(e.target.value) || 0,
                })
              }
              className="border-slate-600 bg-slate-800/50 text-slate-100"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-200 flex items-center gap-2">
              <Image
                src="/assetsoul/horde.webp"
                alt="Horde"
                width={18}
                height={18}
                className="rounded"
              />
              Tomb Horde
            </Label>
            <Input
              type="text"
              value={formData.tomb_horde || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  tomb_horde:
                    e.target.value === "" ? 0 : parseInt(e.target.value) || 0,
                })
              }
              className="border-slate-600 bg-slate-800/50 text-slate-100"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-200 flex items-center gap-2">
              <Image
                src="/assetsoul/ld.webp"
                alt="L/D"
                width={16}
                height={16}
                className="rounded w-4 h-4"
              />
              Tomb L/D
            </Label>
            <Input
              type="text"
              value={formData.tomb_ld || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  tomb_ld:
                    e.target.value === "" ? 0 : parseInt(e.target.value) || 0,
                })
              }
              className="border-slate-600 bg-slate-800/50 text-slate-100"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-200 flex items-center gap-2">
              <Image
                src="/assetsoul/undead.webp"
                alt="Undead"
                width={18}
                height={18}
                className="rounded"
              />
              Tomb Undead
            </Label>
            <Input
              type="text"
              value={formData.tomb_undead || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  tomb_undead:
                    e.target.value === "" ? 0 : parseInt(e.target.value) || 0,
                })
              }
              className="border-slate-600 bg-slate-800/50 text-slate-100"
            />
          </div>
          {/* Relics */}
          <div className="space-y-2">
            <Label className="text-slate-200 flex items-center gap-2">
              <Image
                src="/assetsoul/type/agility.webp"
                alt="Agility"
                width={18}
                height={18}
                className="rounded"
              />
              Relics AGI
            </Label>
            <div className="grid grid-cols-2 gap-2">
              {[0, 1, 2, 3].map((index) => (
                <div key={`agi-${index}`} className="flex items-center gap-2">
                  <Image
                    src={`/assetsoul/relics/agi${index + 1}.webp`}
                    alt={`AGI ${index + 1}`}
                    width={16}
                    height={16}
                    className="rounded"
                  />
                  <Input
                    type="text"
                    placeholder="0-60"
                    value={formData.relics.agility[index] || ""}
                    onChange={(e) => {
                      const newAgility = [...formData.relics.agility];
                      newAgility[index] =
                        e.target.value === ""
                          ? 0
                          : parseInt(e.target.value) || 0;
                      setFormData({
                        ...formData,
                        relics: { ...formData.relics, agility: newAgility },
                      });
                    }}
                    className="border-slate-600 bg-slate-800/50 text-slate-100 w-20"
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-slate-200 flex items-center gap-2">
              <Image
                src="/assetsoul/type/intelligence.webp"
                alt="Intelligence"
                width={18}
                height={18}
                className="rounded"
              />
              Relics INT
            </Label>
            <div className="grid grid-cols-2 gap-2">
              {[0, 1, 2, 3].map((index) => (
                <div key={`int-${index}`} className="flex items-center gap-2">
                  <Image
                    src={`/assetsoul/relics/int${index + 1}.webp`}
                    alt={`INT ${index + 1}`}
                    width={16}
                    height={16}
                    className="rounded"
                  />
                  <Input
                    type="text"
                    placeholder="0-60"
                    value={formData.relics.intelligence[index] || ""}
                    onChange={(e) => {
                      const newIntelligence = [...formData.relics.intelligence];
                      newIntelligence[index] =
                        e.target.value === ""
                          ? 0
                          : parseInt(e.target.value) || 0;
                      setFormData({
                        ...formData,
                        relics: {
                          ...formData.relics,
                          intelligence: newIntelligence,
                        },
                      });
                    }}
                    className="border-slate-600 bg-slate-800/50 text-slate-100 w-20"
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-slate-200 flex items-center gap-2">
              <Image
                src="/assetsoul/type/strenght.webp"
                alt="Strength"
                width={18}
                height={18}
                className="rounded"
              />
              Relics STR
            </Label>
            <div className="grid grid-cols-2 gap-2">
              {[0, 1, 2, 3].map((index) => (
                <div key={`str-${index}`} className="flex items-center gap-2">
                  <Image
                    src={`/assetsoul/relics/str${index + 1}.webp`}
                    alt={`STR ${index + 1}`}
                    width={16}
                    height={16}
                    className="rounded"
                  />
                  <Input
                    type="text"
                    placeholder="0-60"
                    value={formData.relics.strength[index] || ""}
                    onChange={(e) => {
                      const newStrength = [...formData.relics.strength];
                      newStrength[index] =
                        e.target.value === ""
                          ? 0
                          : parseInt(e.target.value) || 0;
                      setFormData({
                        ...formData,
                        relics: { ...formData.relics, strength: newStrength },
                      });
                    }}
                    className="border-slate-600 bg-slate-800/50 text-slate-100 w-20"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-2 space-y-3">
            <Label className="text-slate-200 flex items-center gap-2">
              <Image
                src="/assetsoul/artifact/branch_of_beginnings.webp"
                alt="Artifacts"
                width={18}
                height={18}
                className="rounded"
              />
              Artifacts
            </Label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
              {ARTIFACTS.map((artifact) => {
                const currentCount = formData.artifacts?.[artifact] ?? 0;
                const previousCount = artifactBaseline[artifact] ?? 0;
                const delta = currentCount - previousCount;
                return (
                  <div
                    key={artifact}
                    className="rounded-lg border border-slate-700/50 bg-slate-800/30 p-3 flex flex-col gap-2"
                  >
                    <div className="flex items-center gap-3">
                      <Image
                        src={`/assetsoul/artifact/${artifact}.webp`}
                        alt={artifact}
                        width={32}
                        height={32}
                        className="rounded"
                      />
                      <span className="text-lg font-semibold text-slate-100">
                        {currentCount}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 w-8 border-slate-600 hover:bg-slate-700 cursor-pointer"
                        onClick={() => adjustArtifactCount(artifact, -1)}
                      >
                        -1
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 w-8 border-slate-600 hover:bg-slate-700 cursor-pointer"
                        onClick={() => incrementArtifactCount(artifact)}
                      >
                        +1
                      </Button>
                    </div>
                    <div className="text-xs text-slate-500">
                      Prev {previousCount}
                      {delta > 0 ? (
                        <span className="text-green-400 font-semibold ml-1">
                          (+{delta})
                        </span>
                      ) : delta < 0 ? (
                        <span className="text-red-400 font-semibold ml-1">
                          ({delta})
                        </span>
                      ) : (
                        <span className="ml-1">(0)</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Books */}
          <div className="space-y-2">
            <Label className="text-slate-200 flex items-center gap-2">
              <Image
                src="/assetsoul/book/book.webp"
                alt="Book 1"
                width={18}
                height={18}
                className="rounded"
              />
              Book of Heroes (%)
            </Label>
            <Input
              type="number"
              step="0.01"
              value={formData.book_progress}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  book_progress: parseFloat(e.target.value) || 0,
                })
              }
              className="border-slate-600 bg-slate-800/50 text-slate-100"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-200 flex items-center gap-2">
              <Image
                src="/assetsoul/book/book2.webp"
                alt="Book 2"
                width={18}
                height={18}
                className="rounded"
              />
              Book of Light (%)
            </Label>
            <Input
              type="number"
              step="0.01"
              value={formData.book2_progress}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  book2_progress: parseFloat(e.target.value) || 0,
                })
              }
              className="border-slate-600 bg-slate-800/50 text-slate-100"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-200 flex items-center gap-2">
              <Image
                src="/assetsoul/book/book3.webp"
                alt="Book 3"
                width={18}
                height={18}
                className="rounded"
              />
              Book of Darkness (%)
            </Label>
            <Input
              type="number"
              step="0.01"
              value={formData.book3_progress}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  book3_progress: parseFloat(e.target.value) || 0,
                })
              }
              className="border-slate-600 bg-slate-800/50 text-slate-100"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ProgressRow({
  label,
  value,
  icon,
  improvement,
  hasPreviousData,
}: {
  label: string;
  value: string | number;
  icon?: string;
  improvement?: string;
  hasPreviousData?: boolean;
}) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg border border-slate-700/50 bg-slate-800/20 hover:bg-slate-800/30 transition-colors min-w-0">
      <div className="flex items-center gap-2 min-w-0">
        {icon && (
          <Image
            src={icon}
            alt={label}
            width={20}
            height={20}
            className="rounded"
          />
        )}
        <span className="text-sm font-semibold text-slate-300 truncate">
          {label}
        </span>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <span className="text-sm font-bold text-slate-100">{value}</span>
        {improvement ? (
          <span className="text-xs text-green-400 font-bold flex items-center gap-0.5">
            <ArrowUpRight className="h-3 w-3" />
            {improvement}
          </span>
        ) : hasPreviousData ? (
          <span className="text-xs text-slate-500 font-bold">=</span>
        ) : null}
      </div>
    </div>
  );
}
