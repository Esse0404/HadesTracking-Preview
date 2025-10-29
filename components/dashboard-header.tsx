"use client";

import { ChevronDown, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function DashboardHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [isRankingsOpen, setIsRankingsOpen] = useState(false);
  const [isMainOpen, setIsMainOpen] = useState(false);
  const [isMimicsOpen, setIsMimicsOpen] = useState(false);
  const [isTombsOpen, setIsTombsOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileRankingsOpen, setIsMobileRankingsOpen] = useState(false);
  const [isMobileMainOpen, setIsMobileMainOpen] = useState(false);
  const [isMobileMimicsOpen, setIsMobileMimicsOpen] = useState(false);
  const [isMobileTombsOpen, setIsMobileTombsOpen] = useState(false);

  const mimicColors = ["white", "red", "green", "black", "blue", "purple"];
  const races = ["elf", "human", "horde", "ld", "undead"];

  return (
    <>
      <header className="fixed left-0 top-0 h-full w-64 border-r border-red-500/20 bg-slate-900/50 backdrop-blur flex flex-col z-50 hidden md:flex">
        {/* Logo */}
        <Link
          href="/"
          className="flex flex-col items-center gap-2 p-6 border-b border-red-500/20"
        >
          <Image
            src="/hades.webp"
            alt="Hades Logo"
            width={80}
            height={80}
            className="rounded"
          />
          <span className="text-xl font-bold text-red-100">Hades Portal</span>
        </Link>

        {/* Navigation */}
        <nav className="flex-1 py-6 px-4 space-y-2">
          {/* Guild Members */}
          <Link
            href="/dashboard"
            className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-colors hover:bg-slate-800 cursor-pointer ${
              pathname === "/dashboard"
                ? "bg-slate-800 text-red-100"
                : "text-slate-400"
            }`}
          >
            <Image
              src="/assetsoul/icon/noah.webp"
              alt="Guild Members"
              width={20}
              height={20}
              className="rounded"
            />
            <span className="font-medium">Guild Members</span>
          </Link>

          {/* Mimic Events */}
          <Link
            href="/mimic-events"
            className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-colors hover:bg-slate-800 cursor-pointer ${
              pathname?.startsWith("/mimic-events")
                ? "bg-slate-800 text-red-100"
                : "text-slate-400"
            }`}
          >
            <Image
              src="/assetsoul/red.webp"
              alt="Mimic Events"
              width={20}
              height={20}
              className="rounded"
            />
            <span className="font-medium">Mimic Events</span>
          </Link>

          {/* GVG (Guild War) */}
          <Link
            href="/gvg"
            className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-colors hover:bg-slate-800 cursor-pointer ${
              pathname?.startsWith("/gvg")
                ? "bg-slate-800 text-red-100"
                : "text-slate-400"
            }`}
          >
            <Image
              src="/assetsoul/gvg/portal.webp"
              alt="GVG"
              width={20}
              height={20}
              className="rounded"
            />
            <span className="font-medium">GVG</span>
          </Link>

          {/* Monthly Progress */}
          <Link
            href="/monthly-progress"
            className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-colors hover:bg-slate-800 cursor-pointer ${
              pathname?.startsWith("/monthly-progress")
                ? "bg-slate-800 text-red-100"
                : "text-slate-400"
            }`}
          >
            <Image
              src="/assetsoul/icon/progression.webp"
              alt="Monthly Progress"
              width={20}
              height={20}
              className="rounded"
            />
            <span className="font-medium">Monthly Progress</span>
          </Link>

          {/* Rankings with Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsRankingsOpen(!isRankingsOpen)}
              className={`cursor-pointer w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors hover:bg-slate-800 ${
                pathname?.startsWith("/rankings")
                  ? "bg-slate-800 text-red-100"
                  : "text-slate-400"
              }`}
            >
              <div className="flex items-center gap-2">
                <Image
                  src="/assetsoul/icon/ranking.webp"
                  alt="Rankings"
                  width={20}
                  height={20}
                  className="rounded cursor-pointer"
                />
                <span className="font-medium cursor-pointer">Rankings</span>
              </div>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${
                  isRankingsOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown Menu */}
            {isRankingsOpen && (
              <div className="mt-2 ml-4 space-y-1">
                {/* Rankings Page Link */}
                <Link
                  href="/rankings"
                  className="block px-4 py-2 text-sm text-slate-400 hover:text-slate-200 transition-colors rounded hover:bg-slate-800 cursor-pointer"
                  onClick={() => setIsRankingsOpen(false)}
                >
                  Rankings Page
                </Link>
                {/* Main - Expandable */}
                <div>
                  <button
                    onClick={() => setIsMainOpen(!isMainOpen)}
                    className="w-full flex items-center justify-between px-4 py-2 text-sm text-slate-400 hover:text-slate-200 transition-colors rounded hover:bg-slate-800 cursor-pointer"
                  >
                    <span>Main</span>
                    <ChevronDown
                      className={`h-3 w-3 transition-transform ${
                        isMainOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isMainOpen && (
                    <div className="ml-4 space-y-1">
                      <Link
                        href="/rankings/journey"
                        className="block px-4 py-2 rounded hover:bg-slate-800 text-sm text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                        onClick={() => {
                          setIsRankingsOpen(false);
                          setIsMainOpen(false);
                        }}
                      >
                        Journey
                      </Link>
                      <Link
                        href="/rankings/tos"
                        className="block px-4 py-2 rounded hover:bg-slate-800 text-sm text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                        onClick={() => {
                          setIsRankingsOpen(false);
                          setIsMainOpen(false);
                        }}
                      >
                        Tower of Souls
                      </Link>
                      <Link
                        href="/rankings/ton"
                        className="block px-4 py-2 rounded hover:bg-slate-800 text-sm text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                        onClick={() => {
                          setIsRankingsOpen(false);
                          setIsMainOpen(false);
                        }}
                      >
                        Tower of Night
                      </Link>
                    </div>
                  )}
                </div>

                {/* Mimics - Expandable */}
                <div>
                  <button
                    onClick={() => setIsMimicsOpen(!isMimicsOpen)}
                    className="w-full flex items-center justify-between px-4 py-2 text-sm text-slate-400 hover:text-slate-200 transition-colors rounded hover:bg-slate-800 cursor-pointer"
                  >
                    <span>Mimics</span>
                    <ChevronDown
                      className={`h-3 w-3 transition-transform ${
                        isMimicsOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isMimicsOpen && (
                    <div className="ml-4 space-y-1">
                      {mimicColors.map((color) => (
                        <Link
                          key={color}
                          href={`/rankings/mimic/${color}`}
                          className="block px-4 py-2 rounded hover:bg-slate-800 text-sm text-slate-400 hover:text-slate-200 transition-colors capitalize cursor-pointer"
                          onClick={() => {
                            setIsRankingsOpen(false);
                            setIsMimicsOpen(false);
                          }}
                        >
                          {color}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Tombs - Expandable */}
                <div>
                  <button
                    onClick={() => setIsTombsOpen(!isTombsOpen)}
                    className="w-full flex items-center justify-between px-4 py-2 text-sm text-slate-400 hover:text-slate-200 transition-colors rounded hover:bg-slate-800 cursor-pointer"
                  >
                    <span>Tombs</span>
                    <ChevronDown
                      className={`h-3 w-3 transition-transform ${
                        isTombsOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isTombsOpen && (
                    <div className="ml-4 space-y-1">
                      {races.map((race) => (
                        <Link
                          key={race}
                          href={`/rankings/tomb/${race}`}
                          className="block px-4 py-2 rounded hover:bg-slate-800 text-sm text-slate-400 hover:text-slate-200 transition-colors capitalize cursor-pointer"
                          onClick={() => {
                            setIsRankingsOpen(false);
                            setIsTombsOpen(false);
                          }}
                        >
                          {race === "ld" ? "L/D" : race}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Logout Button */}
          <div className="p-4 border-t border-red-500/20">
            <button
              onClick={async () => {
                await fetch("/api/auth/logout", { method: "POST" });
                router.push("/");
                router.refresh();
              }}
              className="w-full flex items-center gap-2 px-4 py-3 rounded-lg transition-colors text-slate-400 hover:bg-slate-600/20 hover:text-slate-100 cursor-pointer"
            >
              <LogOut className="h-5 w-5" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur border-b border-red-500/20">
        <div className="flex items-center justify-between p-4">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/hades.webp"
              alt="Hades Logo"
              width={40}
              height={40}
              className="rounded"
            />
            <span className="text-lg font-bold text-red-100">Hades Portal</span>
          </Link>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-slate-300 hover:text-slate-100 p-2"
          >
            {isMobileMenuOpen ? (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>

        {isMobileMenuOpen && (
          <div className="bg-slate-900/95 border-t border-red-500/20 max-h-[calc(100vh-73px)] overflow-y-auto">
            <nav className="p-4 space-y-2">
              <Link
                href="/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-colors ${
                  pathname === "/dashboard"
                    ? "bg-slate-800 text-red-100"
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                }`}
              >
                <Image
                  src="/assetsoul/icon/noah.webp"
                  alt="Guild Members"
                  width={20}
                  height={20}
                  className="rounded"
                />
                <span>Guild Members</span>
              </Link>

              <Link
                href="/mimic-events"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-colors ${
                  pathname?.startsWith("/mimic-events")
                    ? "bg-slate-800 text-red-100"
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                }`}
              >
                <Image
                  src="/assetsoul/red.webp"
                  alt="Mimic Events"
                  width={20}
                  height={20}
                  className="rounded"
                />
                <span>Mimic Events</span>
              </Link>

              <Link
                href="/gvg"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-colors ${
                  pathname?.startsWith("/gvg")
                    ? "bg-slate-800 text-red-100"
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                }`}
              >
                <Image
                  src="/assetsoul/gvg/portal.webp"
                  alt="GVG"
                  width={20}
                  height={20}
                  className="rounded"
                />
                <span>GVG</span>
              </Link>

              <Link
                href="/monthly-progress"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-colors ${
                  pathname?.startsWith("/monthly-progress")
                    ? "bg-slate-800 text-red-100"
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                }`}
              >
                <Image
                  src="/assetsoul/icon/progression.webp"
                  alt="Monthly Progress"
                  width={20}
                  height={20}
                  className="rounded"
                />
                <span>Monthly Progress</span>
              </Link>

              <div className="pt-2">
                <button
                  onClick={() => setIsMobileRankingsOpen(!isMobileRankingsOpen)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                    pathname?.startsWith("/rankings")
                      ? "bg-slate-800 text-red-100"
                      : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Image
                      src="/assetsoul/icon/ranking.webp"
                      alt="Rankings"
                      width={20}
                      height={20}
                      className="rounded"
                    />
                    <span>Rankings</span>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      isMobileRankingsOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isMobileRankingsOpen && (
                  <div className="mt-2 ml-4 space-y-1">
                    <Link
                      href="/rankings"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        setIsMobileRankingsOpen(false);
                      }}
                      className="block px-4 py-2 text-sm text-slate-400 hover:text-slate-200 transition-colors rounded hover:bg-slate-800"
                    >
                      Rankings Page
                    </Link>

                    <div>
                      <button
                        onClick={() => setIsMobileMainOpen(!isMobileMainOpen)}
                        className="w-full flex items-center justify-between px-4 py-2 text-sm text-slate-400 hover:text-slate-200 transition-colors rounded hover:bg-slate-800"
                      >
                        <span>Main</span>
                        <ChevronDown
                          className={`h-3 w-3 transition-transform ${
                            isMobileMainOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isMobileMainOpen && (
                        <div className="ml-4 space-y-1">
                          <Link
                            href="/rankings/journey"
                            onClick={() => {
                              setIsMobileMenuOpen(false);
                              setIsMobileRankingsOpen(false);
                              setIsMobileMainOpen(false);
                            }}
                            className="block px-4 py-2 rounded hover:bg-slate-800 text-sm text-slate-400 hover:text-slate-200 transition-colors"
                          >
                            Journey
                          </Link>
                          <Link
                            href="/rankings/tos"
                            onClick={() => {
                              setIsMobileMenuOpen(false);
                              setIsMobileRankingsOpen(false);
                              setIsMobileMainOpen(false);
                            }}
                            className="block px-4 py-2 rounded hover:bg-slate-800 text-sm text-slate-400 hover:text-slate-200 transition-colors"
                          >
                            Tower of Souls
                          </Link>
                          <Link
                            href="/rankings/ton"
                            onClick={() => {
                              setIsMobileMenuOpen(false);
                              setIsMobileRankingsOpen(false);
                              setIsMobileMainOpen(false);
                            }}
                            className="block px-4 py-2 rounded hover:bg-slate-800 text-sm text-slate-400 hover:text-slate-200 transition-colors"
                          >
                            Tower of Night
                          </Link>
                        </div>
                      )}
                    </div>

                    <div>
                      <button
                        onClick={() =>
                          setIsMobileMimicsOpen(!isMobileMimicsOpen)
                        }
                        className="w-full flex items-center justify-between px-4 py-2 text-sm text-slate-400 hover:text-slate-200 transition-colors rounded hover:bg-slate-800"
                      >
                        <span>Mimics</span>
                        <ChevronDown
                          className={`h-3 w-3 transition-transform ${
                            isMobileMimicsOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isMobileMimicsOpen && (
                        <div className="ml-4 space-y-1">
                          {mimicColors.map((color) => (
                            <Link
                              key={color}
                              href={`/rankings/mimic/${color}`}
                              onClick={() => {
                                setIsMobileMenuOpen(false);
                                setIsMobileRankingsOpen(false);
                                setIsMobileMimicsOpen(false);
                              }}
                              className="block px-4 py-2 rounded hover:bg-slate-800 text-sm text-slate-400 hover:text-slate-200 transition-colors capitalize"
                            >
                              {color}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <button
                        onClick={() => setIsMobileTombsOpen(!isMobileTombsOpen)}
                        className="w-full flex items-center justify-between px-4 py-2 text-sm text-slate-400 hover:text-slate-200 transition-colors rounded hover:bg-slate-800"
                      >
                        <span>Tombs</span>
                        <ChevronDown
                          className={`h-3 w-3 transition-transform ${
                            isMobileTombsOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isMobileTombsOpen && (
                        <div className="ml-4 space-y-1">
                          {races.map((race) => (
                            <Link
                              key={race}
                              href={`/rankings/tomb/${race}`}
                              onClick={() => {
                                setIsMobileMenuOpen(false);
                                setIsMobileRankingsOpen(false);
                                setIsMobileTombsOpen(false);
                              }}
                              className="block px-4 py-2 rounded hover:bg-slate-800 text-sm text-slate-400 hover:text-slate-200 transition-colors capitalize"
                            >
                              {race === "ld" ? "L/D" : race}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile Logout */}
              <div className="p-4 border-t border-red-500/20">
                <button
                  onClick={async () => {
                    await fetch("/api/auth/logout", { method: "POST" });
                    router.push("/");
                    router.refresh();
                  }}
                  className="w-full flex items-center gap-2 px-4 py-3 rounded-lg transition-colors text-slate-400 hover:bg-slate-600/20 hover:text-slate-100 cursor-pointer"
                >
                  <LogOut className="h-5 w-5" />
                  <span>Logout</span>
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
