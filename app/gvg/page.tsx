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

interface GvgEvent {
  id: string;
  date: string;
  status: "upcoming" | "active" | "completed";
  created_at: string;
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
      weekday: "long",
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
            <div className="mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Image
                  src="/assetsoul/gvg/portal.webp"
                  alt="GVG Portal"
                  width={48}
                  height={48}
                  className="rounded-lg"
                />
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold text-slate-100">
                    Guild War (GVG)
                  </h1>
                  <p className="mt-2 text-slate-300">
                    Track guild battles and victories
                  </p>
                </div>
              </div>
              <Link href="/gvg/create">
                <Button className="bg-orange-600 hover:bg-orange-700 cursor-pointer w-full md:w-auto">
                  <Plus className="mr-2 h-4 w-4" />
                  Create New War
                </Button>
              </Link>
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
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-xl text-slate-100">
                                {formatDate(event.date)}
                              </CardTitle>
                              {getStatusBadge(event.status)}
                            </div>
                            <CardDescription className="text-slate-400">
                              <Calendar className="inline h-4 w-4 mr-1" />
                              War Event
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            {event.result ? (
                              // Completed event - show results
                              <div className="flex flex-col items-center justify-center py-4 gap-2">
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
                              // Active event - show "Ongoing"
                              <div className="flex flex-col items-center justify-center py-4 gap-2">
                                <div className="text-2xl font-bold text-green-400">
                                  ONGOING
                                </div>
                                <div className="text-sm text-slate-400">
                                  Battle in progress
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

              {/* Player Rankings Sidebar */}
              <div className="lg:sticky lg:top-24 lg:h-fit">
                <Card className="border-yellow-500/30 bg-slate-900/50 backdrop-blur">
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
