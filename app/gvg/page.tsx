import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/dashboard-header";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Calendar, Plus, Trophy } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Image from "next/image";
import BackgroundImage from "next/image";
import { capitalizeTeamName } from "@/lib/gvg-field-names";

interface GvgEvent {
  id: string;
  date: string;
  status: "upcoming" | "active" | "completed";
  created_at: string;
  opponent_team_name?: string | null;
}

export default async function GvgPage() {
  const supabase = await createClient();

  const { data: events, error } = await supabase
    .from("gvg_events")
    .select("*")
    .order("date", { ascending: false });

  if (error) {
    console.error("[GVG] Error fetching events:", error);
  }

  const { data: rankingEntries, error: rankingError } = await supabase
    .from("gvg_rankings")
    .select("event_id, rank, created_at")
    .order("created_at", { ascending: false });

  if (rankingError) {
    console.error("[GVG] Error fetching rankings:", rankingError);
  }

  const rankingTimeline = rankingEntries || [];
  const rankingByEvent = new Map<
    string,
    { rank: number; created_at: string; previousRank: number | null }
  >();

  rankingTimeline.forEach((entry, index) => {
    const previous = rankingTimeline[index + 1]?.rank ?? null;
    rankingByEvent.set(entry.event_id, {
      rank: entry.rank,
      created_at: entry.created_at,
      previousRank: previous,
    });
  });

  const latestRanking = rankingTimeline[0] ?? null;
  const previousRanking = rankingTimeline[1] ?? null;
  const rankingDelta =
    latestRanking && previousRanking
      ? previousRanking.rank - latestRanking.rank
      : null;

  // Fetch results for completed events
  const eventsWithResults = await Promise.all(
    (events || []).map(async (event) => {
      if (event.status !== "completed") {
        return { ...event, result: null };
      }

      // Get fields for this event
      const { data: fields } = await supabase
        .from("gvg_fields")
        .select("id")
        .eq("event_id", event.id);

      if (!fields || fields.length === 0) {
        return { ...event, result: null };
      }

      const fieldIds = fields.map((f) => f.id);

      // Get battles
      const { data: battles } = await supabase
        .from("gvg_battles")
        .select("*")
        .in("field_id", fieldIds);

      // Calculate results
      let ourWins = 0;
      let opponentWins = 0;
      let ties = 0;

      for (const field of fields) {
        const fieldBattles =
          battles?.filter((b) => b.field_id === field.id) || [];
        const ourTotal = fieldBattles
          .filter((b) => b.our_player_id !== null)
          .reduce((sum, b) => sum + (b.stars || 0), 0);
        const opponentTotal = fieldBattles
          .filter((b) => b.opponent_index !== null)
          .reduce((sum, b) => sum + (b.stars || 0), 0);

        if (ourTotal > opponentTotal) {
          ourWins++;
        } else if (opponentTotal > ourTotal) {
          opponentWins++;
        } else if (ourTotal > 0 || opponentTotal > 0) {
          ties++;
        }
      }

      let overallResult: "WIN" | "LOST" | "DRAW" = "DRAW";
      if (ourWins >= 3) {
        overallResult = "WIN";
      } else if (opponentWins >= 3) {
        overallResult = "LOST";
      } else {
        overallResult = "DRAW";
      }

      return {
        ...event,
        ranking: rankingByEvent.get(event.id) ?? null,
        result: {
          ourWins,
          opponentWins,
          ties,
          overallResult,
        },
      };
    })
  );

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <span className="px-2 py-1 text-xs font-bold text-green-400 bg-green-400/10 rounded">
            ACTIVE
          </span>
        );
      case "upcoming":
        return (
          <span className="px-2 py-1 text-xs font-bold text-blue-400 bg-blue-400/10 rounded">
            UPCOMING
          </span>
        );
      case "completed":
        return (
          <span className="px-2 py-1 text-xs font-bold text-slate-400 bg-slate-400/10 rounded">
            COMPLETED
          </span>
        );
      default:
        return null;
    }
  };

  // Calculate player rankings (total stars across all completed GVG events)
  const playerRankings = new Map<
    string,
    { name: string; totalStars: number; avatar_url?: string | null }
  >();

  // Get all completed events
  const completedEvents = (events || []).filter(
    (e) => e.status === "completed"
  );

  if (completedEvents.length > 0) {
    // Get all fields for completed events
    const completedEventIds = completedEvents.map((e) => e.id);
    const { data: allFields } = await supabase
      .from("gvg_fields")
      .select("id")
      .in("event_id", completedEventIds);

    if (allFields && allFields.length > 0) {
      const allFieldIds = allFields.map((f) => f.id);

      // Get all battles for our players (where our_player_id IS NOT NULL)
      const { data: allBattles } = await supabase
        .from("gvg_battles")
        .select("our_player_id, stars")
        .in("field_id", allFieldIds)
        .not("our_player_id", "is", null);

      if (allBattles) {
        // Aggregate stars by player
        for (const battle of allBattles) {
          if (battle.our_player_id) {
            const current = playerRankings.get(battle.our_player_id) || {
              name: "",
              totalStars: 0,
              avatar_url: null,
            };
            playerRankings.set(battle.our_player_id, {
              ...current,
              totalStars: current.totalStars + (battle.stars || 0),
            });
          }
        }
      }
    }
  }

  // Aggregate overall results across completed events
  const totals = { wins: 0, losses: 0, draws: 0 } as const;
  const resultsTotals = (eventsWithResults || []).reduce(
    (acc: { wins: number; losses: number; draws: number }, ev: any) => {
      if (ev?.result?.overallResult === "WIN") acc.wins += 1;
      else if (ev?.result?.overallResult === "LOST") acc.losses += 1;
      else if (ev?.result?.overallResult === "DRAW") acc.draws += 1;
      return acc;
    },
    { wins: 0, losses: 0, draws: 0 }
  );

  // Get member names
  const { data: members } = await supabase
    .from("guild_members")
    .select("id, name, avatar_url");

  // Map member data to rankings
  const rankingsWithNames = Array.from(playerRankings.entries())
    .map(([playerId, data]) => {
      const member = members?.find((m) => m.id === playerId);
      return {
        playerId,
        name: member?.name || "Unknown",
        totalStars: data.totalStars,
        avatar_url: member?.avatar_url || null,
      };
    })
    .sort((a, b) => b.totalStars - a.totalStars)
    .slice(0, 10); // Top 10

  // Aggregate opponent stats (wins/losses/draws per opponent)
  type OpponentStats = { wins: number; losses: number; draws: number };
  const opponentToStats = new Map<string, OpponentStats>();

  for (const ev of eventsWithResults || []) {
    const name: string | null = ev?.opponent_team_name || null;
    const res: string | null = ev?.result?.overallResult || null;
    if (!name || !res) continue;

    const key = name; // already lowercase in DB
    const current = opponentToStats.get(key) || {
      wins: 0,
      losses: 0,
      draws: 0,
    };
    if (res === "WIN") current.wins += 1;
    else if (res === "LOST") current.losses += 1;
    else if (res === "DRAW") current.draws += 1;
    opponentToStats.set(key, current);
  }

  const opponentsMostWins = Array.from(opponentToStats.entries())
    .sort((a, b) => b[1].wins - a[1].wins)
    .slice(0, 3);

  const opponentsMostLosses = Array.from(opponentToStats.entries())
    .sort((a, b) => b[1].losses - a[1].losses)
    .slice(0, 3);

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
            <div className="mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-wrap">
                <Image
                  src="/assetsoul/gvg/portal.webp"
                  alt="GVG Portal"
                  width={48}
                  height={48}
                  className="rounded-lg hidden md:block"
                />
                <div className="flex items-center gap-3 flex-wrap">
                  <div>
                    <h1 className="text-3xl md:text-4xl font-bold text-slate-100">
                      Guild War (GVG)
                    </h1>
                    <p className="mt-1 text-slate-300">
                      Track guild battles and victories
                    </p>
                  </div>
                  <Link href="/gvg/create">
                    <Button className="bg-slate-600 hover:bg-slate-700 cursor-pointer w-full md:w-auto">
                      <Plus className="mr-2 h-4 w-4" />
                      Create New War
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            {/* Summary stats: Rank + Wins / Losses / Draws */}
            <div className="mb-8 space-y-4 xl:space-y-0 xl:flex xl:gap-4 xl:items-stretch">
              <Card className="border-blue-500/30 bg-slate-900/50 backdrop-blur xl:flex-[0_0_260px] xl:h-full">
                <CardContent className="py-4 flex flex-col items-center text-center gap-1 xl:gap-2 justify-center h-full">
                  <p className="text-sm text-slate-400">Current GVG Rank</p>
                  {latestRanking ? (
                    <>
                      <p className="text-3xl xl:text-4xl font-bold text-blue-400">
                        #{latestRanking.rank}
                      </p>
                      {rankingDelta !== null && rankingDelta !== 0 ? (
                        <p
                          className={`text-xs font-semibold ${
                            rankingDelta > 0 ? "text-green-400" : "text-red-400"
                          }`}
                        >
                          {rankingDelta > 0 ? "Improved" : "Dropped"}{" "}
                          {Math.abs(rankingDelta)}{" "}
                          {Math.abs(rankingDelta) === 1 ? "place" : "places"}
                        </p>
                      ) : previousRanking ? (
                        <p className="text-xs text-slate-400">
                          Unchanged from previous war
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <p className="text-sm text-slate-500">
                      No ranking recorded yet
                    </p>
                  )}
                </CardContent>
              </Card>

              <div className="flex justify-center gap-3 flex-wrap xl:flex-nowrap xl:flex-1 xl:justify-start xl:items-stretch">
                <Card className="border-green-500/30 bg-slate-900/60 backdrop-blur text-center flex-1 min-w-[110px] xl:flex-[0_0_260px] xl:h-full">
                  <CardContent className="py-3 flex flex-col items-center justify-center gap-1 h-full">
                    <p className="text-xs uppercase tracking-wide text-green-300 font-semibold">
                      Wins
                    </p>
                    <p className="text-xl xl:text-2xl font-bold text-green-400">
                      {resultsTotals.wins}
                    </p>
                  </CardContent>
                </Card>
                <Card className="border-red-500/30 bg-slate-900/60 backdrop-blur text-center flex-1 min-w-[110px] xl:flex-[0_0_260px] xl:h-full">
                  <CardContent className="py-3 flex flex-col items-center justify-center gap-1 h-full">
                    <p className="text-xs uppercase tracking-wide text-red-300 font-semibold">
                      Losses
                    </p>
                    <p className="text-xl xl:text-2xl font-bold text-red-400">
                      {resultsTotals.losses}
                    </p>
                  </CardContent>
                </Card>
                <Card className="border-slate-500/30 bg-slate-900/60 backdrop-blur text-center flex-1 min-w-[110px] xl:flex-[0_0_260px] xl:h-full">
                  <CardContent className="py-3 flex flex-col items-center justify-center gap-1 h-full">
                    <p className="text-xs uppercase tracking-wide text-slate-300 font-semibold">
                      Draws
                    </p>
                    <p className="text-xl xl:text-2xl font-bold text-slate-200">
                      {resultsTotals.draws}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1fr_350px]">
              {/* Events Grid */}
              <div>
                {eventsWithResults && eventsWithResults.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                    {eventsWithResults.map((event: any) => (
                      <Card
                        key={event.id}
                        className="border-red-500/30 bg-slate-900/50 backdrop-blur hover:bg-slate-800/50 transition-colors cursor-pointer"
                      >
                        <Link href={`/gvg/${event.id}`}>
                          <CardHeader>
                            <CardTitle className="text-xl text-slate-100 text-center">
                              {formatDate(event.date)}
                            </CardTitle>
                            <div className="border-t border-slate-700/50 mt-3"></div>
                          </CardHeader>
                          <CardContent>
                            {/* Team names */}
                            {event.opponent_team_name && (
                              <div className="text-center mt-4 mb-3">
                                <div className="text-lg font-bold text-slate-100">
                                  <span className="text-red-400">Hades</span> vs{" "}
                                  {capitalizeTeamName(event.opponent_team_name)}
                                </div>
                              </div>
                            )}

                            {event.result ? (
                              // Completed event - show results
                              <div className="flex flex-col items-center justify-center py-2 gap-2">
                                <div className="text-3xl font-bold text-slate-100">
                                  {event.result.ourWins}-
                                  {event.result.opponentWins}
                                </div>
                                <div
                                  className={`text-sm font-bold px-3 py-1 rounded ${
                                    event.result.overallResult === "WIN"
                                      ? "bg-green-500/20 text-green-400"
                                      : event.result.overallResult === "LOST"
                                      ? "bg-red-500/20 text-red-400"
                                      : "bg-yellow-500/20 text-yellow-400"
                                  }`}
                                >
                                  {event.result.overallResult}
                                </div>
                              </div>
                            ) : event.status === "active" ? (
                              // Active event - show "in battle"
                              <div className="flex flex-col items-center justify-center py-2 gap-2">
                                <div className="text-lg font-bold text-green-400">
                                  IN BATTLE
                                </div>
                              </div>
                            ) : (
                              // Upcoming event - show portal image
                              <div className="flex items-center justify-center py-4">
                                <Image
                                  src="/assetsoul/gvg/portal.webp"
                                  alt="GVG Portal"
                                  width={64}
                                  height={64}
                                  className="rounded-lg opacity-80"
                                />
                              </div>
                            )}
                            {event.status === "completed" && event.ranking && (
                              <div className="mt-4 text-center">
                                <span className="block text-xs font-semibold uppercase text-slate-400 tracking-wide">
                                  Ranking after war
                                </span>
                                <span className="block text-lg font-bold text-blue-400">
                                  #{event.ranking.rank}
                                </span>
                                {(() => {
                                  if (event.ranking.previousRank === null) {
                                    return null;
                                  }
                                  const diff =
                                    event.ranking.previousRank -
                                    event.ranking.rank;
                                  if (diff > 0) {
                                    return (
                                      <span className="text-xs text-green-400 font-semibold">
                                        Improved by {diff}{" "}
                                        {diff === 1 ? "place" : "places"}
                                      </span>
                                    );
                                  }
                                  if (diff < 0) {
                                    return (
                                      <span className="text-xs text-red-400 font-semibold">
                                        Dropped by {Math.abs(diff)}{" "}
                                        {Math.abs(diff) === 1
                                          ? "place"
                                          : "places"}
                                      </span>
                                    );
                                  }
                                  return (
                                    <span className="text-xs text-slate-400 font-semibold">
                                      Unchanged from previous rank
                                    </span>
                                  );
                                })()}
                              </div>
                            )}
                          </CardContent>
                        </Link>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="border-red-500/30 bg-slate-900/50 backdrop-blur">
                    <CardContent className="py-12 text-center">
                      <p className="text-slate-400">
                        No wars yet. Create your first war to start tracking!
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Sidebar: Head-to-Head first, then Player Rankings */}
              <div className="lg:sticky lg:top-24 lg:h-fit">
                {/* Head-to-Head (Most Wins / Losses) */}
                <Card className="border-blue-500/30 bg-slate-900/50 backdrop-blur">
                  <CardHeader>
                    <CardTitle className="text-xl text-slate-100">
                      Head-to-Head (Most Wins / Losses)
                    </CardTitle>
                    <CardDescription className="text-slate-400">
                      Teams Hades beat most and lost to most
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {/* Most Wins vs Opponents */}
                    <div className="mb-4">
                      <p className="text-sm font-semibold text-green-400 mb-2">
                        Most Wins
                      </p>
                      {opponentsMostWins.length > 0 ? (
                        <div className="space-y-2">
                          {opponentsMostWins.map(([name, stats]) => (
                            <div
                              key={`w-${name}`}
                              className="flex items-center justify-between p-2 rounded-lg bg-green-500/10 border border-green-500/20"
                            >
                              <span className="text-slate-200 truncate mr-3">
                                {capitalizeTeamName(name)}
                              </span>
                              <span className="text-green-400 font-bold">
                                {stats.wins}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-slate-500 text-sm">No data yet</p>
                      )}
                    </div>

                    {/* Most Losses vs Opponents */}
                    <div>
                      <p className="text-sm font-semibold text-red-400 mb-2">
                        Most Losses
                      </p>
                      {opponentsMostLosses.length > 0 ? (
                        <div className="space-y-2">
                          {opponentsMostLosses.map(([name, stats]) => (
                            <div
                              key={`l-${name}`}
                              className="flex items-center justify-between p-2 rounded-lg bg-red-500/10 border border-red-500/20"
                            >
                              <span className="text-slate-200 truncate mr-3">
                                {capitalizeTeamName(name)}
                              </span>
                              <span className="text-red-400 font-bold">
                                {stats.losses}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-slate-500 text-sm">No data yet</p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card className="mt-6 border-yellow-500/30 bg-slate-900/50 backdrop-blur">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Trophy className="h-5 w-5 text-yellow-400" />
                      <CardTitle className="text-xl text-slate-100">
                        Player Rankings
                      </CardTitle>
                    </div>
                    <CardDescription className="text-slate-400">
                      Top 10 players by total stars
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {rankingsWithNames.length > 0 ? (
                      <div className="space-y-3">
                        {rankingsWithNames.map((player, index) => (
                          <div
                            key={player.playerId}
                            className={`flex items-center gap-3 p-3 rounded-lg border ${
                              index === 0
                                ? "bg-yellow-500/10 border-yellow-500/30"
                                : index === 1
                                ? "bg-slate-700/30 border-slate-600/30"
                                : index === 2
                                ? "bg-orange-500/10 border-orange-500/30"
                                : "bg-slate-800/30 border-slate-700/30"
                            }`}
                          >
                            <div
                              className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                                index === 0
                                  ? "bg-yellow-400 text-slate-900"
                                  : index === 1
                                  ? "bg-slate-400 text-slate-900"
                                  : index === 2
                                  ? "bg-orange-400 text-slate-900"
                                  : "bg-slate-600 text-slate-200"
                              }`}
                            >
                              {index + 1}
                            </div>
                            {player.avatar_url ? (
                              <Image
                                src={player.avatar_url}
                                alt={player.name}
                                width={32}
                                height={32}
                                className="rounded-full flex-shrink-0"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-slate-700 flex-shrink-0"></div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-slate-200 truncate">
                                {player.name}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              <Image
                                src="/assetsoul/gvg/star.webp"
                                alt="Star"
                                width={16}
                                height={16}
                                className="flex-shrink-0"
                              />
                              <span className="text-sm font-bold text-yellow-400">
                                {player.totalStars}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <p className="text-slate-400 text-sm">
                          No rankings yet. Complete a GVG to start tracking
                          stars!
                        </p>
                      </div>
                    )}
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
