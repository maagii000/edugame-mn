"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft, BarChart3, BookOpen, Target, TrendingUp, AlertCircle,
  Crown, Shield, Star, Medal, Zap, Swords,
} from "lucide-react";

/** Rank tiers */
const RANK_TIERS = [
  { min: 5000, name: "Домог", color: "text-yellow-400", bg: "bg-yellow-400/15", border: "border-yellow-400/30", icon: Crown },
  { min: 3500, name: "Алмаз", color: "text-sky-300", bg: "bg-sky-300/15", border: "border-sky-300/30", icon: Star },
  { min: 2000, name: "Платин", color: "text-emerald-400", bg: "bg-emerald-400/15", border: "border-emerald-400/30", icon: Medal },
  { min: 1000, name: "Алтан", color: "text-amber-400", bg: "bg-amber-400/15", border: "border-amber-400/30", icon: Medal },
  { min: 500, name: "Мөнгөн", color: "text-gray-300", bg: "bg-gray-300/15", border: "border-gray-300/30", icon: Medal },
  { min: 0, name: "Хүрэл", color: "text-orange-600", bg: "bg-orange-600/15", border: "border-orange-600/30", icon: Shield },
];

function getNextRankInfo(mmr: number) {
  for (let i = 0; i < RANK_TIERS.length - 1; i++) {
    if (mmr >= RANK_TIERS[i].min && mmr < RANK_TIERS[i - 1]?.min) continue;
    if (mmr < RANK_TIERS[i].min) {
      const prevMin = i > 0 ? RANK_TIERS[i - 1].min : 0;
      return { nextName: RANK_TIERS[i].name, nextMin: RANK_TIERS[i].min, currentMin: prevMin };
    }
  }
  return null;
}

interface SubjectStat {
  subject: string;
  rank: string;
  rankColor: string;
  progress: number;
  mmr: number;
  totalMatches: number;
  avgAccuracy: number;
  tierIcon: string;
}

interface StatsData {
  overallXp: number;
  overallLevel: number;
  avgAccuracy: number;
  activeSubjects: number;
  totalMatches: number;
  totalScore: number;
  subjects: SubjectStat[];
}

const SUBJECT_ICONS: Record<string, typeof BookOpen> = {
  "Нийгэм судлал": BookOpen,
  "Биологи": Swords,
  "Газар зүй": Target,
  "Эрүүл мэнд": Shield,
};

const SUBJECT_COLORS: Record<string, string> = {
  "Нийгэм судлал": "text-blue-400",
  "Биологи": "text-green-400",
  "Газар зүй": "text-amber-400",
  "Эрүүл мэнд": "text-red-400",
};

const SUBJECT_BGS: Record<string, string> = {
  "Нийгэм судлал": "bg-blue-400/10",
  "Биологи": "bg-green-400/10",
  "Газар зүй": "bg-amber-400/10",
  "Эрүүл мэнд": "bg-red-400/10",
};

