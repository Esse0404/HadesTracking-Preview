"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { DashboardHeader } from "@/components/dashboard-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Minus,
  Edit2,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import BackgroundImage from "next/image";
import { UpdateDayScoresDialog } from "@/components/update-day-scores-dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Event {
  id: string;
  mimic1: string;
  mimic2: string;
  mimic3: string;
  date_start: string;
  date_end: string;
  is_active: boolean;
}

interface Member {
  id: string;
  name: string;
  avatar_url?: string | null;
}

interface Score {
  id: string;
  member_id: string;
  day: number;
  mimic_name: string;
  score: number;
}

interface PlayerData {
  member: Member;
  scores: Score[];
  max: Record<string, number>;
  avg: Record<string, number>;
  total: Record<string, number>;
  currentMax: Record<string, number>;
  improvement: Record<string, number>;
}

export default function MimicEventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [scores, setScores] = useState<Score[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [rankings, setRankings] = useState<Record<string, number>>({});
  const [completeDialogOpen, setCompleteDialogOpen] = useState(false);
  const [rankInputs, setRankInputs] = useState<Record<string, string>>({});
  const [rankError, setRankError] = useState("");
  const [isCompleting, setIsCompleting] = useState(false);
  const [activeMimicTab, setActiveMimicTab] = useState<string>("");
  const [completePassword, setCompletePassword] = useState("");
  const [completePasswordError, setCompletePasswordError] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (completeDialogOpen && event) {
      const mimics = [event.mimic1, event.mimic2, event.mimic3];
      const defaults = mimics.reduce<Record<string, string>>((acc, mimic) => {
        acc[mimic] = rankings[mimic] ? String(rankings[mimic]) : "";
        return acc;
      }, {});
      setRankInputs(defaults);
      setRankError("");
    }

    if (!completeDialogOpen) {
      setRankError("");
    }
  }, [completeDialogOpen, event, rankings]);

  // Initialize active tab to first mimic when event loads
  useEffect(() => {
    if (event && !activeMimicTab) {
      setActiveMimicTab(event.mimic1);
    }
  }, [event, activeMimicTab]);

  // Reset complete password when dialog closes
  const resetCompleteState = () => {
    setCompletePassword("");
    setCompletePasswordError("");
  };

  const loadData = async () => {
    try {
      const { id } = await params;

      // Load all data in parallel
      const [eventResponse, membersResponse, scoresResponse, rankingsResponse] =
        await Promise.all([
          fetch(`/api/mimic-events?id=${id}`),
          fetch("/api/members"),
          fetch(`/api/mimic-event-scores?event_id=${id}`),
          fetch(`/api/mimic-event-rankings?event_id=${id}`),
        ]);

      const eventData = await eventResponse.json();
      const membersData = await membersResponse.json();
      const scoresData = await scoresResponse.json();
      const rankingsData = await rankingsResponse.json();

      setEvent(eventData.event);
      setMembers(membersData.members || []);
      setScores(scoresData.scores || []);

      const rankingMap = (rankingsData.rankings || []).reduce(
        (
          acc: Record<string, number>,
          entry: { mimic_name: string; rank: number }
        ) => {
          acc[entry.mimic_name] = entry.rank;
          return acc;
        },
        {}
      );
      setRankings(rankingMap);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getPlayerData = (member: Member, mimics: string[]): PlayerData => {
    const playerScores = scores.filter((s) => s.member_id === member.id);

    const max: Record<string, number> = {};
    const avg: Record<string, number> = {};
    const total: Record<string, number> = {};
    const currentMax: Record<string, number> = {};

    mimics.forEach((mimic) => {
      const mimicScores = playerScores
        .filter((s) => s.mimic_name === mimic)
        .map((s) => s.score);

      max[mimic] = mimicScores.length > 0 ? Math.max(...mimicScores) : 0;

      const sum = mimicScores.reduce((a, b) => a + b, 0);
      total[mimic] = sum;
      avg[mimic] = mimicScores.length > 0 ? sum / mimicScores.length : 0;

      // TODO: Load from progress table
      currentMax[mimic] = 0;
    });

    const improvement: Record<string, number> = {};
    mimics.forEach((mimic) => {
      improvement[mimic] = max[mimic] - currentMax[mimic];
    });

    return {
      member,
      scores: playerScores,
      max,
      avg,
      total,
      currentMax,
      improvement,
    };
  };

  const formatNumber = (num: number | string): string => {
    const n = typeof num === "string" ? parseInt(num) || 0 : num;
    if (n === 0) return "—";
    // Always show as millions (divided by 1,000,000)
    const millions = n / 1000000;
    // Format with dots as separator, no decimals
    return millions.toLocaleString("de-DE", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  const getScore = (playerData: PlayerData, day: number, mimicName: string) => {
    const score = playerData.scores.find(
      (s) => s.day === day && s.mimic_name === mimicName
    );
    return score?.score || "";
  };

  const handleEdit = (
    memberId: string,
    day: number,
    mimicName: string,
    currentScore: number | string
  ) => {
    const key = `${memberId}-${day}-${mimicName}`;
    setEditing(key);
    // Format the value with thousand separators for display in input
    const numericValue =
      typeof currentScore === "string"
        ? parseInt(currentScore) || 0
        : currentScore;
    setEditValue(numericValue.toLocaleString("de-DE"));
  };

  const handleSave = async (
    memberId: string,
    day: number,
    mimicName: string
  ) => {
    // Remove thousand separators before parsing
    const cleanValue = editValue.replace(/\./g, "");
    const score = parseInt(cleanValue) || 0;

    const res = await fetch("/api/mimic-event-scores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event_id: (await params).id,
        member_id: memberId,
        day,
        mimic_name: mimicName,
        score,
      }),
    });

    if (res.ok) {
      setEditing(null);
      loadData();
    }
  };

  const handleEditValueChange = (value: string) => {
    // Remove all non-digit characters
    const digitsOnly = value.replace(/\D/g, "");

    if (digitsOnly === "") {
      setEditValue("");
      return;
    }

    // Parse and format with thousand separators
    const numeric = parseInt(digitsOnly);
    setEditValue(numeric.toLocaleString("de-DE"));
  };

  // Memoize player data to avoid recalculating on every render
  const playerDataMap = useMemo(() => {
    if (!event) return new Map();
    const mimics = [event.mimic1, event.mimic2, event.mimic3];
    const map = new Map();
    members.forEach((member) => {
      map.set(member.id, getPlayerData(member, mimics));
    });
    return map;
  }, [members, scores, event]);

  // Sort members by selected mimic total
  const sortedMembers = useMemo(() => {
    if (!event || !activeMimicTab) return members;

    return [...members].sort((a, b) => {
      const aData = playerDataMap.get(a.id);
      const bData = playerDataMap.get(b.id);

      if (!aData || !bData) return 0;

      const aTotal = aData.total[activeMimicTab] || 0;
      const bTotal = bData.total[activeMimicTab] || 0;

      return bTotal - aTotal; // Descending order
    });
  }, [members, playerDataMap, event, activeMimicTab]);

  // Calculate top 10 totals sum for each mimic
  const top10Totals = useMemo(() => {
    if (!event) return {};
    const result: Record<string, number> = {};
    const mimics = [event.mimic1, event.mimic2, event.mimic3];

    mimics.forEach((mimic) => {
      const totals = sortedMembers
        .map((member) => {
          const data = playerDataMap.get(member.id);
          return data ? data.total[mimic] || 0 : 0;
        })
        .sort((a, b) => b - a) // Descending order
        .slice(0, 10); // Top 10

      result[mimic] = totals.reduce((sum, total) => sum + total, 0);
    });

    return result;
  }, [sortedMembers, playerDataMap, event]);

  if (isLoading || !event) {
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
          <main className="ml-0 md:ml-64 container mx-auto px-4 py-8 transition-all">
            <p className="text-slate-400">Loading...</p>
          </main>
        </div>
      </div>
    );
  }

  const mimics = [event.mimic1, event.mimic2, event.mimic3];

  const handleCompleteEvent = async () => {
    if (!event) return;

    const ranksPayload: Record<string, number> = {};
    for (const mimic of mimics) {
      const value = rankInputs[mimic];
      if (!value) {
        setRankError("Please provide a ranking for each mimic");
        return;
      }
      const parsed = parseInt(value, 10);
      if (Number.isNaN(parsed) || parsed <= 0) {
        setRankError("Rankings must be positive numbers");
        return;
      }
      ranksPayload[mimic] = parsed;
    }

    setRankError("");
    setCompletePasswordError("");
    setIsCompleting(true);

    try {
      const response = await fetch(`/api/mimic-events/${event.id}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rankings: ranksPayload,
          password: completePassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 403) {
          setCompletePasswordError("Incorrect password");
        } else if (data?.error) {
          setRankError(data.error);
        } else {
          setRankError("Unable to complete event. Try again.");
        }
        setIsCompleting(false);
        return;
      }

      setCompleteDialogOpen(false);
      await loadData();
      setIsCompleting(false);
    } catch (error) {
      console.error("Error completing mimic event:", error);
      setRankError("Connection error");
      setIsCompleting(false);
    }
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
            <Link href="/mimic-events">
              <Button
                variant="ghost"
                className="mb-6 text-slate-400 hover:bg-slate-500/10 hover:text-slate-200 cursor-pointer"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Events
              </Button>
            </Link>

            <div className="mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <h1 className="text-4xl font-bold text-slate-100 mb-2">
                  {new Date(event.date_start).toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })}
                  {event.is_active && (
                    <span className="ml-4 px-3 py-1 text-sm font-bold text-red-400 bg-red-400/10 rounded-full">
                      ACTIVE
                    </span>
                  )}
                </h1>
                <p className="text-slate-400">
                  {new Date(event.date_start).toLocaleDateString()} -{" "}
                  {new Date(event.date_end).toLocaleDateString()}
                </p>
              </div>
              {event.is_active && (
                <Button
                  onClick={() => setCompleteDialogOpen(true)}
                  className="bg-orange-600 hover:bg-orange-500 text-white cursor-pointer self-start"
                >
                  Complete Event
                </Button>
              )}
            </div>

            <div className="mb-6 grid gap-3 sm:grid-cols-3">
              {mimics.map((mimic) => (
                <div
                  key={`ranking-${mimic}`}
                  className="rounded-lg border border-orange-500/30 bg-slate-900/50 px-4 py-3 flex flex-col"
                >
                  {/* Header con immagine e nome centrato */}
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Image
                      src={`/assetsoul/${mimic}.webp`}
                      alt={mimic}
                      width={24}
                      height={24}
                      className="rounded"
                    />
                    <p className="text-sm uppercase tracking-wide text-slate-300 font-semibold">
                      {mimic}
                    </p>
                  </div>

                  {/* Linea di separazione orizzontale */}
                  <div className="w-full h-px bg-slate-500 mb-3"></div>

                  {/* Sezione inferiore divisa verticalmente */}
                  <div className="flex flex-1">
                    {/* Lato sinistro: Rank */}
                    <div className="flex-1 text-center">
                      <p className="text-xs text-slate-400 font-semibold mb-1">
                        Guild Rank
                      </p>
                      <p className="text-lg font-bold text-orange-200">
                        {rankings[mimic] ? `#${rankings[mimic]}` : "—"}
                      </p>
                    </div>

                    {/* Linea di separazione verticale */}
                    <div className="w-px bg-slate-500 mx-2"></div>

                    {/* Lato destro: Top 10 Total */}
                    <div className="flex-1 text-center">
                      <p className="text-xs text-slate-400 font-semibold mb-1">
                        Guild Total DMG
                      </p>
                      <p className="text-lg font-bold text-slate-100">
                        {formatNumber(Math.round(top10Totals[mimic] || 0))}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Tabs for Mimics */}
            <Tabs
              value={activeMimicTab}
              onValueChange={setActiveMimicTab}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-3 bg-slate-800/50">
                {mimics.map((mimic) => (
                  <TabsTrigger
                    key={mimic}
                    value={mimic}
                    className="flex items-center gap-2 text-white data-[state=active]:bg-orange-600 data-[state=active]:text-white"
                  >
                    <Image
                      src={`/assetsoul/${mimic}.webp`}
                      alt={mimic}
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    {mimic}
                  </TabsTrigger>
                ))}
              </TabsList>

              {mimics.map((mimic) => (
                <TabsContent key={mimic} value={mimic} className="mt-6">
                  {/* Table for this mimic */}
                  <div className="overflow-x-auto rounded-lg border border-slate-700">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-slate-800/80">
                          <th className="p-4 text-left text-slate-200 font-bold sticky left-0 bg-slate-800/95 border-r border-slate-600 z-10 max-w-[200px]">
                            Player
                          </th>
                          {Array.from({ length: 7 }, (_, i) => i + 1).map(
                            (day) => (
                              <th
                                key={day}
                                className="p-3 text-center text-slate-200 font-bold border-r border-slate-700/50"
                              >
                                <div className="flex items-center justify-center gap-2">
                                  <span>Day {day}</span>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => {
                                      setSelectedDay(day);
                                      setDialogOpen(true);
                                    }}
                                    className="h-6 w-6 p-0 hover:bg-slate-700"
                                  >
                                    <Edit2 className="h-3 w-3 cursor-pointer" />
                                  </Button>
                                </div>
                              </th>
                            )
                          )}
                          <th className="p-3 text-center text-slate-200 font-bold border-r border-slate-700/50">
                            Total
                          </th>
                          <th className="p-3 text-center text-slate-200 font-bold">
                            Avg 7d
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {sortedMembers.map((member, index) => {
                          const playerData = playerDataMap.get(member.id);
                          if (!playerData) return null;
                          return (
                            <tr
                              key={member.id}
                              className={`hover:bg-slate-800/40 transition-colors ${
                                index % 2 === 0
                                  ? "bg-slate-900/20"
                                  : "bg-slate-900/10"
                              } ${
                                index === 9 ? "border-b border-red-500" : ""
                              }`}
                            >
                              <td className="p-4 sticky left-0 bg-slate-900/95 border-r border-slate-600 font-semibold text-slate-100 max-w-[200px]">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="text-green-400 font-bold text-sm flex-shrink-0 w-8">
                                    #{index + 1}
                                  </span>
                                  {member.avatar_url && (
                                    <Image
                                      src={member.avatar_url}
                                      alt={member.name}
                                      width={28}
                                      height={28}
                                      className="rounded-full border border-slate-600 flex-shrink-0"
                                    />
                                  )}
                                  <span className="truncate">
                                    {member.name}
                                  </span>
                                </div>
                              </td>
                              {Array.from({ length: 7 }, (_, i) => i + 1).map(
                                (day) => {
                                  const score = getScore(
                                    playerData,
                                    day,
                                    mimic
                                  );
                                  const editKey = `${member.id}-${day}-${mimic}`;
                                  const isEditing = editing === editKey;
                                  const isMax =
                                    score &&
                                    playerData.max[mimic] &&
                                    Number(score) === playerData.max[mimic];

                                  return (
                                    <td
                                      key={`${day}-${mimic}`}
                                      className={`p-3 border-r border-slate-700/50 text-center ${
                                        isMax ? "bg-green-500/30 font-bold" : ""
                                      }`}
                                    >
                                      {isEditing ? (
                                        <Input
                                          type="text"
                                          value={editValue}
                                          onChange={(e) =>
                                            handleEditValueChange(
                                              e.target.value
                                            )
                                          }
                                          onBlur={() =>
                                            handleSave(member.id, day, mimic)
                                          }
                                          onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                              handleSave(member.id, day, mimic);
                                            }
                                          }}
                                          autoFocus
                                          className="w-32 mx-auto border-slate-600 bg-slate-800/50 text-slate-100"
                                        />
                                      ) : (
                                        <div
                                          onClick={() =>
                                            handleEdit(
                                              member.id,
                                              day,
                                              mimic,
                                              score
                                            )
                                          }
                                          className="cursor-pointer hover:bg-slate-800/50 px-2 py-1 rounded text-slate-100"
                                        >
                                          {score ? formatNumber(score) : "—"}
                                        </div>
                                      )}
                                    </td>
                                  );
                                }
                              )}
                              <td className="p-3 text-center text-slate-100 font-bold text-xl border-r border-slate-700/50">
                                {formatNumber(
                                  Math.round(playerData.total[mimic] || 0)
                                )}
                              </td>
                              <td className="p-3 text-center text-slate-100 font-bold text-lg">
                                {(() => {
                                  // Count days with actual scores (> 0)
                                  const daysWithScores = Array.from(
                                    { length: 7 },
                                    (_, i) => i + 1
                                  ).filter((day) => {
                                    const score = getScore(
                                      playerData,
                                      day,
                                      mimic
                                    );
                                    return (
                                      score && parseInt(score.toString()) > 0
                                    );
                                  }).length;

                                  const avg =
                                    daysWithScores > 0
                                      ? Math.round(
                                          (playerData.total[mimic] || 0) /
                                            daysWithScores
                                        )
                                      : 0;

                                  return formatNumber(avg);
                                })()}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </TabsContent>
              ))}
            </Tabs>

            {/* Update Day Scores Dialog */}
            {event && (
              <UpdateDayScoresDialog
                isOpen={dialogOpen}
                onClose={() => setDialogOpen(false)}
                day={selectedDay}
                members={members}
                mimics={mimics}
                existingScores={scores}
                eventId={event.id}
                onSave={loadData}
              />
            )}

            {event && (
              <AlertDialog
                open={completeDialogOpen}
                onOpenChange={(open) => {
                  setCompleteDialogOpen(open);
                  if (!open) resetCompleteState();
                }}
              >
                <AlertDialogContent className="bg-slate-900 border border-slate-700">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="text-slate-100">
                      Complete Mimic Event
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-slate-400">
                      Enter the ranking achieved for each mimic to mark this
                      event as completed.
                    </AlertDialogDescription>
                    <div className="mt-4 space-y-4">
                      <div className="space-y-2">
                        <Label
                          htmlFor="complete-password"
                          className="text-slate-200"
                        >
                          Enter password to confirm completion:
                        </Label>
                        <Input
                          id="complete-password"
                          type="password"
                          value={completePassword}
                          onChange={(e) => setCompletePassword(e.target.value)}
                          className="border-slate-600 bg-slate-800/50 text-slate-100"
                          placeholder="Enter password..."
                          disabled={isCompleting}
                        />
                        {completePasswordError && (
                          <p className="text-sm text-red-400">
                            {completePasswordError}
                          </p>
                        )}
                      </div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        {mimics.map((mimic) => (
                          <div key={`complete-${mimic}`} className="space-y-2">
                            <Label
                              htmlFor={`rank-${mimic}`}
                              className="text-slate-200 text-sm"
                            >
                              {mimic.toUpperCase()}
                            </Label>
                            <Input
                              id={`rank-${mimic}`}
                              type="number"
                              min={1}
                              value={rankInputs[mimic] || ""}
                              onChange={(e) =>
                                setRankInputs((prev) => ({
                                  ...prev,
                                  [mimic]: e.target.value,
                                }))
                              }
                              disabled={isCompleting}
                              placeholder="Enter rank"
                              className="border-slate-600 bg-slate-800/60 text-slate-100"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                    {rankError && (
                      <p className="text-sm text-red-400 font-semibold mt-2">
                        {rankError}
                      </p>
                    )}
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel
                      disabled={isCompleting}
                      className="bg-slate-700 hover:bg-slate-600 text-slate-200"
                    >
                      Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleCompleteEvent}
                      disabled={isCompleting || !completePassword}
                      className="bg-orange-600 hover:bg-orange-500 text-white"
                    >
                      {isCompleting ? "Completing..." : "Complete"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
