"use client";

import { useEffect, useState } from "react";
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
import { UpdateDayScoresDialog } from "@/components/update-day-scores-dialog";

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

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { id } = await params;

      // Load event
      const eventResponse = await fetch(`/api/mimic-events?id=${id}`);
      const eventData = await eventResponse.json();
      setEvent(eventData.event);

      // Load members
      const membersResponse = await fetch("/api/members");
      const membersData = await membersResponse.json();
      setMembers(membersData.members || []);

      // Load scores
      const scoresResponse = await fetch(
        `/api/mimic-event-scores?event_id=${id}`
      );
      const scoresData = await scoresResponse.json();
      setScores(scoresData.scores || []);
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
    const currentMax: Record<string, number> = {};

    mimics.forEach((mimic) => {
      const mimicScores = playerScores
        .filter((s) => s.mimic_name === mimic)
        .map((s) => s.score);

      max[mimic] = mimicScores.length > 0 ? Math.max(...mimicScores) : 0;

      const sum = mimicScores.reduce((a, b) => a + b, 0);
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
    setEditValue(currentScore.toString());
  };

  const handleSave = async (
    memberId: string,
    day: number,
    mimicName: string
  ) => {
    const score = parseInt(editValue) || 0;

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

  if (isLoading || !event) {
    return (
      <div className="min-h-screen">
        <DashboardHeader />
        <main className="ml-0 md:ml-64 container mx-auto px-4 py-8 transition-all">
          <p className="text-slate-400">Loading...</p>
        </main>
      </div>
    );
  }

  const mimics = [event.mimic1, event.mimic2, event.mimic3];

  return (
    <div className="min-h-screen">
      <DashboardHeader />

      <main className="ml-0 md:ml-64 pt-20 md:pt-8 px-4 py-8 transition-all">
        <div className="max-w-[1800px] mx-auto">
          <Link href="/mimic-events">
            <Button
              variant="ghost"
              className="mb-6 text-slate-400 hover:bg-red-500/10 hover:text-slate-200 cursor-pointer"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Events
            </Button>
          </Link>

          <div className="mb-8">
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

          {/* Mimics Display */}
          <div className="mb-6 flex gap-4 flex-wrap">
            {mimics.map((mimic) => (
              <div
                key={mimic}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700"
              >
                <Image
                  src={`/assetsoul/${mimic}.webp`}
                  alt={mimic}
                  width={32}
                  height={32}
                  className="rounded"
                />
                <span className="text-sm font-bold text-slate-300 capitalize">
                  {mimic}
                </span>
              </div>
            ))}
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-lg border border-slate-700">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-800/80">
                  <th className="p-4 text-left text-slate-200 font-bold sticky left-0 bg-slate-800/95 border-r border-slate-600 z-10">
                    Player
                  </th>
                  {Array.from({ length: 7 }, (_, i) => i + 1).map((day) => (
                    <th
                      key={day}
                      colSpan={3}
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
                  ))}
                  <th
                    colSpan={3}
                    className="p-3 text-center text-slate-200 font-bold"
                  >
                    Avg
                  </th>
                </tr>
                <tr className="bg-slate-800/30">
                  <th className="sticky left-0 bg-slate-800/90 border-r border-slate-600"></th>
                  {Array.from({ length: 7 }, (_, i) => i + 1).map((day) =>
                    mimics.map((mimic) => (
                      <th
                        key={`${day}-${mimic}`}
                        className="p-2 text-center text-xs text-slate-400 border-r border-slate-700/50"
                      >
                        <Image
                          src={`/assetsoul/${mimic}.webp`}
                          alt={mimic}
                          width={24}
                          height={24}
                          className="mx-auto rounded"
                        />
                      </th>
                    ))
                  )}
                  {mimics.map((mimic) => (
                    <th
                      key={`avg-${mimic}`}
                      className="p-2 text-center text-xs text-slate-400"
                    >
                      <Image
                        src={`/assetsoul/${mimic}.webp`}
                        alt={mimic}
                        width={24}
                        height={24}
                        className="mx-auto rounded"
                      />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {members.map((member, index) => {
                  const playerData = getPlayerData(member, mimics);
                  return (
                    <tr
                      key={member.id}
                      className={`hover:bg-slate-800/40 transition-colors ${
                        index % 2 === 0 ? "bg-slate-900/20" : "bg-slate-900/10"
                      }`}
                    >
                      <td className="p-4 sticky left-0 bg-slate-900/95 border-r border-slate-600 font-semibold text-slate-100">
                        {member.name}
                      </td>
                      {Array.from({ length: 7 }, (_, i) => i + 1).map((day) =>
                        mimics.map((mimic) => {
                          const score = getScore(playerData, day, mimic);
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
                                  type="number"
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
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
                                    handleEdit(member.id, day, mimic, score)
                                  }
                                  className="cursor-pointer hover:bg-slate-800/50 px-2 py-1 rounded text-slate-100"
                                >
                                  {score ? formatNumber(score) : "—"}
                                </div>
                              )}
                            </td>
                          );
                        })
                      )}
                      {mimics.map((mimic) => (
                        <td
                          key={`avg-${mimic}`}
                          className="p-3 text-center text-slate-100 font-bold text-lg"
                        >
                          {formatNumber(Math.round(playerData.avg[mimic] || 0))}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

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
        </div>
      </main>
    </div>
  );
}