export default function StatsPage() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setError(null);
        const res = await fetch("/api/stats");
        if (res.ok) {
          const data = await res.json();
          if (data && data.subjects) {
            setStats(data);
          } else {
            setError("Өгөгдөл дутуу байна. Дахин оролдоно уу.");
          }
        } else {
          setError("API алдаа: " + res.status);
        }
      } catch {
        setError("Серверт холбогдоход алдаа гарлаа.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  // Rank tier visualization: mini badge icons
  const renderTierBadge = (rankName: string) => {
    const tier = RANK_TIERS.find((t) => t.name === rankName);
    if (!tier) return null;
    const Icon = tier.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold ${tier.bg} ${tier.color} ${tier.border} border`}>
        <Icon className="w-3 h-3" />
        {tier.name}
      </span>
    );
  };

  const summaryCards = stats
    ? [
        { label: "Нийт XP", value: stats.overallXp?.toLocaleString() || "0", icon: TrendingUp, color: "text-primary" },
        { label: "Нийт тоглолт", value: String(stats.totalMatches || 0), icon: Swords, color: "text-accent" },
        { label: "Дундаж нарийвчлал", value: `${stats.avgAccuracy || 0}%`, icon: Target, color: "text-success" },
      ]
    : [];

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      <header className="p-4 border-b border-card-border/60 bg-white/85 backdrop-blur sticky top-0 z-20 flex items-center gap-4">
        <Link href="/dashboard" className="p-2 bg-card border border-card-border rounded-xl hover:bg-card-border transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Статистик</h1>
          <p className="text-sm text-foreground/60">Хичээлийн rank, MMR, гүйцэтгэлийн үзүүлэлт</p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 mt-4 space-y-6">
        {/* Error State */}
        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl border border-warning/30 bg-warning/5 text-warning text-sm flex items-center gap-2 animate-fade-in">
            <AlertCircle className="w-5 h-5 shrink-0" />
            {error}
          </div>
        )}

        {/* Loading State */}
        {isLoading ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="ui-card p-5">
                  <div className="ui-skeleton w-8 h-6 rounded-lg mb-3" />
                  <div className="ui-skeleton w-20 h-8 rounded mb-1" />
                  <div className="ui-skeleton w-24 h-3 rounded" />
                </div>
              ))}
            </div>
            <div className="ui-card p-5">
              <div className="ui-skeleton w-48 h-6 rounded mb-4" />
              <div className="space-y-5">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i}>
                    <div className="flex justify-between mb-2">
                      <div className="ui-skeleton w-36 h-4 rounded" />
                      <div className="ui-skeleton w-16 h-4 rounded" />
                    </div>
                    <div className="ui-skeleton h-3 rounded-full" />
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : stats ? (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in-up animation-delay-100">
              {summaryCards.map((item) => (
                <div key={item.label} className="ui-card p-5">
                  <item.icon className={`w-6 h-6 ${item.color} mb-3`} />
                  <div className="text-3xl font-bold">{item.value}</div>
                  <div className="text-sm text-foreground/55 mt-1">{item.label}</div>
                </div>
              ))}
            </div>

            {/* Subject Ranks */}
            {stats.subjects && stats.subjects.length > 0 ? (
              <div className="ui-card p-5 animate-fade-in-up animation-delay-200">
                <h2 className="font-bold text-xl mb-5 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-accent" /> Хичээлийн тусгай rank
                </h2>
                <div className="space-y-5">
                  {stats.subjects.map((item) => {
                    const Icon = SUBJECT_ICONS[item.subject] || BookOpen;
                    const subjectColor = SUBJECT_COLORS[item.subject] || "text-primary";
                    const subjectBg = SUBJECT_BGS[item.subject] || "bg-primary/10";
                    const nextRankInfo = getNextRankInfo(item.mmr);
                    const rankTier = RANK_TIERS.find((t) => t.name === item.rank);
                    const isExpanded = expandedSubject === item.subject;

                    let progressToNext = 100;
                    let nextRankName = null;
                    if (nextRankInfo && rankTier) {
                      const range = nextRankInfo.nextMin - nextRankInfo.currentMin;
                      const current = item.mmr - nextRankInfo.currentMin;
                      progressToNext = Math.min(100, Math.round((current / range) * 100));
                      nextRankName = nextRankInfo.nextName;
                    }

                    return (
                      <div key={item.subject} className="bg-background/50 rounded-xl border border-card-border/50 p-4 hover:border-accent/30 transition-all">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-xl ${subjectBg} flex items-center justify-center`}>
                              <Icon className={`w-5 h-5 ${subjectColor}`} />
                            </div>
                            <div>
                              <div className="font-semibold">{item.subject}</div>
                              {item.totalMatches > 0 ? (
                                <div className="text-xs text-foreground/50 mt-0.5">
                                  {item.totalMatches} тоглолт, Дундаж {item.avgAccuracy}%
                                </div>
                              ) : (
                                <div className="text-xs text-foreground/40 mt-0.5">Тоглолт хийгээгүй</div>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={() => setExpandedSubject(isExpanded ? null : item.subject)}
                            className="text-xs text-foreground/50 hover:text-foreground transition-colors p-1"
                          >
                            {isExpanded ? "Хураах" : "Дэлгэрэнгүй"}
                          </button>
                        </div>

                        {/* Rank badge and MMR */}
                        <div className="flex items-center gap-3 mt-2 flex-wrap">
                          <div className="flex items-center gap-1.5">
                            {renderTierBadge(item.rank)}
                          </div>
                          <span className="text-xs text-foreground/50 font-mono">MMR {item.mmr}</span>
                          {item.totalMatches === 0 && (
                            <span className="text-[10px] bg-card-border/30 text-foreground/50 px-2 py-0.5 rounded-full">Идэвхгүй</span>
                          )}
                        </div>

                        {/* Progress bar toward next rank */}
                        {item.totalMatches > 0 ? (
                          <div className="mt-3 space-y-1">
                            <div className="flex justify-between text-[11px]">
                              <span className="text-foreground/60">
                                <Zap className="w-3 h-3 inline mr-0.5 text-warning" />
                                {nextRankName ? (
                                  <>Дараагийн rank: <strong className="text-foreground/80">{nextRankName}</strong></>
                                ) : (
                                  <strong className="text-yellow-400">Хамгийн дээд rank-д хүрсэн!</strong>
                                )}
                              </span>
                              <span className="text-foreground/50">{item.mmr} MMR</span>
                            </div>
                            <div className="h-2.5 bg-card-border rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-1000 relative ${
                                  nextRankName === null
                                    ? "bg-gradient-to-r from-yellow-400 to-yellow-300"
                                    : rankTier
                                    ? `bg-gradient-to-r ${rankTier.color.replace('text-', 'from-')}/80 to-accent/60`
                                    : "bg-gradient-to-r from-primary to-accent"
                                }`}
                                style={{ width: `${progressToNext}%` }}
                              >
                                <div className="absolute inset-0 bg-white/10 rounded-full"></div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-3 h-2.5 bg-card-border/50 rounded-full overflow-hidden">
                            <div className="h-full w-0 rounded-full"></div>
                          </div>
                        )}

                        {/* Expanded details */}
                        {isExpanded && (
                          <div className="mt-4 pt-3 border-t border-card-border/30 animate-fade-in">
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                              <div className="bg-card rounded-lg p-3 text-center">
                                <div className="text-lg font-bold text-primary">{item.totalMatches}</div>
                                <div className="text-[10px] text-foreground/50">Нийт тоглолт</div>
                              </div>
                              <div className="bg-card rounded-lg p-3 text-center">
                                <div className="text-lg font-bold text-success">{item.avgAccuracy}%</div>
                                <div className="text-[10px] text-foreground/50">Дундаж нарийвчлал</div>
                              </div>
                              <div className="bg-card rounded-lg p-3 text-center">
                                <div className="text-lg font-bold text-accent">{item.mmr}</div>
                                <div className="text-[10px] text-foreground/50">MMR үнэлгээ</div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Empty subject stats */
              <div className="ui-card p-5 animate-fade-in-up animation-delay-200">
                <h2 className="font-bold text-xl mb-4 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-accent" /> Хичээлийн тусгай rank
                </h2>
                <div className="ui-empty">
                  <BarChart3 className="ui-empty-icon" />
                  <h3 className="ui-empty-title">Статистик байхгүй</h3>
                  <p className="ui-empty-text">
                    Танд одоогоор статистик үзүүлэх хангалттай тоглолт байхгүй байна.
                  </p>
                </div>
              </div>
            )}
          </>
        ) : null}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 w-full bg-card border-t border-card-border p-4 flex justify-around z-30">
        <Link href="/dashboard" className="flex flex-col items-center text-foreground/50">
          <Swords className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold">ТОГЛООМ</span>
        </Link>
        <Link href="/history" className="flex flex-col items-center text-foreground/50">
          <BarChart3 className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold">ТҮҮХ</span>
        </Link>
        <Link href="/stats" className="flex flex-col items-center text-warning">
          <Target className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold">СТАТИСТИК</span>
        </Link>
        <Link href="/leaderboard" className="flex flex-col items-center text-foreground/50">
          <Crown className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold">ТОП</span>
        </Link>
      </nav>
    </div>
  );
}
