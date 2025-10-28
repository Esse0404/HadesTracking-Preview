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
import { DashboardHeader } from "@/components/dashboard-header";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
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

export default function AddMemberPage() {
  const [name, setName] = useState("");
  const [power, setPower] = useState("0");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [journeyChapter, setJourneyChapter] = useState("1");
  const [journeyStage, setJourneyStage] = useState("1");
  const [tosLevel, setTosLevel] = useState("1");
  const [tonLevel, setTonLevel] = useState("1");
  const [tombElf, setTombElf] = useState("1");
  const [tombHuman, setTombHuman] = useState("1");
  const [tombHorde, setTombHorde] = useState("1");
  const [tombLd, setTombLd] = useState("1");
  const [tombUndead, setTombUndead] = useState("1");
  const [mimicWhite, setMimicWhite] = useState("0");
  const [mimicRed, setMimicRed] = useState("0");
  const [mimicGreen, setMimicGreen] = useState("0");
  const [mimicBlack, setMimicBlack] = useState("0");
  const [mimicBlue, setMimicBlue] = useState("0");
  const [mimicPurple, setMimicPurple] = useState("0");
  const [bookProgress, setBookProgress] = useState("0");
  const [book2Progress, setBook2Progress] = useState("0");
  const [book3Progress, setBook3Progress] = useState("0");
  const [strength1, setStrength1] = useState("0");
  const [strength2, setStrength2] = useState("0");
  const [strength3, setStrength3] = useState("0");
  const [strength4, setStrength4] = useState("0");
  const [agility1, setAgility1] = useState("0");
  const [agility2, setAgility2] = useState("0");
  const [agility3, setAgility3] = useState("0");
  const [agility4, setAgility4] = useState("0");
  const [intelligence1, setIntelligence1] = useState("0");
  const [intelligence2, setIntelligence2] = useState("0");
  const [intelligence3, setIntelligence3] = useState("0");
  const [intelligence4, setIntelligence4] = useState("0");
  const [artifacts, setArtifacts] = useState<Record<string, number>>({});
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    let avatarUrl = null;

    // Upload avatar if provided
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
        setIsLoading(false);
        return;
      }
    }

    try {
      const memberResponse = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          power: parseInt(power),
          avatar_url: avatarUrl,
          journey_chapter: parseInt(journeyChapter),
          journey_stage: parseInt(journeyStage),
          tos_level: parseInt(tosLevel),
          ton_level: parseInt(tonLevel),
          tomb_elf: parseInt(tombElf),
          tomb_human: parseInt(tombHuman),
          tomb_horde: parseInt(tombHorde),
          tomb_ld: parseInt(tombLd),
          tomb_undead: parseInt(tombUndead),
          mimic_white: parseInt(mimicWhite),
          mimic_red: parseInt(mimicRed),
          mimic_green: parseInt(mimicGreen),
          mimic_black: parseInt(mimicBlack),
          mimic_blue: parseInt(mimicBlue),
          mimic_purple: parseInt(mimicPurple),
          book_progress: parseInt(bookProgress),
          book2_progress: parseInt(book2Progress),
          book3_progress: parseInt(book3Progress),
          strength_1: parseInt(strength1),
          strength_2: parseInt(strength2),
          strength_3: parseInt(strength3),
          strength_4: parseInt(strength4),
          agility_1: parseInt(agility1),
          agility_2: parseInt(agility2),
          agility_3: parseInt(agility3),
          agility_4: parseInt(agility4),
          intelligence_1: parseInt(intelligence1),
          intelligence_2: parseInt(intelligence2),
          intelligence_3: parseInt(intelligence3),
          intelligence_4: parseInt(intelligence4),
          artifacts,
        }),
      });

      const memberData = await memberResponse.json();

      if (memberResponse.ok) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setError(memberData.error || "Error adding member");
      }
    } catch (err) {
      setError("Connection error");
    } finally {
      setIsLoading(false);
    }
  };

  const updateArtifact = (artifactName: string, value: number) => {
    setArtifacts((prev) => ({
      ...prev,
      [artifactName]: Math.max(0, Math.min(99, value)),
    }));
  };

  const getArtifactCount = (artifactName: string) => {
    return artifacts[artifactName] || 0;
  };

  return (
    <div className="min-h-screen">
      <DashboardHeader />

      <main className="ml-0 md:ml-64 pt-20 md:pt-8 px-4 py-8 transition-all">
        <div className="max-w-[1400px] mx-auto">
          <Link href="/dashboard">
            <Button
              variant="ghost"
              className="cursor-pointer mb-6 text-slate-300 hover:bg-slate-500/10 hover:text-slate-100"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>

          <div className="mx-auto max-w-4xl">
            <Card className="border-slate-700/50 bg-slate-900/50 backdrop-blur">
              <CardHeader>
                <CardTitle className="text-2xl text-slate-100">
                  Add New Member
                </CardTitle>
                <CardDescription className="text-slate-300">
                  Enter member details and initial progress
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Member Name and Avatar */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-slate-200">
                        Member Name
                      </Label>
                      <Input
                        id="name"
                        type="text"
                        placeholder="Ex: Saintoris"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="border-slate-700 bg-slate-800/50 text-slate-100 placeholder:text-slate-500"
                        required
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
                          onClick={() =>
                            document.getElementById("avatar")?.click()
                          }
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

                  {/* GVG Power */}
                  <div className="space-y-2">
                    <Label htmlFor="power" className="text-slate-200">
                      GVG Power
                    </Label>
                    <Input
                      id="power"
                      type="number"
                      placeholder="0"
                      value={power}
                      onChange={(e) => setPower(e.target.value)}
                      className="border-slate-700 bg-slate-800/50 text-slate-100 placeholder:text-slate-500"
                      min="0"
                    />
                  </div>

                  {/* Journey */}
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-slate-100">
                      Journey
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label
                          htmlFor="journeyChapter"
                          className="text-slate-300"
                        >
                          Chapter
                        </Label>
                        <Input
                          id="journeyChapter"
                          type="number"
                          value={journeyChapter}
                          onChange={(e) => setJourneyChapter(e.target.value)}
                          className="border-slate-700 bg-slate-800/50 text-slate-100"
                          min="1"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label
                          htmlFor="journeyStage"
                          className="text-slate-300"
                        >
                          Stage
                        </Label>
                        <Input
                          id="journeyStage"
                          type="number"
                          value={journeyStage}
                          onChange={(e) => setJourneyStage(e.target.value)}
                          className="border-slate-700 bg-slate-800/50 text-slate-100"
                          min="1"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Towers */}
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-slate-100">
                      Towers
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="tosLevel" className="text-slate-300">
                          Tower of Souls
                        </Label>
                        <Input
                          id="tosLevel"
                          type="number"
                          value={tosLevel}
                          onChange={(e) => setTosLevel(e.target.value)}
                          className="border-slate-700 bg-slate-800/50 text-slate-100"
                          min="1"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="tonLevel" className="text-slate-300">
                          Tower of Night
                        </Label>
                        <Input
                          id="tonLevel"
                          type="number"
                          value={tonLevel}
                          onChange={(e) => setTonLevel(e.target.value)}
                          className="border-slate-700 bg-slate-800/50 text-slate-100"
                          min="1"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Tombs */}
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-slate-100">
                      Tombs
                    </h3>
                    <div className="grid grid-cols-5 gap-3">
                      {["elf", "human", "horde", "ld", "undead"].map((race) => {
                        const setters = {
                          elf: setTombElf,
                          human: setTombHuman,
                          horde: setTombHorde,
                          ld: setTombLd,
                          undead: setTombUndead,
                        };
                        const values = {
                          elf: tombElf,
                          human: tombHuman,
                          horde: tombHorde,
                          ld: tombLd,
                          undead: tombUndead,
                        };
                        const images = {
                          elf: "/assetsoul/elf.webp",
                          human: "/assetsoul/human.webp",
                          horde: "/assetsoul/horde.webp",
                          ld: "/assetsoul/ld.webp",
                          undead: "/assetsoul/undead.webp",
                        };
                        return (
                          <div key={race} className="space-y-2">
                            <Label
                              htmlFor={`tomb${race}`}
                              className="text-slate-300 capitalize text-sm flex items-center gap-2"
                            >
                              <Image
                                src={images[race as keyof typeof images]}
                                alt={race}
                                width={race === "ld" ? 16 : 20}
                                height={race === "ld" ? 16 : 20}
                                className="rounded"
                              />
                              {race === "ld" ? "L/D" : race}
                            </Label>
                            <Input
                              id={`tomb${race}`}
                              type="number"
                              value={values[race as keyof typeof values]}
                              onChange={(e) =>
                                setters[race as keyof typeof setters](
                                  e.target.value
                                )
                              }
                              className="border-slate-700 bg-slate-800/50 text-slate-100"
                              min="1"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Books */}
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-slate-100">
                      Books (0-100%)
                    </h3>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        {
                          name: "Book of Heroes",
                          value: bookProgress,
                          setter: setBookProgress,
                          image: "/assetsoul/book/book.webp",
                        },
                        {
                          name: "Book of Light",
                          value: book2Progress,
                          setter: setBook2Progress,
                          image: "/assetsoul/book/book2.webp",
                        },
                        {
                          name: "Book of Darkness",
                          value: book3Progress,
                          setter: setBook3Progress,
                          image: "/assetsoul/book/book3.webp",
                        },
                      ].map((book) => (
                        <div key={book.name} className="space-y-2">
                          <Label
                            htmlFor={book.name.toLowerCase().replace(/ /g, "")}
                            className="text-slate-300 flex items-center gap-2 text-sm"
                          >
                            <Image
                              src={book.image}
                              alt={book.name}
                              width={16}
                              height={16}
                              className="rounded"
                            />
                            <span className="text-xs">{book.name}</span>
                          </Label>
                          <Input
                            id={book.name.toLowerCase().replace(/ /g, "")}
                            type="number"
                            value={book.value}
                            onChange={(e) => book.setter(e.target.value)}
                            className="border-slate-700 bg-slate-800/50 text-slate-100"
                            min="0"
                            max="100"
                            step="0.01"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Mimics */}
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-slate-100">
                      Mimics
                    </h3>
                    <div className="grid grid-cols-3 gap-3">
                      {["white", "red", "green", "black", "blue", "purple"].map(
                        (color) => {
                          const setters = {
                            white: setMimicWhite,
                            red: setMimicRed,
                            green: setMimicGreen,
                            black: setMimicBlack,
                            blue: setMimicBlue,
                            purple: setMimicPurple,
                          };
                          const values = {
                            white: mimicWhite,
                            red: mimicRed,
                            green: mimicGreen,
                            black: mimicBlack,
                            blue: mimicBlue,
                            purple: mimicPurple,
                          };
                          const images = {
                            white: "/assetsoul/white.webp",
                            red: "/assetsoul/red.webp",
                            green: "/assetsoul/green.webp",
                            black: "/assetsoul/black.webp",
                            blue: "/assetsoul/blue.webp",
                            purple: "/assetsoul/purple.webp",
                          };
                          return (
                            <div key={color} className="space-y-2">
                              <Label
                                htmlFor={`mimic${color}`}
                                className="text-slate-300 capitalize text-sm flex items-center gap-2"
                              >
                                <Image
                                  src={images[color as keyof typeof images]}
                                  alt={color}
                                  width={20}
                                  height={20}
                                  className="rounded"
                                />
                                {color}
                              </Label>
                              <Input
                                id={`mimic${color}`}
                                type="number"
                                value={values[color as keyof typeof values]}
                                onChange={(e) =>
                                  setters[color as keyof typeof setters](
                                    e.target.value
                                  )
                                }
                                className="border-slate-700 bg-slate-800/50 text-slate-100"
                                min="0"
                              />
                            </div>
                          );
                        }
                      )}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-slate-100">
                      Relics (0-60)
                    </h3>

                    {/* Header Row */}
                    <div className="grid grid-cols-3 gap-4">
                      <h4 className="text-sm font-semibold text-slate-300 flex items-center gap-1">
                        <Image
                          src="/assetsoul/type/agility.webp"
                          alt="Agility"
                          width={16}
                          height={16}
                          className="rounded"
                        />
                        Agility
                      </h4>
                      <h4 className="text-sm font-semibold text-slate-300 flex items-center gap-1">
                        <Image
                          src="/assetsoul/type/intelligence.webp"
                          alt="Intelligence"
                          width={16}
                          height={16}
                          className="rounded"
                        />
                        Intelligence
                      </h4>
                      <h4 className="text-sm font-semibold text-slate-300 flex items-center gap-1">
                        <Image
                          src="/assetsoul/type/strenght.webp"
                          alt="Strength"
                          width={16}
                          height={16}
                          className="rounded"
                        />
                        Strength
                      </h4>
                    </div>

                    {/* Row 1: All 1s and 2s */}
                    <div className="grid grid-cols-6 gap-2">
                      {/* Agility 1 */}
                      <div className="flex items-center gap-1">
                        <Image
                          src="/assetsoul/relics/agi1.webp"
                          alt="AGI 1"
                          width={20}
                          height={20}
                          className="rounded"
                        />
                        <Input
                          type="number"
                          min="0"
                          max="60"
                          placeholder="0-60"
                          value={agility1}
                          onChange={(e) => setAgility1(e.target.value)}
                          className="border-slate-700 bg-slate-800/50 text-slate-100 w-16 text-sm"
                        />
                      </div>
                      {/* Agility 2 */}
                      <div className="flex items-center gap-1">
                        <Image
                          src="/assetsoul/relics/agi2.webp"
                          alt="AGI 2"
                          width={20}
                          height={20}
                          className="rounded"
                        />
                        <Input
                          type="number"
                          min="0"
                          max="60"
                          placeholder="0-60"
                          value={agility2}
                          onChange={(e) => setAgility2(e.target.value)}
                          className="border-slate-700 bg-slate-800/50 text-slate-100 w-16 text-sm"
                        />
                      </div>
                      {/* Intelligence 1 */}
                      <div className="flex items-center gap-1">
                        <Image
                          src="/assetsoul/relics/int1.webp"
                          alt="INT 1"
                          width={20}
                          height={20}
                          className="rounded"
                        />
                        <Input
                          type="number"
                          min="0"
                          max="60"
                          placeholder="0-60"
                          value={intelligence1}
                          onChange={(e) => setIntelligence1(e.target.value)}
                          className="border-slate-700 bg-slate-800/50 text-slate-100 w-16 text-sm"
                        />
                      </div>
                      {/* Intelligence 2 */}
                      <div className="flex items-center gap-1">
                        <Image
                          src="/assetsoul/relics/int2.webp"
                          alt="INT 2"
                          width={20}
                          height={20}
                          className="rounded"
                        />
                        <Input
                          type="number"
                          min="0"
                          max="60"
                          placeholder="0-60"
                          value={intelligence2}
                          onChange={(e) => setIntelligence2(e.target.value)}
                          className="border-slate-700 bg-slate-800/50 text-slate-100 w-16 text-sm"
                        />
                      </div>
                      {/* Strength 1 */}
                      <div className="flex items-center gap-1">
                        <Image
                          src="/assetsoul/relics/str1.webp"
                          alt="STR 1"
                          width={20}
                          height={20}
                          className="rounded"
                        />
                        <Input
                          type="number"
                          min="0"
                          max="60"
                          placeholder="0-60"
                          value={strength1}
                          onChange={(e) => setStrength1(e.target.value)}
                          className="border-slate-700 bg-slate-800/50 text-slate-100 w-16 text-sm"
                        />
                      </div>
                      {/* Strength 2 */}
                      <div className="flex items-center gap-1">
                        <Image
                          src="/assetsoul/relics/str2.webp"
                          alt="STR 2"
                          width={20}
                          height={20}
                          className="rounded"
                        />
                        <Input
                          type="number"
                          min="0"
                          max="60"
                          placeholder="0-60"
                          value={strength2}
                          onChange={(e) => setStrength2(e.target.value)}
                          className="border-slate-700 bg-slate-800/50 text-slate-100 w-16 text-sm"
                        />
                      </div>
                    </div>

                    {/* Row 2: All 3s and 4s */}
                    <div className="grid grid-cols-6 gap-2">
                      {/* Agility 3 */}
                      <div className="flex items-center gap-1">
                        <Image
                          src="/assetsoul/relics/agi3.webp"
                          alt="AGI 3"
                          width={20}
                          height={20}
                          className="rounded"
                        />
                        <Input
                          type="number"
                          min="0"
                          max="60"
                          placeholder="0-60"
                          value={agility3}
                          onChange={(e) => setAgility3(e.target.value)}
                          className="border-slate-700 bg-slate-800/50 text-slate-100 w-16 text-sm"
                        />
                      </div>
                      {/* Agility 4 */}
                      <div className="flex items-center gap-1">
                        <Image
                          src="/assetsoul/relics/agi4.webp"
                          alt="AGI 4"
                          width={20}
                          height={20}
                          className="rounded"
                        />
                        <Input
                          type="number"
                          min="0"
                          max="60"
                          placeholder="0-60"
                          value={agility4}
                          onChange={(e) => setAgility4(e.target.value)}
                          className="border-slate-700 bg-slate-800/50 text-slate-100 w-16 text-sm"
                        />
                      </div>
                      {/* Intelligence 3 */}
                      <div className="flex items-center gap-1">
                        <Image
                          src="/assetsoul/relics/int3.webp"
                          alt="INT 3"
                          width={20}
                          height={20}
                          className="rounded"
                        />
                        <Input
                          type="number"
                          min="0"
                          max="60"
                          placeholder="0-60"
                          value={intelligence3}
                          onChange={(e) => setIntelligence3(e.target.value)}
                          className="border-slate-700 bg-slate-800/50 text-slate-100 w-16 text-sm"
                        />
                      </div>
                      {/* Intelligence 4 */}
                      <div className="flex items-center gap-1">
                        <Image
                          src="/assetsoul/relics/int4.webp"
                          alt="INT 4"
                          width={20}
                          height={20}
                          className="rounded"
                        />
                        <Input
                          type="number"
                          min="0"
                          max="60"
                          placeholder="0-60"
                          value={intelligence4}
                          onChange={(e) => setIntelligence4(e.target.value)}
                          className="border-slate-700 bg-slate-800/50 text-slate-100 w-16 text-sm"
                        />
                      </div>
                      {/* Strength 3 */}
                      <div className="flex items-center gap-1">
                        <Image
                          src="/assetsoul/relics/str3.webp"
                          alt="STR 3"
                          width={20}
                          height={20}
                          className="rounded"
                        />
                        <Input
                          type="number"
                          min="0"
                          max="60"
                          placeholder="0-60"
                          value={strength3}
                          onChange={(e) => setStrength3(e.target.value)}
                          className="border-slate-700 bg-slate-800/50 text-slate-100 w-16 text-sm"
                        />
                      </div>
                      {/* Strength 4 */}
                      <div className="flex items-center gap-1">
                        <Image
                          src="/assetsoul/relics/str4.webp"
                          alt="STR 4"
                          width={20}
                          height={20}
                          className="rounded"
                        />
                        <Input
                          type="number"
                          min="0"
                          max="60"
                          placeholder="0-60"
                          value={strength4}
                          onChange={(e) => setStrength4(e.target.value)}
                          className="border-slate-700 bg-slate-800/50 text-slate-100 w-16 text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Artifacts */}
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-slate-100">
                      Artifacts
                    </h3>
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
                  </div>

                  {error && <p className="text-sm text-red-400">{error}</p>}
                  <Button
                    type="submit"
                    className="w-full cursor-pointer bg-slate-600 hover:bg-slate-700"
                    disabled={isLoading}
                  >
                    {isLoading ? "Adding..." : "Add Member"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
