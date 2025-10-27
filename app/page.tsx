import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Swords, Trophy } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-red-900 to-slate-900 flex items-center justify-center">
      <div className="max-w-4xl w-full px-8">
        {/* Logo */}
        <div className="flex justify-center mb-4">
          <Image
            src="/hades.webp"
            alt="Hades Portal"
            width={180}
            height={180}
            className="rounded-lg"
            priority
          />
        </div>

        {/* Title */}
        <h1 className="text-6xl font-bold text-center text-slate-100 mb-4">
          Hades Portal
        </h1>
        <p className="text-xl text-center text-slate-300 mb-12">
          Track your guild's progress
        </p>

        {/* Navigation Buttons */}
        <div className="grid md:grid-cols-2 gap-6">
          <Link href="/dashboard" className="cursor-pointer">
            <Card className="border-slate-700 bg-slate-900/50 backdrop-blur hover:bg-slate-800/50 transition-all hover:scale-105 h-full">
              <div className="p-8 text-center">
                <Swords className="w-16 h-16 mx-auto mb-4 text-red-500" />
                <h2 className="text-2xl font-bold text-slate-100 mb-2">
                  Guild Members
                </h2>
                <p className="text-slate-400">
                  View and manage guild member progress
                </p>
              </div>
            </Card>
          </Link>

          <Link href="/rankings" className="cursor-pointer">
            <Card className="border-slate-700 bg-slate-900/50 backdrop-blur hover:bg-slate-800/50 transition-all hover:scale-105 h-full">
              <div className="p-8 text-center">
                <Trophy className="w-16 h-16 mx-auto mb-4 text-red-500" />
                <h2 className="text-2xl font-bold text-slate-100 mb-2">
                  Rankings
                </h2>
                <p className="text-slate-400">
                  Compare rankings across all game modes
                </p>
              </div>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}
