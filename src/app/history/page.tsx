"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, ShieldCheck, Trophy, AlertCircle, History } from "lucide-react";

export default function HistoryPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [sessions, setSessions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setError(null);
        const res = await fetch("/api/games/history");
        if (res.ok) {
          const data = await res.json();
          setSessions(Array.isArray(data) ? data : []);
        } else {
          // API not ready; show empty state gracefully
          setSessions([]);
        }
      } catch {
        setSessions([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const getModeIcon = (mode: string) => {
    if (mode === "Шалгалт" || mode === "exam") {
      return <ShieldCheck className="w-4 h-4 text-warning" />;
    }
    return <Trophy className="w-4 h-4 text-primary" />;
  };

  const getModeLabel = (mode: string) => {
    if (mode === "exam") return "Шалгалт";
    if (mode === "practice" || mode === "Дасгал") return "Дасгал";
    return mode || "Дасгал";
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      <header className="p-4 border-b border-card-border/60 bg-white/85 backdrop-blur sticky top-0 z-20 flex items-center gap-4">
        <Link href="/dashboard" className="p-2 bg-card border border-card-border rounded-xl hover:bg-card-border transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Тоглолтын түүх</h1>
          <p className="text-sm text-foreground/60">Өмнөх үе, оноо, XP болон шалгалтын тэмдэглэл</p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 mt-4">
        {/* Error State */}
        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl border border-error/30 bg-error/5 text-error text-sm flex items-center gap-2 animate-fade-in">
            <AlertCircle className="w-5 h-5 shrink-0" />
            {error}
          </div>
        )}

        {/* Loading State */}
        {isLoading ? (
          <div className="bg-card border border-card-border rounded-2xl overflow-hidden">
            <div className="grid grid-cols-5 gap-3 px-4 py-3 text-xs font-bold text-foreground/55 bg-secondary">
              <span>Огноо</span>
              <span className="col-span-2">Хичээл</span>
              <span>Горим</span>
              <span className="text-right">Дүн</span>
            </div>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="grid grid-cols-5 gap-3 px-4 py-4 border-t border-card-border/70 items-center">
                <div className="ui-skeleton h-4 w-24 rounded" />
                <div className="ui-skeleton h-4 w-40 rounded col-span-2" />
                <div className="ui-skeleton h-4 w-16 rounded" />
                <div className="ui-skeleton h-4 w-20 rounded ml-auto" />
              </div>
            ))}
          </div>
        ) : sessions.length > 0 ? (
          /* Sessions List */
          <div className="bg-card border border-card-border rounded-2xl overflow-hidden animate-fade-in">
            <div className="grid grid-cols-5 gap-3 px-4 py-3 text-xs font-bold text-foreground/55 bg-secondary">
              <span>Огноо</span>
              <span className="col-span-2">Хичээл</span>
              <span>Горим</span>
              <span className="text-right">Дүн</span>
            </div>
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {sessions.map((session: any) => (
              <div key={session.id} className="grid grid-cols-5 gap-3 px-4 py-4 border-t border-card-border/70 items-center hover:bg-card-border/20 transition-colors">
                <span className="text-sm text-foreground/60 flex items-center gap-2">
                  <Clock className="w-4 h-4 shrink-0" />
                  {session.date || new Date(session.played_at || session.created_at).toLocaleDateString("mn-MN")}
                </span>
                <span className="col-span-2 font-semibold truncate">
                  {session.subject || session.course_name || session.game_sessions?.courses?.subject || "Хичээл"}
                </span>
                <span className="text-sm flex items-center gap-2">
                  {getModeIcon(session.mode)}
                  {getModeLabel(session.mode)}
                </span>
                <span className="text-right font-bold text-primary">
                  {session.score || session.total_score || 0}% / {session.xp || session.total_xp || 0} XP
                </span>
              </div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="ui-empty bg-card border border-card-border rounded-2xl animate-fade-in">
            <History className="ui-empty-icon" />
            <h3 className="ui-empty-title">Түүх байхгүй байна</h3>
            <p className="ui-empty-text">
              Та одоогоор ямар ч тоглолт хийгээгүй байна. Хичээл сонгоод тоглож эхлэхэд таны түүх энд харагдах болно.
            </p>
            <Link href="/dashboard" className="mt-4 ui-btn-primary text-sm px-5 py-2.5">
              Хичээл үзэх
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
