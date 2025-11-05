"use client";

import type React from "react";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Trash2, Save } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Image from "next/image";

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

interface Progress {
  journey_chapter: number | string;
  journey_stage: number | string;
  tos_level: number | string;
  ton_level: number | string;
  tomb_elf: number | string;
  tomb_human: number | string;
  tomb_horde: number | string;
  tomb_ld: number | string;
  tomb_undead: number | string;
  mimic_white: number | string;
  mimic_red: number | string;
  mimic_green: number | string;
  mimic_black: number | string;
  mimic_blue: number | string;
  mimic_purple: number | string;
  book_progress?: number | string;
  book2_progress?: number | string;
  book3_progress?: number | string;
  strength_1?: number | string;
  strength_2?: number | string;
  strength_3?: number | string;
  strength_4?: number | string;
  agility_1?: number | string;
  agility_2?: number | string;
  agility_3?: number | string;
  agility_4?: number | string;
  intelligence_1?: number | string;
  intelligence_2?: number | string;
  intelligence_3?: number | string;
  intelligence_4?: number | string;
  artifacts?: Record<string, number>;
}

interface Member {
  id: string;
  name: string;
  power?: number;
  avatar_url?: string | null;
  progress?: Progress | Progress[] | null;
}

export function EditMemberForm({ member }: { member: Member }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deletePasswordError, setDeletePasswordError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  // Reset delete password when dialog closes
  const resetDeleteState = () => {
    setDeletePassword("");
    setDeletePasswordError("");
  };

  // Get progress data, handling both array and single object cases
  const getProgressData = () => {
    if (!member.progress) return null;
    if (Array.isArray(member.progress)) {
      return member.progress[0] || null;
    }
    return member.progress as Progress;
  };

  const initialProgress = getProgressData() || {
    journey_chapter: 1,
    journey_stage: 1,
    tos_level: 1,
    ton_level: 1,
    tomb_elf: 1,
    tomb_human: 1,
    tomb_horde: 1,
    tomb_ld: 1,
    tomb_undead: 1,
    mimic_white: 0,
    mimic_red: 0,
    mimic_green: 0,
    mimic_black: 0,
    mimic_blue: 0,
    mimic_purple: 0,
    book_progress: "0",
    book2_progress: "0",
    book3_progress: "0",
    strength_1: "0",
    strength_2: "0",
    strength_3: "0",
    strength_4: "0",
    agility_1: "0",
    agility_2: "0",
    agility_3: "0",
    agility_4: "0",
    intelligence_1: "0",
    intelligence_2: "0",
    intelligence_3: "0",
    intelligence_4: "0",
    artifacts: {},
  };

  console.log("Initial progress:", initialProgress);

  const [memberName, setMemberName] = useState(member.name);
  const [power, setPower] = useState(member.power || 0);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    member.avatar_url || null
  );
  const [progress, setProgress] = useState(initialProgress);
  const [artifacts, setArtifacts] = useState<Record<string, number>>(
    initialProgress.artifacts || {}
  );

  const updateArtifact = (artifactName: string, value: number) => {
    setArtifacts((prev) => ({
      ...prev,
      [artifactName]: Math.max(0, Math.min(99, value)),
    }));
  };

  const getArtifactCount = (artifactName: string) => {
    return artifacts[artifactName] || 0;
  };

  // Helper function to handle number input changes
  const handleNumberChange = (field: keyof typeof progress, value: string) => {
    setProgress({
      ...progress,
      [field]: value === "" ? "" : Number.parseInt(value) || value,
    });
  };

  // Helper function for decimal fields (books)
  const handleDecimalChange = (field: keyof typeof progress, value: string) => {
    setProgress({
      ...progress,
      [field]: value === "" ? "" : value,
    });
  };

  // Helper function to handle blur and set minimum if empty
  const handleNumberBlur = (
    field: keyof typeof progress,
    defaultValue: number | string
  ) => {
    const val = progress[field];
    if (
      val === "" ||
      val === undefined ||
      val === null ||
      (typeof val !== "string" && Number.isNaN(Number(val)))
    ) {
      setProgress({
        ...progress,
        [field]: defaultValue,
      });
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    setDeletePasswordError("");

    try {
      const response = await fetch(`/api/members?id=${member.id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          password: deletePassword,
        }),
      });

      if (response.ok) {
        router.push("/dashboard");
        router.refresh();
      } else if (response.status === 403) {
        setDeletePasswordError("Incorrect password");
      } else {
        alert("Error deleting member");
      }
    } catch (err) {
      alert("Connection error");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError("Avatar image must be less than 2MB");
        return;
      }
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError("");
    setSuccess(false);

    let avatarUrl = member.avatar_url;

    // Upload new avatar if provided
    if (avatarFile) {
      const formData = new FormData();
      formData.append("file", avatarFile);
      const uploadResponse = await fetch("/api/upload-avatar", {
        method: "POST",
        body: formData,
      });
      if (uploadResponse.ok) {
        const uploadData = await uploadResponse.json();
        avatarUrl = uploadData.url;
      } else {
        setError("Failed to upload avatar");
        setIsSaving(false);
        return;
      }
    }

    // Convert all string/number values to proper numbers with validation
    const cleanedProgress = {
      journey_chapter:
        typeof progress.journey_chapter === "string"
          ? parseInt(progress.journey_chapter) || 1
          : progress.journey_chapter,
      journey_stage:
        typeof progress.journey_stage === "string"
          ? parseInt(progress.journey_stage) || 1
          : progress.journey_stage,
      tos_level:
        typeof progress.tos_level === "string"
          ? parseInt(progress.tos_level) || 1
          : progress.tos_level,
      ton_level:
        typeof progress.ton_level === "string"
          ? parseInt(progress.ton_level) || 1
          : progress.ton_level,
      tomb_elf:
        typeof progress.tomb_elf === "string"
          ? parseInt(progress.tomb_elf) || 1
          : progress.tomb_elf,
      tomb_human:
        typeof progress.tomb_human === "string"
          ? parseInt(progress.tomb_human) || 1
          : progress.tomb_human,
      tomb_horde:
        typeof progress.tomb_horde === "string"
          ? parseInt(progress.tomb_horde) || 1
          : progress.tomb_horde,
      tomb_ld:
        typeof progress.tomb_ld === "string"
          ? parseInt(progress.tomb_ld) || 1
          : progress.tomb_ld,
      tomb_undead:
        typeof progress.tomb_undead === "string"
          ? parseInt(progress.tomb_undead) || 1
          : progress.tomb_undead,
      mimic_white:
        typeof progress.mimic_white === "string"
          ? parseInt(progress.mimic_white) || 0
          : progress.mimic_white,
      mimic_red:
        typeof progress.mimic_red === "string"
          ? parseInt(progress.mimic_red) || 0
          : progress.mimic_red,
      mimic_green:
        typeof progress.mimic_green === "string"
          ? parseInt(progress.mimic_green) || 0
          : progress.mimic_green,
      mimic_black:
        typeof progress.mimic_black === "string"
          ? parseInt(progress.mimic_black) || 0
          : progress.mimic_black,
      mimic_blue:
        typeof progress.mimic_blue === "string"
          ? parseInt(progress.mimic_blue) || 0
          : progress.mimic_blue,
      mimic_purple:
        typeof progress.mimic_purple === "string"
          ? parseInt(progress.mimic_purple) || 0
          : progress.mimic_purple,
      book_progress:
        typeof progress.book_progress === "string"
          ? parseFloat(progress.book_progress) || 0
          : typeof progress.book_progress === "number"
          ? progress.book_progress
          : 0,
      book2_progress:
        typeof progress.book2_progress === "string"
          ? parseFloat(progress.book2_progress) || 0
          : typeof progress.book2_progress === "number"
          ? progress.book2_progress
          : 0,
      book3_progress:
        typeof progress.book3_progress === "string"
          ? parseFloat(progress.book3_progress) || 0
          : typeof progress.book3_progress === "number"
          ? progress.book3_progress
          : 0,
      strength_1:
        typeof progress.strength_1 === "string"
          ? parseInt(progress.strength_1) || 0
          : typeof progress.strength_1 === "number"
          ? progress.strength_1
          : 0,
      strength_2:
        typeof progress.strength_2 === "string"
          ? parseInt(progress.strength_2) || 0
          : typeof progress.strength_2 === "number"
          ? progress.strength_2
          : 0,
      strength_3:
        typeof progress.strength_3 === "string"
          ? parseInt(progress.strength_3) || 0
          : typeof progress.strength_3 === "number"
          ? progress.strength_3
          : 0,
      strength_4:
        typeof progress.strength_4 === "string"
          ? parseInt(progress.strength_4) || 0
          : typeof progress.strength_4 === "number"
          ? progress.strength_4
          : 0,
      agility_1:
        typeof progress.agility_1 === "string"
          ? parseInt(progress.agility_1) || 0
          : typeof progress.agility_1 === "number"
          ? progress.agility_1
          : 0,
      agility_2:
        typeof progress.agility_2 === "string"
          ? parseInt(progress.agility_2) || 0
          : typeof progress.agility_2 === "number"
          ? progress.agility_2
          : 0,
      agility_3:
        typeof progress.agility_3 === "string"
          ? parseInt(progress.agility_3) || 0
          : typeof progress.agility_3 === "number"
          ? progress.agility_3
          : 0,
      agility_4:
        typeof progress.agility_4 === "string"
          ? parseInt(progress.agility_4) || 0
          : typeof progress.agility_4 === "number"
          ? progress.agility_4
          : 0,
      intelligence_1:
        typeof progress.intelligence_1 === "string"
          ? parseInt(progress.intelligence_1) || 0
          : typeof progress.intelligence_1 === "number"
          ? progress.intelligence_1
          : 0,
      intelligence_2:
        typeof progress.intelligence_2 === "string"
          ? parseInt(progress.intelligence_2) || 0
          : typeof progress.intelligence_2 === "number"
          ? progress.intelligence_2
          : 0,
      intelligence_3:
        typeof progress.intelligence_3 === "string"
          ? parseInt(progress.intelligence_3) || 0
          : typeof progress.intelligence_3 === "number"
          ? progress.intelligence_3
          : 0,
      intelligence_4:
        typeof progress.intelligence_4 === "string"
          ? parseInt(progress.intelligence_4) || 0
          : typeof progress.intelligence_4 === "number"
          ? progress.intelligence_4
          : 0,
    };

    try {
      // Update member info (name, power, and avatar)
      const memberResponse = await fetch("/api/members", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: member.id,
          name: memberName,
          power: parseInt(power.toString()),
          avatar_url: avatarUrl,
        }),
      });

      if (!memberResponse.ok) {
        const memberData = await memberResponse.json();
        setError(memberData.error || "Error updating member info");
        setIsSaving(false);
        return;
      }

      // Update progress
      const response = await fetch("/api/progress", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          member_id: member.id,
          ...cleanedProgress,
          artifacts,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
        router.refresh();
      } else {
        setError(data.error || "Error updating progress");
      }
    } catch (err) {
      setError("Connection error");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="mx-auto max-w-3xl border-slate-700/50 bg-slate-900/50 backdrop-blur">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl text-slate-100">
              Edit Member
            </CardTitle>
            <CardDescription className="text-slate-400">
              Update member info and progress
            </CardDescription>
          </div>
          <AlertDialog onOpenChange={(open) => !open && resetDeleteState()}>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="border-slate-600 bg-slate-800/50 text-slate-300 hover:bg-slate-700 hover:text-slate-100 cursor-pointer"
                size="sm"
                disabled={isDeleting}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="border-slate-700/50 bg-slate-900">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-slate-100">
                  Confirm Deletion
                </AlertDialogTitle>
                <AlertDialogDescription className="text-slate-400">
                  This action cannot be undone. All progress for {member.name}{" "}
                  will be permanently deleted.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="py-4">
                <Label htmlFor="delete-password" className="text-slate-200">
                  Enter password to confirm
                </Label>
                <Input
                  id="delete-password"
                  type="password"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  className="mt-2 border-slate-600 bg-slate-800/50 text-slate-100"
                  placeholder="Enter password..."
                  disabled={isDeleting}
                />
                {deletePasswordError && (
                  <p className="mt-2 text-sm text-red-400">
                    {deletePasswordError}
                  </p>
                )}
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel
                  className="border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700"
                  disabled={isDeleting}
                >
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-red-600 hover:bg-red-700"
                  disabled={isDeleting || !deletePassword}
                >
                  {isDeleting ? "Deleting..." : "Delete"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave}>
          <div className="mb-6 space-y-4">
            {/* Member Name and Avatar */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="member-name" className="text-slate-200">
                  Member Name
                </Label>
                <Input
                  id="member-name"
                  type="text"
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  className="border-slate-600 bg-slate-800/50 text-slate-100"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="avatar" className="text-slate-200">
                  Avatar (Optional, max 2MB)
                </Label>
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById("avatar")?.click()}
                    className="cursor-pointer border-slate-600 bg-slate-800/50 text-slate-300 hover:bg-slate-700 hover:text-slate-100"
                  >
                    Upload
                  </Button>
                  <input
                    id="avatar"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                  {avatarPreview && (
                    <Image
                      src={avatarPreview}
                      alt="Avatar preview"
                      width={48}
                      height={48}
                      className="rounded-full border-2 border-slate-600"
                    />
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="member-power" className="text-slate-200">
                GVG Power
              </Label>
              <Input
                id="member-power"
                type="number"
                min="0"
                value={power}
                onChange={(e) => setPower(parseInt(e.target.value) || 0)}
                className="border-slate-600 bg-slate-800/50 text-slate-100"
              />
            </div>
          </div>

          <Tabs defaultValue="main" className="w-full">
            <TabsList className="grid w-full grid-cols-6 bg-slate-800/50">
              <TabsTrigger
                value="main"
                className="data-[state=active]:bg-slate-700 text-slate-300 data-[state=active]:text-white cursor-pointer"
              >
                Main
              </TabsTrigger>
              <TabsTrigger
                value="tomb"
                className="data-[state=active]:bg-slate-700 text-slate-300 data-[state=active]:text-white cursor-pointer"
              >
                Tomb
              </TabsTrigger>
              <TabsTrigger
                value="mimic"
                className="data-[state=active]:bg-slate-700 text-slate-300 data-[state=active]:text-white cursor-pointer"
              >
                Mimic
              </TabsTrigger>
              <TabsTrigger
                value="books"
                className="data-[state=active]:bg-slate-700 text-slate-300 data-[state=active]:text-white cursor-pointer"
              >
                Books
              </TabsTrigger>
              <TabsTrigger
                value="stats"
                className="data-[state=active]:bg-slate-700 text-slate-300 data-[state=active]:text-white cursor-pointer"
              >
                Relics
              </TabsTrigger>
              <TabsTrigger
                value="artifacts"
                className="data-[state=active]:bg-slate-700 text-slate-300 data-[state=active]:text-white cursor-pointer"
              >
                Artifacts
              </TabsTrigger>
            </TabsList>

            <TabsContent value="main" className="space-y-4 pt-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="journey_chapter" className="text-slate-300">
                    Journey - Chapter (1-76)
                  </Label>
                  <Input
                    id="journey_chapter"
                    type="number"
                    min="1"
                    max="76"
                    value={progress.journey_chapter}
                    onChange={(e) =>
                      handleNumberChange("journey_chapter", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("journey_chapter", 1)}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="journey_stage" className="text-slate-300">
                    Journey - Stage (1-60)
                  </Label>
                  <Input
                    id="journey_stage"
                    type="number"
                    min="1"
                    max="60"
                    value={progress.journey_stage}
                    onChange={(e) =>
                      handleNumberChange("journey_stage", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("journey_stage", 1)}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="tos_level" className="text-slate-300">
                    Tower of Souls (1-1800)
                  </Label>
                  <Input
                    id="tos_level"
                    type="number"
                    min="1"
                    max="1800"
                    value={progress.tos_level}
                    onChange={(e) =>
                      handleNumberChange("tos_level", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("tos_level", 1)}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ton_level" className="text-slate-300">
                    Tower of Night (1-300)
                  </Label>
                  <Input
                    id="ton_level"
                    type="number"
                    min="1"
                    max="300"
                    value={progress.ton_level}
                    onChange={(e) =>
                      handleNumberChange("ton_level", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("ton_level", 1)}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="tomb" className="space-y-4 pt-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label
                    htmlFor="tomb_elf"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/elf.webp"
                      alt="Elf"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Elf (1-1000)
                  </Label>
                  <Input
                    id="tomb_elf"
                    type="number"
                    min="1"
                    max="1000"
                    value={progress.tomb_elf}
                    onChange={(e) =>
                      handleNumberChange("tomb_elf", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("tomb_elf", 1)}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="tomb_human"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/human.webp"
                      alt="Human"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Human (1-1000)
                  </Label>
                  <Input
                    id="tomb_human"
                    type="number"
                    min="1"
                    max="1000"
                    value={progress.tomb_human}
                    onChange={(e) =>
                      handleNumberChange("tomb_human", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("tomb_human", 1)}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="tomb_horde"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/horde.webp"
                      alt="Horde"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Horde (1-1000)
                  </Label>
                  <Input
                    id="tomb_horde"
                    type="number"
                    min="1"
                    max="1000"
                    value={progress.tomb_horde}
                    onChange={(e) =>
                      handleNumberChange("tomb_horde", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("tomb_horde", 1)}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="tomb_ld"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/ld.webp"
                      alt="L/D"
                      width={16}
                      height={16}
                      className="rounded"
                    />
                    L/D (1-1000)
                  </Label>
                  <Input
                    id="tomb_ld"
                    type="number"
                    min="1"
                    max="1000"
                    value={progress.tomb_ld}
                    onChange={(e) =>
                      handleNumberChange("tomb_ld", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("tomb_ld", 1)}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="tomb_undead"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/undead.webp"
                      alt="Undead"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Undead (1-1000)
                  </Label>
                  <Input
                    id="tomb_undead"
                    type="number"
                    min="1"
                    max="1000"
                    value={progress.tomb_undead}
                    onChange={(e) =>
                      handleNumberChange("tomb_undead", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("tomb_undead", 1)}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="mimic" className="space-y-4 pt-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label
                    htmlFor="mimic_white"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/white.webp"
                      alt="White"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    White (0-1,000,000,000,000)
                  </Label>
                  <Input
                    id="mimic_white"
                    type="number"
                    min="0"
                    max="1000000000000"
                    value={progress.mimic_white}
                    onChange={(e) =>
                      handleNumberChange("mimic_white", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("mimic_white", 0)}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="mimic_red"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/red.webp"
                      alt="Red"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Red (0-1,000,000,000,000)
                  </Label>
                  <Input
                    id="mimic_red"
                    type="number"
                    min="0"
                    max="1000000000000"
                    value={progress.mimic_red}
                    onChange={(e) =>
                      handleNumberChange("mimic_red", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("mimic_red", 0)}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="mimic_green"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/green.webp"
                      alt="Green"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Green (0-1,000,000,000,000)
                  </Label>
                  <Input
                    id="mimic_green"
                    type="number"
                    min="0"
                    max="1000000000000"
                    value={progress.mimic_green}
                    onChange={(e) =>
                      handleNumberChange("mimic_green", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("mimic_green", 0)}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="mimic_black"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/black.webp"
                      alt="Black"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Black (0-1,000,000,000,000)
                  </Label>
                  <Input
                    id="mimic_black"
                    type="number"
                    min="0"
                    max="1000000000000"
                    value={progress.mimic_black}
                    onChange={(e) =>
                      handleNumberChange("mimic_black", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("mimic_black", 0)}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="mimic_blue"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/blue.webp"
                      alt="Blue"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Blue (0-1,000,000,000,000)
                  </Label>
                  <Input
                    id="mimic_blue"
                    type="number"
                    min="0"
                    max="1000000000000"
                    value={progress.mimic_blue}
                    onChange={(e) =>
                      handleNumberChange("mimic_blue", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("mimic_blue", 0)}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="mimic_purple"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/purple.webp"
                      alt="Purple"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Purple (0-1,000,000,000,000)
                  </Label>
                  <Input
                    id="mimic_purple"
                    type="number"
                    min="0"
                    max="1000000000000"
                    value={progress.mimic_purple}
                    onChange={(e) =>
                      handleNumberChange("mimic_purple", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("mimic_purple", 0)}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="books" className="space-y-4 pt-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label
                    htmlFor="book_progress"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    Book of Heroes (0-100%)
                    <Image
                      src="/assetsoul/book/book.webp"
                      alt="Book of Heroes"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                  </Label>
                  <Input
                    id="book_progress"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={progress.book_progress ?? ""}
                    onChange={(e) =>
                      handleDecimalChange("book_progress", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("book_progress", "0")}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="book2_progress"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    Book of Light (0-100%)
                    <Image
                      src="/assetsoul/book/book2.webp"
                      alt="Book of Light"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                  </Label>
                  <Input
                    id="book2_progress"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={progress.book2_progress ?? ""}
                    onChange={(e) =>
                      handleDecimalChange("book2_progress", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("book2_progress", "0")}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="book3_progress"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    Book of Darkness (0-100%)
                    <Image
                      src="/assetsoul/book/book3.webp"
                      alt="Book of Darkness"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                  </Label>
                  <Input
                    id="book3_progress"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={progress.book3_progress ?? ""}
                    onChange={(e) =>
                      handleDecimalChange("book3_progress", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("book3_progress", "0")}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="stats" className="space-y-6 pt-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label
                    htmlFor="agility_1"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/relics/agi1.webp"
                      alt="AGI 1"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Agility 1 (0-60)
                  </Label>
                  <Input
                    id="agility_1"
                    type="number"
                    min="0"
                    max="60"
                    placeholder="0-60"
                    value={progress.agility_1 ?? ""}
                    onChange={(e) =>
                      handleNumberChange("agility_1", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("agility_1", "0")}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="agility_2"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/relics/agi2.webp"
                      alt="AGI 2"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Agility 2 (0-60)
                  </Label>
                  <Input
                    id="agility_2"
                    type="number"
                    min="0"
                    max="60"
                    placeholder="0-60"
                    value={progress.agility_2 ?? ""}
                    onChange={(e) =>
                      handleNumberChange("agility_2", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("agility_2", "0")}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="agility_3"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/relics/agi3.webp"
                      alt="AGI 3"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Agility 3 (0-60)
                  </Label>
                  <Input
                    id="agility_3"
                    type="number"
                    min="0"
                    max="60"
                    placeholder="0-60"
                    value={progress.agility_3 ?? ""}
                    onChange={(e) =>
                      handleNumberChange("agility_3", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("agility_3", "0")}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="agility_4"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/relics/agi4.webp"
                      alt="AGI 4"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Agility 4 (0-60)
                  </Label>
                  <Input
                    id="agility_4"
                    type="number"
                    min="0"
                    max="60"
                    placeholder="0-60"
                    value={progress.agility_4 ?? ""}
                    onChange={(e) =>
                      handleNumberChange("agility_4", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("agility_4", "0")}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label
                    htmlFor="intelligence_1"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/relics/int1.webp"
                      alt="INT 1"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Intelligence 1 (0-60)
                  </Label>
                  <Input
                    id="intelligence_1"
                    type="number"
                    min="0"
                    max="60"
                    placeholder="0-60"
                    value={progress.intelligence_1 ?? ""}
                    onChange={(e) =>
                      handleNumberChange("intelligence_1", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("intelligence_1", "0")}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="intelligence_2"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/relics/int2.webp"
                      alt="INT 2"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Intelligence 2 (0-60)
                  </Label>
                  <Input
                    id="intelligence_2"
                    type="number"
                    min="0"
                    max="60"
                    placeholder="0-60"
                    value={progress.intelligence_2 ?? ""}
                    onChange={(e) =>
                      handleNumberChange("intelligence_2", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("intelligence_2", "0")}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="intelligence_3"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/relics/int3.webp"
                      alt="INT 3"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Intelligence 3 (0-60)
                  </Label>
                  <Input
                    id="intelligence_3"
                    type="number"
                    min="0"
                    max="60"
                    placeholder="0-60"
                    value={progress.intelligence_3 ?? ""}
                    onChange={(e) =>
                      handleNumberChange("intelligence_3", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("intelligence_3", "0")}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="intelligence_4"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/relics/int4.webp"
                      alt="INT 4"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Intelligence 4 (0-60)
                  </Label>
                  <Input
                    id="intelligence_4"
                    type="number"
                    min="0"
                    max="60"
                    placeholder="0-60"
                    value={progress.intelligence_4 ?? ""}
                    onChange={(e) =>
                      handleNumberChange("intelligence_4", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("intelligence_4", "0")}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label
                    htmlFor="strength_1"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/relics/str1.webp"
                      alt="STR 1"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Strength 1 (0-60)
                  </Label>
                  <Input
                    id="strength_1"
                    type="number"
                    min="0"
                    max="60"
                    placeholder="0-60"
                    value={progress.strength_1 ?? ""}
                    onChange={(e) =>
                      handleNumberChange("strength_1", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("strength_1", "0")}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="strength_2"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/relics/str2.webp"
                      alt="STR 2"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Strength 2 (0-60)
                  </Label>
                  <Input
                    id="strength_2"
                    type="number"
                    min="0"
                    max="60"
                    placeholder="0-60"
                    value={progress.strength_2 ?? ""}
                    onChange={(e) =>
                      handleNumberChange("strength_2", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("strength_2", "0")}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="strength_3"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/relics/str3.webp"
                      alt="STR 3"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Strength 3 (0-60)
                  </Label>
                  <Input
                    id="strength_3"
                    type="number"
                    min="0"
                    max="60"
                    placeholder="0-60"
                    value={progress.strength_3 ?? ""}
                    onChange={(e) =>
                      handleNumberChange("strength_3", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("strength_3", "0")}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="strength_4"
                    className="text-slate-300 flex items-center gap-2"
                  >
                    <Image
                      src="/assetsoul/relics/str4.webp"
                      alt="STR 4"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    Strength 4 (0-60)
                  </Label>
                  <Input
                    id="strength_4"
                    type="number"
                    min="0"
                    max="60"
                    placeholder="0-60"
                    value={progress.strength_4 ?? ""}
                    onChange={(e) =>
                      handleNumberChange("strength_4", e.target.value)
                    }
                    onBlur={() => handleNumberBlur("strength_4", "0")}
                    className="border-slate-600 bg-slate-800/50 text-slate-100"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="artifacts" className="space-y-4 pt-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {ARTIFACTS.map((artifact) => (
                  <div
                    key={artifact}
                    className="flex flex-col items-center gap-3"
                  >
                    <Image
                      src={`/assetsoul/artifact/${artifact}.webp`}
                      alt={artifact}
                      width={48}
                      height={48}
                      className="rounded-lg"
                    />
                    <div className="flex items-center gap-2 w-full justify-center">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="cursor-pointer h-9 w-9 p-0 border-slate-600 hover:bg-slate-700"
                        onClick={() =>
                          updateArtifact(
                            artifact,
                            getArtifactCount(artifact) - 1
                          )
                        }
                      >
                        -
                      </Button>
                      <span className="text-sm font-bold text-slate-100 w-10 text-center">
                        {getArtifactCount(artifact)}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="cursor-pointer h-9 w-9 p-0 border-slate-600 hover:bg-slate-700"
                        onClick={() =>
                          updateArtifact(
                            artifact,
                            getArtifactCount(artifact) + 1
                          )
                        }
                      >
                        +
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>

          {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
          {success && (
            <p className="mt-4 text-sm text-green-400">
              Progress updated successfully!
            </p>
          )}

          <Button
            type="submit"
            className="mt-6 w-full bg-slate-700 hover:bg-slate-800"
            disabled={isSaving}
          >
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? "Saving..." : "Save Progress"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
