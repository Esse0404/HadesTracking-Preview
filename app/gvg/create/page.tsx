"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardHeader } from "@/components/dashboard-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { getFieldImage, getFieldDisplayName } from "@/lib/gvg-field-names";

interface Member {
  id: string;
  name: string;
  avatar_url?: string | null;
}

export default function CreateGvgEventPage() {
  const router = useRouter();
  const [date, setDate] = useState("");
  const [opponentTeamName, setOpponentTeamName] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [fields, setFields] = useState<
    Array<{
      our_player_ids: string[];
      opponent_names: string[];
    }>
  >(
    Array(5)
      .fill(null)
      .map(() => ({
        our_player_ids: Array(4).fill(""),
        opponent_names: Array(4)
          .fill("")
          .map((_, i) => `Player ${i + 1}`),
      }))
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMembers, setIsLoadingMembers] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Fetch members
    const fetchMembers = async () => {
      try {
        const response = await fetch("/api/members");
        const data = await response.json();
        if (data.members) {
          setMembers(data.members);
        }
      } catch (err) {
        console.error("Error fetching members:", err);
      } finally {
        setIsLoadingMembers(false);
      }
    };

    fetchMembers();
  }, []);

  const updateFieldPlayer = (
    fieldIndex: number,
    playerIndex: number,
    playerId: string
  ) => {
    setFields((prev) => {
      const newFields = [...prev];
      newFields[fieldIndex].our_player_ids[playerIndex] = playerId;
      return newFields;
    });
  };

  const updateOpponentName = (
    fieldIndex: number,
    opponentIndex: number,
    name: string
  ) => {
    setFields((prev) => {
      const newFields = [...prev];
      newFields[fieldIndex].opponent_names[opponentIndex] = name;
      return newFields;
    });
  };

  const getSelectedPlayers = () => {
    const selected: string[] = [];
    fields.forEach((field) => {
      field.our_player_ids.forEach((id) => {
        if (id && !selected.includes(id)) {
          selected.push(id);
        }
      });
    });
    return selected;
  };

  const isPlayerSelected = (playerId: string) => {
    return getSelectedPlayers().includes(playerId);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // Validate date
    if (!date) {
      setError("Date is required");
      setIsLoading(false);
      return;
    }

    // Opponent team name is optional (for backward compatibility)
    // If not provided, it will be set to null

    // Validate all fields have 4 players
    for (let i = 0; i < fields.length; i++) {
      const field = fields[i];
      if (field.our_player_ids.some((id) => !id)) {
        setError(
          `${getFieldDisplayName(
            i + 1
          )} Battlefield must have 4 players selected`
        );
        setIsLoading(false);
        return;
      }
      if (field.opponent_names.some((name) => !name.trim())) {
        setError(
          `${getFieldDisplayName(i + 1)} Battlefield must have 4 opponent names`
        );
        setIsLoading(false);
        return;
      }
    }

    // Check for duplicate players
    const selectedPlayers = getSelectedPlayers();
    if (selectedPlayers.length !== 20) {
      setError("All 20 players must be unique (5 fields × 4 players)");
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/gvg-events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          fields,
          opponent_team_name: opponentTeamName,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        router.push(`/gvg/${data.id}`);
        router.refresh();
      } else {
        setError(data.error || "Error creating event");
      }
    } catch (err) {
      setError("Connection error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative">
      <div className="fixed inset-0 z-0">
        <Image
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
          <div className="max-w-[1400px] mx-auto">
            <Link href="/gvg">
              <Button
                variant="ghost"
                className="mb-6 text-slate-400 hover:bg-slate-500/10 hover:text-slate-200 cursor-pointer"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to GVG
              </Button>
            </Link>

            <Card className="border-red-500/30 bg-slate-900/50 backdrop-blur">
              <CardHeader>
                <CardTitle className="text-2xl text-slate-100">
                  Create New Guild War
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <Label htmlFor="date" className="text-slate-300">
                      War Date
                    </Label>
                    <Input
                      id="date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="border-slate-600 bg-slate-800/50 text-slate-100 mt-2"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="opponent-team-name" className="text-slate-300">
                      Opponent Team Name
                    </Label>
                      <Input
                      id="opponent-team-name"
                      type="text"
                      value={opponentTeamName}
                      onChange={(e) => setOpponentTeamName(e.target.value)}
                      className="border-slate-600 bg-slate-800/50 text-slate-100 mt-2"
                      placeholder="Enter opponent team name (optional)..."
                    />
                  </div>

                  <div className="space-y-6">
                    <Label className="text-slate-300 text-lg font-semibold">
                      Select Players for Each Battlefield
                    </Label>
                    {isLoadingMembers ? (
                      <p className="text-slate-400">Loading members...</p>
                    ) : (
                      <div className="grid gap-6">
                        {fields.map((field, fieldIndex) => (
                          <Card
                            key={fieldIndex}
                            className="border-red-500/20 bg-slate-800/30"
                          >
                            <CardHeader>
                              <div className="flex items-center gap-4">
                                <Image
                                  src={getFieldImage(fieldIndex + 1)}
                                  alt={getFieldDisplayName(fieldIndex + 1)}
                                  width={80}
                                  height={80}
                                  className="rounded-lg"
                                />
                                <CardTitle className="text-xl text-slate-100">
                                  {getFieldDisplayName(fieldIndex + 1)}{" "}
                                  Battlefield
                                </CardTitle>
                              </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Our Players */}
                                <div className="space-y-2">
                                  <Label className="text-slate-300 font-semibold">
                                    Our Players
                                  </Label>
                                  {Array(4)
                                    .fill(null)
                                    .map((_, playerIndex) => (
                                      <div
                                        key={playerIndex}
                                        className="space-y-1"
                                      >
                                        <Label
                                          htmlFor={`field-${fieldIndex}-player-${playerIndex}`}
                                          className="text-xs text-slate-400"
                                        >
                                          Player {playerIndex + 1}
                                        </Label>
                                        <select
                                          id={`field-${fieldIndex}-player-${playerIndex}`}
                                          value={
                                            field.our_player_ids[playerIndex] ||
                                            ""
                                          }
                                          onChange={(e) =>
                                            updateFieldPlayer(
                                              fieldIndex,
                                              playerIndex,
                                              e.target.value
                                            )
                                          }
                                          className="w-full px-3 py-2 rounded-lg border border-slate-600 bg-slate-800/50 text-slate-100 focus:outline-none focus:ring-2 focus:ring-red-500/50"
                                          required
                                        >
                                          <option value="">
                                            Select player...
                                          </option>
                                          {members.map((member) => (
                                            <option
                                              key={member.id}
                                              value={member.id}
                                              disabled={
                                                isPlayerSelected(member.id) &&
                                                field.our_player_ids[
                                                  playerIndex
                                                ] !== member.id
                                              }
                                            >
                                              {member.name}
                                              {isPlayerSelected(member.id) &&
                                              field.our_player_ids[
                                                playerIndex
                                              ] !== member.id
                                                ? " (already selected)"
                                                : ""}
                                            </option>
                                          ))}
                                        </select>
                                      </div>
                                    ))}
                                </div>

                                {/* Opponents */}
                                <div className="space-y-2">
                                  <Label className="text-slate-300 font-semibold">
                                    Opponents
                                  </Label>
                                  {Array(4)
                                    .fill(null)
                                    .map((_, opponentIndex) => (
                                      <div
                                        key={opponentIndex}
                                        className="space-y-1"
                                      >
                                        <Label
                                          htmlFor={`field-${fieldIndex}-opponent-${opponentIndex}`}
                                          className="text-xs text-slate-400"
                                        >
                                          Opponent {opponentIndex + 1}
                                        </Label>
                                        <Input
                                          id={`field-${fieldIndex}-opponent-${opponentIndex}`}
                                          type="text"
                                          value={
                                            field.opponent_names[opponentIndex]
                                          }
                                          onChange={(e) =>
                                            updateOpponentName(
                                              fieldIndex,
                                              opponentIndex,
                                              e.target.value
                                            )
                                          }
                                          className="border-slate-600 bg-slate-800/50 text-slate-100"
                                          placeholder={`Player ${
                                            opponentIndex + 1
                                          }`}
                                          required
                                        />
                                      </div>
                                    ))}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>

                  {error && (
                    <p className="text-sm text-red-400 bg-red-400/10 p-3 rounded-lg">
                      {error}
                    </p>
                  )}

                  <Button
                    type="submit"
                    className="w-full bg-orange-600 hover:bg-orange-700 cursor-pointer"
                    disabled={isLoading || isLoadingMembers}
                  >
                    {isLoading ? "Creating..." : "Create War Event"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
