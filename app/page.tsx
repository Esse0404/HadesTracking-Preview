"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function HomePage() {
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [gvgRank, setGvgRank] = useState<number | null>(null);
  const [mimicRank, setMimicRank] = useState<number | null>(null);
  const [ranksLoaded, setRanksLoaded] = useState(false);
  const router = useRouter();

  useEffect(() => {
    checkAuth();
    loadRankSummary();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch("/api/auth/check");
      const data = await response.json();
      if (data.authenticated) {
        setIsAuthenticated(true);
      }
    } catch (error) {
      setIsAuthenticated(false);
    }
  };

  const loadRankSummary = async () => {
    try {
      const response = await fetch("/api/rankings/summary");
      if (!response.ok) return;
      const data = await response.json();
      setGvgRank(typeof data.gvgRank === "number" ? data.gvgRank : null);
      setMimicRank(typeof data.mimicRank === "number" ? data.mimicRank : null);
    } catch (error) {
      console.error("Error loading rank summary", error);
    } finally {
      setRanksLoaded(true);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (response.ok) {
        setIsAuthenticated(true);
      } else {
        setError(data.error || "Incorrect password");
      }
    } catch (err) {
      setError("Connection error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background Image */}
      <div className="fixed inset-0 z-0">
        <Image
          src="/assetsoul/hadesbg.webp"
          alt="Hades Background"
          fill
          className="object-cover"
          priority
        />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full flex flex-col items-center justify-start md:justify-start md:pt-72 lg:pt-102 pt-80 min-h-screen">
        {!isAuthenticated ? (
          <>
            {!showPassword ? (
              // Login Button - Lower on screen
              <div>
                <button
                  onClick={() => setShowPassword(true)}
                  className="relative cursor-pointer text-white px-8 py-12 text-xl font-bold transition-all hover:scale-105 overflow-hidden rounded-lg h-[200px] w-[120px]"
                  style={{
                    backgroundImage: "url(/assetsoul/journey.webp)",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                >
                  <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                    Enter Portal
                  </span>
                </button>
              </div>
            ) : (
              // Password Input - Same position as button
              <div className="max-w-md w-full">
                <form onSubmit={handleLogin} className="space-y-4">
                  <Input
                    type="password"
                    placeholder="Enter Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="border-red-900 bg-slate-900/80 text-slate-100 placeholder:text-slate-400 text-center backdrop-blur"
                    autoFocus
                  />
                  {error && (
                    <p className="text-sm text-red-400 text-center font-bold">
                      {error}
                    </p>
                  )}
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-red-950 hover:bg-red-900 border-2 border-red-800"
                  >
                    {isLoading ? "Authenticating..." : "Submit"}
                  </Button>
                </form>
              </div>
            )}
          </>
        ) : (
          // Authenticated - Show navigation buttons
          <div className="transition-all duration-500 ease-in-out animate-in fade-in w-full">
            <div className="flex items-center justify-center">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-4 max-w-7xl w-full px-4 auto-rows-max isolate">
                <Button
                  onClick={() => router.push("/rankings")}
                  className="cursor-pointer bg-orange-950 backdrop-blur hover:bg-orange-900 transition-all hover:scale-105 border-2 border-orange-800 h-auto p-4 md:p-5 lg:p-4 relative hover:z-10"
                >
                  <div className="w-full overflow-hidden flex flex-col items-center gap-3 text-center md:flex-row md:items-center md:text-left">
                    <Image
                      src="/assetsoul/icon/ranking.webp"
                      alt="Rankings"
                      width={32}
                      height={32}
                      className="rounded md:w-10 md:h-10 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <h2 className="text-base md:text-lg lg:text-base font-bold text-slate-100 whitespace-normal">
                        Rankings
                      </h2>
                      <p className="text-xs md:text-sm lg:text-xs text-slate-300 whitespace-normal">
                        Compare rankings across all game modes
                      </p>
                    </div>
                  </div>
                </Button>

                <Button
                  onClick={() => router.push("/mimic-events")}
                  className="cursor-pointer bg-orange-950 backdrop-blur hover:bg-orange-900 transition-all hover:scale-105 border-2 border-orange-800 h-auto p-4 md:p-5 lg:p-4 relative hover:z-10"
                >
                  <div className="w-full overflow-hidden flex flex-col items-center gap-3 text-center md:flex-row md:items-center md:text-left">
                    <Image
                      src="/assetsoul/red.webp"
                      alt="Mimic Events"
                      width={32}
                      height={32}
                      className="rounded md:w-10 md:h-10 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <h2 className="text-base md:text-lg lg:text-base font-bold text-slate-100 whitespace-normal">
                        Mimic Events
                      </h2>
                      <p className="text-xs md:text-sm lg:text-xs text-slate-300 whitespace-normal">
                        Track monthly mimic events
                      </p>
                    </div>
                  </div>
                </Button>

                <Button
                  onClick={() => router.push("/gvg")}
                  className="cursor-pointer bg-orange-950 backdrop-blur hover:bg-orange-900 transition-all hover:scale-105 border-2 border-orange-800 h-auto p-4 md:p-5 lg:p-4 relative hover:z-10"
                >
                  <div className="w-full overflow-hidden flex flex-col items-center gap-3 text-center md:flex-row md:items-center md:text-left">
                    <Image
                      src="/assetsoul/icon/gvg.webp"
                      alt="GVG"
                      width={32}
                      height={32}
                      className="rounded md:w-10 md:h-10 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <h2 className="text-base md:text-lg lg:text-base font-bold text-slate-100 whitespace-normal">
                        Guild War (GVG)
                      </h2>
                      <p className="text-xs md:text-sm lg:text-xs text-slate-300 whitespace-normal">
                        Track guild battles and victories
                      </p>
                    </div>
                  </div>
                </Button>

                <Button
                  onClick={() => router.push("/monthly-progress")}
                  className="cursor-pointer bg-orange-950 backdrop-blur hover:bg-orange-900 transition-all hover:scale-105 border-2 border-orange-800 h-auto p-4 md:p-5 lg:p-4 order-4 md:order-4 relative hover:z-10"
                >
                  <div className="w-full overflow-hidden flex flex-col items-center gap-3 text-center md:flex-row md:items-center md:text-left">
                    <Image
                      src="/assetsoul/journey.webp"
                      alt="Monthly Progress"
                      width={32}
                      height={32}
                      className="rounded md:w-10 md:h-10 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <h2 className="text-base md:text-lg lg:text-base font-bold text-slate-100 whitespace-normal">
                        Monthly Progress
                      </h2>
                      <p className="text-xs md:text-sm lg:text-xs text-slate-300 whitespace-normal">
                        View monthly progress tracking
                      </p>
                    </div>
                  </div>
                </Button>

                <Button
                  onClick={() => router.push("/dashboard")}
                  className="cursor-pointer bg-orange-950 backdrop-blur hover:bg-orange-900 transition-all hover:scale-105 border-2 border-orange-800 h-auto p-4 md:p-5 lg:p-4 col-span-2 md:col-span-1 order-last md:order-first relative hover:z-10"
                >
                  <div className="w-full overflow-hidden flex items-center gap-3 text-left">
                    <Image
                      src="/assetsoul/icon/noah.webp"
                      alt="Noah"
                      width={32}
                      height={32}
                      className="rounded md:w-10 md:h-10 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <h2 className="text-base md:text-lg lg:text-base font-bold text-slate-100 whitespace-normal">
                        Guild Members
                      </h2>
                      <p className="text-xs md:text-sm lg:text-xs text-slate-300 whitespace-normal">
                        View and manage guild member progress
                      </p>
                    </div>
                  </div>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Logout Button - Bottom left */}
      {isAuthenticated && (
        <Button
          onClick={async () => {
            await fetch("/api/auth/logout", { method: "POST" });
            setIsAuthenticated(false);
            setShowPassword(false);
            setPassword("");
          }}
          variant="outline"
          size="sm"
          className="fixed bottom-6 left-6 z-20 bg-slate-900/60 backdrop-blur border-slate-700 text-slate-300 hover:bg-slate-800"
        >
          Logout
        </Button>
      )}

      {/* Top Rankings - Only show when not authenticated */}
      {!isAuthenticated && (
        <div className="fixed bottom-12 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col sm:flex-row gap-2 sm:gap-4 items-center w-full px-4 sm:w-auto">
          <div className="flex items-center justify-center gap-1.5 sm:gap-2 text-slate-100 bg-orange-950 hover:bg-orange-900 border-2 border-orange-800 transition-all hover:scale-105 backdrop-blur px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg shadow-lg w-[160px] sm:w-auto h-12">
            <Image
              src="/assetsoul/icon/gvg.webp"
              alt="GVG"
              width={20}
              height={20}
              className="rounded sm:w-6 sm:h-6"
            />
            <span className="text-sm sm:text-lg font-bold">
              Top {ranksLoaded ? gvgRank ?? 50 : "—"} GVG
            </span>
          </div>
          <div className="flex items-center justify-center gap-1.5 sm:gap-2 text-slate-100 bg-orange-950 hover:bg-orange-900 border-2 border-orange-800 transition-all hover:scale-105 backdrop-blur px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg shadow-lg w-[160px] sm:w-auto h-12">
            <Image
              src="/assetsoul/red.webp"
              alt="Red Mimic"
              width={20}
              height={20}
              className="rounded sm:w-6 sm:h-6"
            />
            <span className="text-sm sm:text-lg font-bold">
              Top {ranksLoaded ? mimicRank ?? 40 : "—"} Mimic
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
