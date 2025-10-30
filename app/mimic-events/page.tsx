import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/dashboard-header";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Calendar, Plus } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Image from "next/image";
import BackgroundImage from "next/image";

interface MimicEvent {
  id: string;
  mimic1: string;
  mimic2: string;
  mimic3: string;
  date_start: string;
  date_end: string;
  is_active: boolean;
  created_at: string;
}

interface MimicRanking {
  event_id: string;
  mimic_name: string;
  rank: number;
  created_at: string;
}

export default async function MimicEventsPage() {
  const supabase = await createClient();

  const [{ data: events, error }, { data: rankingsData, error: rankingsError }] =
    await Promise.all([
      supabase
        .from("mimic_events")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("mimic_event_rankings")
        .select("event_id, mimic_name, rank, created_at")
        .order("created_at", { ascending: false }),
    ]);

  if (error) {
    console.error("[MimicEvents] Error fetching events:", error);
  }

  if (rankingsError) {
    console.error("[MimicEvents] Error fetching rankings:", rankingsError);
  }

  const rankings = rankingsData || [];
  const rankingsByEvent = new Map<string, MimicRanking[]>();

  rankings.forEach((entry) => {
    const list = rankingsByEvent.get(entry.event_id) || [];
    list.push(entry);
    rankingsByEvent.set(entry.event_id, list);
  });

  const bestOverallRanking = rankings.reduce<{
    rank: number | null;
    mimic_name: string | null;
    event_id: string | null;
  }>((acc, entry) => {
    if (acc.rank === null || entry.rank < acc.rank) {
      return {
        rank: entry.rank,
        mimic_name: entry.mimic_name,
        event_id: entry.event_id,
      };
    }
    return acc;
  }, {
    rank: null,
    mimic_name: null,
    event_id: null,
  });

  const mimicColors = ["white", "red", "green", "black", "blue", "purple"];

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
            <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-stretch md:justify-between">
              <div className="flex flex-col justify-between">
                <h1 className="text-3xl md:text-4xl font-bold text-slate-100">
                  Mimic Events
                </h1>
                <p className="text-slate-300">
                  Track monthly mimic events and daily scores
                </p>
              </div>
              <div className="flex items-center gap-3 md:self-stretch">
                <div className="h-full rounded-lg border border-green-500/50 bg-slate-900/60 backdrop-blur px-4 py-3 flex flex-col justify-center min-w-[170px]">
                  <p className="text-xs text-green-300 uppercase tracking-wide font-semibold">
                    Mimic Rank
                  </p>
                  {bestOverallRanking.rank !== null ? (
                    <p className="text-2xl font-bold text-green-200">
                      #{bestOverallRanking.rank}
                    </p>
                  ) : (
                    <p className="text-sm text-slate-500">No data</p>
                  )}
                  {bestOverallRanking.mimic_name && (
                    <p className="text-xs text-slate-400 uppercase mt-1">
                      {bestOverallRanking.mimic_name.toUpperCase()}
                    </p>
                  )}
                </div>
                <Link href="/mimic-events/create">
                  <Button className="bg-slate-600 hover:bg-slate-700 cursor-pointer h-full flex items-center">
                    Create New Event
                  </Button>
                </Link>
              </div>
            </div>

            {events && events.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {events.map((event: MimicEvent) => {
                    const mimicsForEvent = [event.mimic1, event.mimic2, event.mimic3];
                    const eventRankings = rankingsByEvent.get(event.id) || [];
                    const rankingMap = eventRankings.reduce<Record<string, number>>((acc, entry) => {
                      acc[entry.mimic_name] = entry.rank;
                      return acc;
                    }, {});

                    return (
                      <Card
                        key={event.id}
                        className="border-orange-600 bg-slate-900/50 backdrop-blur hover:bg-slate-800/50 transition-colors cursor-pointer"
                      >
                        <Link href={`/mimic-events/${event.id}`}>
                          <CardHeader>
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-xl text-slate-100">
                                {new Date(event.date_start).toLocaleDateString("en-US", {
                                  month: "long",
                                  year: "numeric",
                                })}
                              </CardTitle>
                              {event.is_active && (
                                <span className="px-2 py-1 text-xs font-bold text-red-400 bg-red-400/10 rounded">
                                  ACTIVE
                                </span>
                              )}
                            </div>
                            <CardDescription className="text-slate-400">
                              <Calendar className="inline h-4 w-4 mr-1" />
                              {new Date(event.date_start).toLocaleDateString()} - {new Date(event.date_end).toLocaleDateString()}
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="flex items-center gap-2 pt-1">
                              {mimicsForEvent.map((mimic) => {
                                const isActive = mimicColors.includes(mimic);
                                return (
                                  <div key={mimic} className="relative">
                                    {isActive ? (
                                      <Image
                                        src={`/assetsoul/${mimic}.webp`}
                                        alt={mimic}
                                        width={64}
                                        height={64}
                                        className="rounded-lg"
                                      />
                                    ) : (
                                      <div className="w-16 h-16 rounded-lg bg-slate-700/30 opacity-50 flex items-center justify-center">
                                        <span className="text-xs text-slate-500">?</span>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                            <div>
                              <hr className="border-t border-white/10 mb-3" />
                              <p className="text-xs uppercase tracking-wide text-slate-400 font-semibold mb-2">
                                Mimic Rankings
                              </p>
                              <div className="grid grid-cols-3 gap-2">
                              {mimicsForEvent.map((mimic) => (
                                <div
                                  key={`rank-${event.id}-${mimic}`}
                                  className="rounded-md border border-orange-500/30 bg-slate-800/40 px-3 py-2 text-center"
                                >
                                  <p className="text-xs text-slate-400 uppercase tracking-wide">
                                    {mimic}
                                  </p>
                                  <p className="text-lg font-bold text-orange-200">
                                    {rankingMap[mimic] ? `#${rankingMap[mimic]}` : "—"}
                                  </p>
                                </div>
                              ))}
                              </div>
                            </div>
                          </CardContent>
                        </Link>
                      </Card>
                    );
                  })}
                </div>
            ) : (
              <Card className="border-slate-700/50 bg-slate-900/50 backdrop-blur">
                <CardContent className="py-12 text-center">
                  <p className="text-slate-400">
                    No events yet. Create your first event to start tracking!
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
