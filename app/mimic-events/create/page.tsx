"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardHeader } from "@/components/dashboard-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Calendar } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const MIMIC_COLORS = [
  { name: "purple", label: "Purple" },
  { name: "blue", label: "Blue" },
  { name: "red", label: "Red" },
  { name: "green", label: "Green" },
  { name: "white", label: "White" },
  { name: "black", label: "Black" },
];

export default function CreateEventPage() {
  const router = useRouter();
  const [dateStart, setDateStart] = useState("");
  const [selectedMimics, setSelectedMimics] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Calculate end date (7 days total: start + 6 more days)
  const calculateEndDate = (startDate: string) => {
    if (!startDate) return "";
    const start = new Date(startDate);
    start.setDate(start.getDate() + 6);
    return start.toISOString().split("T")[0];
  };

  const toggleMimic = (mimicName: string) => {
    setSelectedMimics((prev) => {
      if (prev.includes(mimicName)) {
        // If already selected, remove it
        return prev.filter((m) => m !== mimicName);
      } else {
        // If not selected and less than 3, add it
        if (prev.length < 3) {
          return [...prev, mimicName];
        }
        return prev;
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    if (!dateStart || selectedMimics.length !== 3) {
      setError("All fields are required and exactly 3 mimics must be selected");
      setIsLoading(false);
      return;
    }

    const dateEnd = calculateEndDate(dateStart);

    try {
      const response = await fetch("/api/mimic-events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date_start: dateStart,
          date_end: dateEnd,
          mimic1: selectedMimics[0],
          mimic2: selectedMimics[1],
          mimic3: selectedMimics[2],
        }),
      });

      const data = await response.json();

      if (response.ok) {
        router.push(`/mimic-events/${data.id}`);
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
    <div className="min-h-screen">
      <DashboardHeader />

      <main className="ml-0 md:ml-64 pt-20 md:pt-8 px-4 py-8 transition-all">
        <div className="max-w-[1400px] mx-auto">
          <Link href="/mimic-events">
            <Button
              variant="ghost"
              className="mb-6 text-slate-400 hover:bg-slate-500/10 hover:text-slate-200 cursor-pointer"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Events
            </Button>
          </Link>

          <Card className="border-slate-700/50 bg-slate-900/50 backdrop-blur max-w-2xl">
            <CardHeader>
              <CardTitle className="text-2xl text-slate-100">
                Create New Event
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="date_start" className="text-slate-300">
                      Start Date
                    </Label>
                    <Input
                      id="date_start"
                      type="date"
                      value={dateStart}
                      onChange={(e) => setDateStart(e.target.value)}
                      className="border-slate-600 bg-slate-800/50 text-slate-100 mt-2"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="date_end" className="text-slate-300">
                      End Date (automatically calculated - 7 days total)
                    </Label>
                    <Input
                      id="date_end"
                      type="date"
                      value={calculateEndDate(dateStart)}
                      readOnly
                      disabled
                      className="border-slate-600 bg-slate-700/50 text-slate-400 mt-2 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-slate-300">
                    Select 3 Mimics ({selectedMimics.length}/3 selected)
                  </Label>
                  <div className="grid grid-cols-3 gap-4">
                    {MIMIC_COLORS.map((mimic) => {
                      const isSelected = selectedMimics.includes(mimic.name);
                      const canSelect = selectedMimics.length < 3 || isSelected;

                      return (
                        <button
                          key={mimic.name}
                          type="button"
                          onClick={() => toggleMimic(mimic.name)}
                          disabled={!canSelect}
                          className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                            isSelected
                              ? "border-slate-500 bg-slate-500/10"
                              : canSelect
                              ? "border-slate-600 bg-slate-800/50 hover:border-slate-500 hover:bg-slate-800/70"
                              : "border-slate-700 bg-slate-900/50 opacity-50 cursor-not-allowed"
                          }`}
                        >
                          <div className="flex flex-col items-center gap-2">
                            <Image
                              src={`/assetsoul/${mimic.name}.webp`}
                              alt={mimic.label}
                              width={64}
                              height={64}
                              className="rounded"
                            />
                            <span className="text-sm font-bold text-slate-100">
                              {mimic.label}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {selectedMimics.length > 0 && (
                    <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                      <p className="text-sm text-slate-400 mb-2">
                        Selected mimics:
                      </p>
                      <div className="flex gap-2 flex-wrap">
                        {selectedMimics.map((mimicName, index) => (
                          <div
                            key={mimicName}
                            className="flex items-center gap-2 px-3 py-1 rounded bg-slate-500/10 border border-slate-500/30"
                          >
                            <span className="text-xs font-bold text-red-400">
                              #{index + 1}
                            </span>
                            <Image
                              src={`/assetsoul/${mimicName}.webp`}
                              alt={mimicName}
                              width={24}
                              height={24}
                              className="rounded"
                            />
                            <span className="text-xs font-bold text-slate-200 capitalize">
                              {mimicName}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {error && <p className="text-sm text-red-400">{error}</p>}

                <Button
                  type="submit"
                  className="w-full bg-red-600 hover:bg-red-700 cursor-pointer"
                  disabled={isLoading}
                >
                  {isLoading ? "Creating..." : "Create Event"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
