"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Swords, Trophy, Lock } from "lucide-react";

export default function HomePage() {
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    checkAuth();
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
    <div className="min-h-screen flex items-center justify-center px-4 bg-[#0a0000]">
      <div className="max-w-4xl w-full">
        {/* Logo */}
        <div className="flex justify-center mb-4">
          <Image
            src="/hades.webp"
            alt="Hades Logo"
            width={180}
            height={180}
            className="rounded-lg"
            priority
          />
        </div>

        {/* Title */}
        <h1 className="text-6xl font-bold text-center text-slate-100 mb-8">
          HADES
        </h1>

        {/* Top Rankings - Always Visible */}
        <div className="flex justify-center gap-6 mb-8">
          <div className="flex items-center gap-2 text-slate-300">
            <Swords className="w-6 h-6 text-red-500" />
            <span className="text-lg font-bold">Top 50 GVG</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <Image
              src="/assetsoul/red.webp"
              alt="Red Mimic"
              width={24}
              height={24}
              className="rounded"
            />
            <span className="text-lg font-bold">Top 40 Mimic</span>
          </div>
        </div>

        {/* Password Section */}
        {!isAuthenticated ? (
          <>
            {!showPassword ? (
              <div className="flex justify-center">
                <Button
                  onClick={() => setShowPassword(true)}
                  className="cursor-pointer bg-red-600 hover:bg-red-700 text-white px-8 py-6 text-lg"
                  size="lg"
                >
                  Enter
                </Button>
              </div>
            ) : (
              <div className="max-w-md mx-auto">
                <form onSubmit={handleLogin} className="space-y-4">
                  <Input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="border-slate-600 bg-slate-800/50 text-slate-100 placeholder:text-slate-500 text-center"
                    autoFocus
                  />
                  {error && (
                    <p className="text-sm text-red-400 text-center">{error}</p>
                  )}
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-red-600 hover:bg-red-700"
                  >
                    {isLoading ? "Authenticating..." : "Submit"}
                  </Button>
                </form>
              </div>
            )}
          </>
        ) : (
          <div className="transition-all duration-500 ease-in-out animate-in fade-in">
            <div className="grid md:grid-cols-2 gap-4">
              <Button
                onClick={() => router.push("/dashboard")}
                className="cursor-pointer bg-slate-900/50 backdrop-blur hover:bg-slate-800/50 transition-all hover:scale-105 border border-slate-700 h-auto p-6"
              >
                <div className="w-full text-center">
                  <Swords className="w-8 h-8 mx-auto mb-2 text-red-500" />
                  <h2 className="text-lg font-bold text-slate-100 mb-1">
                    Guild Members
                  </h2>
                  <p className="text-sm text-slate-400">
                    View and manage guild member progress
                  </p>
                </div>
              </Button>

              <Button
                onClick={() => router.push("/rankings")}
                className="cursor-pointer bg-slate-900/50 backdrop-blur hover:bg-slate-800/50 transition-all hover:scale-105 border border-slate-700 h-auto p-6"
              >
                <div className="w-full text-center">
                  <Trophy className="w-8 h-8 mx-auto mb-2 text-red-500" />
                  <h2 className="text-lg font-bold text-slate-100 mb-1">
                    Rankings
                  </h2>
                  <p className="text-sm text-slate-400">
                    Compare rankings across all game modes
                  </p>
                </div>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
