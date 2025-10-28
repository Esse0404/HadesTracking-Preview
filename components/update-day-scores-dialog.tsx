"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Save } from "lucide-react";
import Image from "next/image";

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

interface UpdateDayScoresDialogProps {
  isOpen: boolean;
  onClose: () => void;
  day: number;
  members: Member[];
  mimics: string[];
  existingScores: Score[];
  eventId: string;
  onSave: () => void;
}

export function UpdateDayScoresDialog({
  isOpen,
  onClose,
  day,
  members,
  mimics,
  existingScores,
  eventId,
  onSave,
}: UpdateDayScoresDialogProps) {
  const [scores, setScores] = useState<Record<string, Record<string, number>>>(
    {}
  );
  const [isSaving, setIsSaving] = useState(false);

  // Initialize scores from existing data
  useEffect(() => {
    const initialScores: Record<string, Record<string, number>> = {};
    members.forEach((member) => {
      initialScores[member.id] = {};
      mimics.forEach((mimic) => {
        const existing = existingScores.find(
          (s) =>
            s.member_id === member.id && s.day === day && s.mimic_name === mimic
        );
        initialScores[member.id][mimic] = existing?.score || 0;
      });
    });
    setScores(initialScores);
  }, [isOpen, members, mimics, existingScores, day]);

  const handleScoreChange = (
    memberId: string,
    mimicName: string,
    value: string
  ) => {
    const numValue = value === "" ? 0 : parseInt(value);
    setScores((prev) => ({
      ...prev,
      [memberId]: {
        ...prev[memberId],
        [mimicName]: isNaN(numValue) ? 0 : numValue,
      },
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);

    try {
      // Save all scores for this day
      for (const member of members) {
        for (const mimic of mimics) {
          const score = scores[member.id]?.[mimic] || 0;

          await fetch("/api/mimic-event-scores", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              event_id: eventId,
              member_id: member.id,
              day,
              mimic_name: mimic,
              score,
            }),
          });
        }
      }

      onSave();
      onClose();
    } catch (error) {
      console.error("Error saving scores:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[80vh] overflow-y-auto bg-slate-900 border-slate-700">
        <DialogHeader>
          <DialogTitle className="text-slate-100">
            Update Day {day} Scores
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Enter scores for all players and mimics
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left p-2 text-slate-300">Player</th>
                  {mimics.map((mimic) => (
                    <th key={mimic} className="text-center p-2 text-slate-300">
                      <div className="flex flex-col items-center gap-1">
                        <Image
                          src={`/assetsoul/${mimic}.webp`}
                          alt={mimic}
                          width={32}
                          height={32}
                          className="rounded"
                        />
                        <span className="text-xs capitalize">{mimic}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr key={member.id} className="border-b border-slate-700">
                    <td className="p-2 text-slate-200 font-medium">
                      {member.name}
                    </td>
                    {mimics.map((mimic) => (
                      <td key={mimic} className="p-2">
                        <Input
                          type="text"
                          inputMode="numeric"
                          value={
                            scores[member.id]?.[mimic]
                              ? scores[member.id]?.[mimic].toLocaleString(
                                  "en-US"
                                )
                              : ""
                          }
                          onChange={(e) => {
                            const value = e.target.value.replace(/,/g, "");
                            handleScoreChange(member.id, mimic, value);
                          }}
                          className="w-40 mx-auto text-center border-slate-600 bg-slate-800/50 text-slate-100 text-lg"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            className="border-slate-600 text-slate-300 hover:bg-slate-800"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-slate-600 hover:bg-slate-700"
          >
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
