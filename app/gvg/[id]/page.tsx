"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardHeader } from "@/components/dashboard-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import BackgroundImage from "next/image";
import {
  getFieldImage,
  getFieldDisplayName,
  capitalizeTeamName,
} from "@/lib/gvg-field-names";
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

interface GvgEvent {
  id: string;
  date: string;
  status: string;
  opponent_team_name?: string | null;
}

interface Field {
  id: string;
  field_number: number;
  our_player_ids: string[];
  opponent_names: string[];
}

interface Battle {
  id?: string;
  field_id: string;
  our_player_id?: string | null;
  opponent_index?: number | null;
  stars: number;
  updated_at?: string | null;
}

interface Member {
  id: string;
  name: string;
  avatar_url?: string | null;
}

export default function GvgEventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const [event, setEvent] = useState<GvgEvent | null>(null);
  const [fields, setFields] = useState<Field[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [battles, setBattles] = useState<Battle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [showCompleteDialog, setShowCompleteDialog] = useState(false);
  const [currentRanking, setCurrentRanking] = useState<number | null>(null);
  const [rankInput, setRankInput] = useState("");
  const [rankError, setRankError] = useState("");
  const [completePassword, setCompletePassword] = useState("");
  const [completePasswordError, setCompletePasswordError] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  // Reset complete password when dialog closes
  const resetCompleteState = () => {
    setCompletePassword("");
    setCompletePasswordError("");
  };

  useEffect(() => {
    if (showCompleteDialog) {
      setRankError("");
      setRankInput((prev) =>
        prev ? prev : currentRanking !== null ? String(currentRanking) : ""
      );
    } else {
      setRankInput("");
      setRankError("");
      resetCompleteState();
    }
  }, [showCompleteDialog, currentRanking]);

  const loadData = async () => {
    try {
      const { id } = await params;

      // Load event, fields, members, and battles
      const [eventResponse, membersResponse] = await Promise.all([
        fetch(`/api/gvg-events?id=${id}`),
        fetch("/api/members"),
      ]);

      const eventData = await eventResponse.json();
      const membersData = await membersResponse.json();

      if (eventData.event) {
        setEvent(eventData.event);

        // Load fields for this event
        const fieldsResponse = await fetch(`/api/gvg-events/${id}/fields`);
        const fieldsData = await fieldsResponse.json();
        if (fieldsData.fields) {
          setFields(fieldsData.fields);

          // Load battles for all fields
          const fieldIds = fieldsData.fields.map((f: Field) => f.id);
          if (fieldIds.length > 0) {
            const battlesResponse = await fetch(
              `/api/gvg-battles?field_ids=${fieldIds.join(",")}`
            );
            const battlesData = await battlesResponse.json();
            if (battlesData.battles) {
              setBattles(battlesData.battles);
            }
          }
        }
      }

      if (membersData.members) setMembers(membersData.members);

      try {
        const rankingsResponse = await fetch("/api/gvg-rankings?limit=1");
        if (rankingsResponse.ok) {
          const rankingsData = await rankingsResponse.json();
          if (rankingsData.rankings && rankingsData.rankings.length > 0) {
            setCurrentRanking(rankingsData.rankings[0].rank ?? null);
          }
        }
      } catch (rankError) {
        console.error("Error loading current GVG ranking:", rankError);
      }
    } catch (error) {
      console.error("Error loading GVG data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getMemberName = (memberId: string) => {
    return members.find((m) => m.id === memberId)?.name || "Unknown";
  };

  const getPlayerStars = (fieldId: string, playerId: string): number => {
    const battle = battles.find(
      (b) => b.field_id === fieldId && b.our_player_id === playerId
    );
    return battle?.stars ?? 0;
  };

  const getOpponentStars = (fieldId: string, opponentIndex: number): number => {
    const battle = battles.find(
      (b) => b.field_id === fieldId && b.opponent_index === opponentIndex
    );
    return battle?.stars ?? 0;
  };

  const calculateFieldStars = (field: Field) => {
    const fieldBattles = battles.filter((b) => b.field_id === field.id);

    // Group by player_id (for our players) or opponent_index (for opponents)
    // and take only the most recent one for each (by updated_at or just take one if duplicates exist)
    const ourBattlesByPlayer = new Map<string, (typeof battles)[0]>();
    const opponentBattlesByIndex = new Map<number, (typeof battles)[0]>();

    fieldBattles.forEach((battle) => {
      if (battle.our_player_id !== null && battle.our_player_id !== undefined) {
        // For our players: keep only one battle per player (the most recent)
        const existing = ourBattlesByPlayer.get(battle.our_player_id);
        if (!existing) {
          ourBattlesByPlayer.set(battle.our_player_id, battle);
        } else if (
          battle.updated_at &&
          existing.updated_at &&
          new Date(battle.updated_at) > new Date(existing.updated_at)
        ) {
          ourBattlesByPlayer.set(battle.our_player_id, battle);
        } else if (
          battle.id &&
          existing.id &&
          !battle.updated_at &&
          !existing.updated_at
        ) {
          // If no updated_at, use id as tiebreaker (higher id = more recent)
          if (battle.id > existing.id) {
            ourBattlesByPlayer.set(battle.our_player_id, battle);
          }
        }
      }
      if (
        battle.opponent_index !== null &&
        battle.opponent_index !== undefined
      ) {
        // For opponents: keep only one battle per opponent index (the most recent)
        const existing = opponentBattlesByIndex.get(battle.opponent_index);
        if (!existing) {
          opponentBattlesByIndex.set(battle.opponent_index, battle);
        } else if (
          battle.updated_at &&
          existing.updated_at &&
          new Date(battle.updated_at) > new Date(existing.updated_at)
        ) {
          opponentBattlesByIndex.set(battle.opponent_index, battle);
        } else if (
          battle.id &&
          existing.id &&
          !battle.updated_at &&
          !existing.updated_at
        ) {
          // If no updated_at, use id as tiebreaker (higher id = more recent)
          if (battle.id > existing.id) {
            opponentBattlesByIndex.set(battle.opponent_index, battle);
          }
        }
      }
    });

    const ourTotal = Array.from(ourBattlesByPlayer.values()).reduce(
      (sum, b) => sum + (b.stars || 0),
      0
    );
    const opponentTotal = Array.from(opponentBattlesByIndex.values()).reduce(
      (sum, b) => sum + (b.stars || 0),
      0
    );

    return { our: ourTotal, opponent: opponentTotal };
  };

  const getFieldWinner = (field: Field): "our" | "opponent" | "tie" | null => {
    const stars = calculateFieldStars(field);
    if (stars.our > stars.opponent) return "our";
    if (stars.opponent > stars.our) return "opponent";
    if (stars.our === stars.opponent && stars.our > 0) return "tie";
    return null;
  };

  const calculateGvgWinner = (): "our" | "opponent" | null => {
    let ourWins = 0;
    let opponentWins = 0;

    fields.forEach((field) => {
      const winner = getFieldWinner(field);
      if (winner === "our") ourWins++;
      else if (winner === "opponent") opponentWins++;
    });

    if (ourWins >= 3) return "our";
    if (opponentWins >= 3) return "opponent";
    return null;
  };

  const saveStars = async (
    fieldId: string,
    playerId: string | null,
    opponentIndex: number | null,
    stars: number
  ) => {
    setIsSaving(true);
    try {
      const response = await fetch("/api/gvg-battles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          field_id: fieldId,
          our_player_id: playerId,
          opponent_index: opponentIndex,
          stars,
        }),
      });

      const data = await response.json();

      if (response.ok && data.battle) {
        // Update battles state immediately with the returned battle data
        setBattles((prevBattles) => {
          // Remove any existing battle for this field_id + player combination
          const filtered = prevBattles.filter((b) => {
            if (playerId) {
              // For our players
              return !(b.field_id === fieldId && b.our_player_id === playerId);
            } else if (opponentIndex !== null) {
              // For opponents
              return !(
                b.field_id === fieldId && b.opponent_index === opponentIndex
              );
            }
            return true;
          });

          // Add the updated battle
          return [...filtered, data.battle];
        });
      } else {
        alert(data.error || "Error saving stars");
      }
    } catch (error) {
      console.error("Error saving stars:", error);
      alert("Connection error");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen relative">
        <div className="fixed inset-0 z-0">
          <BackgroundImage
            src="/assetsoul/hadesbg.webp"
            alt="Hades Background"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-slate-900/95"></div>
        </div>
        <div className="relative z-10">
          <DashboardHeader />
          <div className="ml-0 md:ml-64 pt-20 md:pt-8 px-4 py-8 flex items-center justify-center">
            <p className="text-slate-400">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen relative">
        <div className="fixed inset-0 z-0">
          <BackgroundImage
            src="/assetsoul/hadesbg.webp"
            alt="Hades Background"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-slate-900/95"></div>
        </div>
        <div className="relative z-10">
          <DashboardHeader />
          <div className="ml-0 md:ml-64 pt-20 md:pt-8 px-4 py-8">
            <p className="text-red-400">Event not found</p>
          </div>
        </div>
      </div>
    );
  }

  const gvgWinner = calculateGvgWinner();

  const handleCompleteBattle = async () => {
    if (!event) return;

    if (!rankInput.trim()) {
      setRankError("Please enter the new ranking position");
      return;
    }

    const parsedRank = parseInt(rankInput, 10);
    if (Number.isNaN(parsedRank) || parsedRank <= 0) {
      setRankError("Ranking must be a positive number");
      return;
    }

    setRankError("");
    setCompletePasswordError("");
    setIsCompleting(true);

    try {
      const response = await fetch(`/api/gvg-events/${event.id}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rank: parsedRank,
          password: completePassword,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setShowCompleteDialog(false);
        router.push("/gvg");
      } else if (response.status === 403) {
        setCompletePasswordError("Incorrect password");
      } else {
        if (data?.error) {
          setRankError(data.error);
        } else {
          alert("Error completing battle");
        }
        setIsCompleting(false);
      }
    } catch (error) {
      console.error("Error completing GVG battle:", error);
      alert("Connection error");
      setIsCompleting(false);
    }
  };

  return (
    <div className="min-h-screen relative">
      <div className="fixed inset-0 z-0">
        <BackgroundImage
          src="/assetsoul/hadesbg.webp"
          alt="Hades Background"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-slate-900/95"></div>
      </div>

      <div className="relative z-10">
        <DashboardHeader />

        <main className="ml-0 md:ml-64 pt-20 md:pt-8 px-4 py-8 transition-all">
          <div className="max-w-[1600px] mx-auto">
            <Link href="/gvg">
              <Button
                variant="ghost"
                className="mb-6 text-slate-400 hover:bg-slate-500/10 hover:text-slate-200 cursor-pointer"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to GVG
              </Button>
            </Link>

            {/* Event Header with Complete Button */}
            <Card className="border-red-500/30 bg-slate-900/50 backdrop-blur mb-6">
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex flex-col gap-2 flex-wrap">
                    {/* Team names */}
                    <div className="text-center sm:text-left">
                      <div className="flex flex-col sm:flex-row items-center sm:items-baseline gap-3 sm:gap-4">
                        <CardTitle className="text-2xl sm:text-3xl text-slate-100 font-bold">
                          {event.opponent_team_name ? (
                            <>
                              <span className="text-red-400">Hades</span> vs{" "}
                              {capitalizeTeamName(event.opponent_team_name)}
                            </>
                          ) : (
                            `Guild War - ${new Date(
                              event.date
                            ).toLocaleDateString()}`
                          )}
                        </CardTitle>
                        {(() => {
                          let ourWins = 0;
                          let opponentWins = 0;
                          fields.forEach((field) => {
                            const winner = getFieldWinner(field);
                            if (winner === "our") ourWins++;
                            else if (winner === "opponent") opponentWins++;
                          });
                          if (ourWins > 0 || opponentWins > 0) {
                            const overallWinner =
                              ourWins >= 3
                                ? "VICTORY"
                                : opponentWins >= 3
                                ? "DEFEAT"
                                : "DRAW";
                            return (
                              <div className="flex items-center gap-3">
                                <span className="text-2xl sm:text-3xl font-bold text-slate-100">
                                  {ourWins}-{opponentWins}
                                </span>
                                {overallWinner && overallWinner !== "DRAW" && (
                                  <span
                                    className={`px-3 py-1 text-sm font-bold rounded ${
                                      overallWinner === "VICTORY"
                                        ? "bg-green-500/20 text-green-400"
                                        : "bg-red-500/20 text-red-400"
                                    }`}
                                  >
                                    {overallWinner}
                                  </span>
                                )}
                              </div>
                            );
                          }
                          return null;
                        })()}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 flex-wrap">
                      <div>
                        <p className="text-slate-400 text-sm">
                          Date:{" "}
                          <span className="text-slate-300">
                            {new Date(event.date).toLocaleDateString()}
                          </span>
                        </p>
                        <p className="text-slate-400 mt-1 text-sm">
                          Status:{" "}
                          <span className="capitalize text-slate-300">
                            {event.status}
                          </span>
                        </p>
                      </div>
                      {/* Removed lower victory/defeat badge; shown next to title */}
                    </div>
                  </div>
                  {event.status === "active" && (
                    <>
                      <Button
                        onClick={() => setShowCompleteDialog(true)}
                        className="bg-green-600 hover:bg-green-700 cursor-pointer flex-shrink-0"
                      >
                        Complete Battle
                      </Button>
                      <AlertDialog
                        open={showCompleteDialog}
                        onOpenChange={(open) => {
                          setShowCompleteDialog(open);
                          if (!open) resetCompleteState();
                        }}
                      >
                        <AlertDialogContent className="bg-slate-900 border-slate-700">
                          <AlertDialogHeader>
                            <AlertDialogTitle className="text-slate-100">
                              Complete Battle
                            </AlertDialogTitle>
                            <AlertDialogDescription className="text-slate-400">
                              Are you sure you want to complete this battle?
                              This action cannot be undone. The system will
                              calculate the battlefield winners and overall
                              result.
                            </AlertDialogDescription>
                            <div className="space-y-4 pt-3">
                              <div className="space-y-2">
                                <Label
                                  htmlFor="complete-password"
                                  className="text-slate-200"
                                >
                                  Enter password to confirm
                                </Label>
                                <Input
                                  id="complete-password"
                                  type="password"
                                  value={completePassword}
                                  onChange={(e) =>
                                    setCompletePassword(e.target.value)
                                  }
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
                              <div className="space-y-2">
                                <Label
                                  htmlFor="gvg-ranking-input"
                                  className="text-slate-200"
                                >
                                  New Ranking Position
                                </Label>
                                <Input
                                  id="gvg-ranking-input"
                                  type="number"
                                  min={1}
                                  value={rankInput}
                                  onChange={(e) => setRankInput(e.target.value)}
                                  disabled={isCompleting}
                                  placeholder="Enter the new guild rank"
                                  className="border-slate-600 bg-slate-800/60 text-slate-100"
                                />
                                {currentRanking !== null && (
                                  <p className="text-xs text-slate-500">
                                    Previous ranking: #{currentRanking}
                                  </p>
                                )}
                                {rankError && (
                                  <p className="text-xs text-red-400 font-semibold">
                                    {rankError}
                                  </p>
                                )}
                              </div>
                            </div>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel
                              disabled={isCompleting}
                              className="bg-slate-700 hover:bg-slate-600 text-slate-200"
                            >
                              Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={handleCompleteBattle}
                              disabled={isCompleting || !completePassword}
                              className="bg-green-600 hover:bg-green-700 text-white"
                            >
                              {isCompleting ? "Completing..." : "Complete"}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </>
                  )}
                </div>
              </CardHeader>
            </Card>

            {/* Fields */}
            <div className="grid gap-6 lg:grid-cols-2">
              {fields.map((field, fieldIndex) => {
                const isLastField = fieldIndex === fields.length - 1;
                const stars = calculateFieldStars(field);
                const winner = getFieldWinner(field);

                return (
                  <Card
                    key={field.id}
                    className={`border-red-500/30 bg-slate-900/50 backdrop-blur ${
                      isLastField ? "lg:col-span-2 lg:max-w-2xl lg:mx-auto" : ""
                    }`}
                  >
                    <CardHeader>
                      <div className="flex items-center gap-4">
                        <Image
                          src={getFieldImage(field.field_number)}
                          alt={getFieldDisplayName(field.field_number)}
                          width={80}
                          height={80}
                          className="rounded-lg"
                        />
                        <div className="flex-1">
                          <CardTitle className="text-xl text-slate-100">
                            {getFieldDisplayName(field.field_number)}{" "}
                            Battlefield
                          </CardTitle>
                          <div className="flex items-center gap-4 mt-2">
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-slate-400">
                                Our Stars:
                              </span>
                              <span className="text-lg font-bold text-green-400">
                                {stars.our}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-slate-400">
                                Opponent Stars:
                              </span>
                              <span className="text-lg font-bold text-red-400">
                                {stars.opponent}
                              </span>
                            </div>
                            {winner && (
                              <span
                                className={`px-2 py-1 text-xs font-bold rounded ${
                                  winner === "our"
                                    ? "bg-green-500/20 text-green-400"
                                    : winner === "tie"
                                    ? "bg-yellow-500/20 text-yellow-400"
                                    : "bg-red-500/20 text-red-400"
                                }`}
                              >
                                {winner === "our"
                                  ? "WON"
                                  : winner === "tie"
                                  ? "TIE"
                                  : "LOST"}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Players with dropdown stars - 2 columns */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Our Players - Left Column */}
                        <div className="space-y-3">
                          {field.our_player_ids.map((playerId, playerIndex) => {
                            const stars = getPlayerStars(field.id, playerId);
                            return (
                              <div
                                key={`our-${playerIndex}`}
                                className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 p-3 rounded-lg border border-slate-700/50 bg-slate-800/30"
                              >
                                <span className="font-semibold text-slate-200 text-sm flex-shrink-0 sm:min-w-[100px] w-full sm:w-auto">
                                  {getMemberName(playerId)}
                                </span>
                                <div className="flex items-center gap-2 flex-1 w-full sm:w-auto">
                                  <Image
                                    src="/assetsoul/gvg/star.webp"
                                    alt="Star"
                                    width={20}
                                    height={20}
                                    className="flex-shrink-0"
                                  />
                                  <select
                                    value={stars}
                                    onChange={(e) => {
                                      if (
                                        !isSaving &&
                                        event.status === "active"
                                      ) {
                                        saveStars(
                                          field.id,
                                          playerId,
                                          null,
                                          parseInt(e.target.value)
                                        );
                                      }
                                    }}
                                    disabled={
                                      isSaving || event.status !== "active"
                                    }
                                    className="flex-1 px-3 py-2 rounded-lg border border-slate-600 bg-slate-700/50 text-slate-100 focus:outline-none focus:ring-2 focus:ring-green-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    <option value={0}>0 Stars</option>
                                    <option value={1}>1 Star</option>
                                    <option value={2}>2 Stars</option>
                                    <option value={3}>3 Stars</option>
                                    <option value={4}>4 Stars</option>
                                  </select>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Opponent Players - Right Column */}
                        <div className="space-y-3">
                          {field.opponent_names.map(
                            (opponentName, opponentIndex) => {
                              const stars = getOpponentStars(
                                field.id,
                                opponentIndex
                              );
                              return (
                                <div
                                  key={`opponent-${opponentIndex}`}
                                  className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 p-3 rounded-lg border border-slate-700/50 bg-slate-800/30"
                                >
                                  <span className="font-semibold text-slate-200 text-sm flex-shrink-0 sm:min-w-[100px] w-full sm:w-auto">
                                    {opponentName}
                                  </span>
                                  <div className="flex items-center gap-2 flex-1 w-full sm:w-auto">
                                    <Image
                                      src="/assetsoul/gvg/star.webp"
                                      alt="Star"
                                      width={20}
                                      height={20}
                                      className="flex-shrink-0"
                                    />
                                    <select
                                      value={stars}
                                      onChange={(e) => {
                                        if (
                                          !isSaving &&
                                          event.status === "active"
                                        ) {
                                          saveStars(
                                            field.id,
                                            null,
                                            opponentIndex,
                                            parseInt(e.target.value)
                                          );
                                        }
                                      }}
                                      disabled={
                                        isSaving || event.status !== "active"
                                      }
                                      className="flex-1 px-3 py-2 rounded-lg border border-slate-600 bg-slate-700/50 text-slate-100 focus:outline-none focus:ring-2 focus:ring-red-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      <option value={0}>0 Stars</option>
                                      <option value={1}>1 Star</option>
                                      <option value={2}>2 Stars</option>
                                      <option value={3}>3 Stars</option>
                                      <option value={4}>4 Stars</option>
                                    </select>
                                  </div>
                                </div>
                              );
                            }
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
