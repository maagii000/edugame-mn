"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft, Crown, UserPlus, Check, Clock, UserCheck,
  Swords, Target, Star, Zap, Medal,
} from "lucide-react";

interface HistoryEntry {
  score: number;
  accuracy: number;
  xp_earned: number;
  played_at: string;
  game_sessions: {
    course_id: string;
    courses: {
      subject: string;
    };
  } | null;
}

interface ProfileData {
  id: string;
  name: string;
  level: number;
  xp: number;
  avatar: string;
  totalMatches: number;
  friendStatus: string;
  isSelf: boolean;
  history: HistoryEntry[];
}

/** Rank tier definitions */
function getRankIcon(xp: number) {
  if (xp >= 5000) return { name: "Домог", icon: Crown, color: "text-yellow-400", bg: "bg-yellow-400/20", border: "border-yellow-400" };
  if (xp >= 3500) return { name: "Алмаз", icon: Star, color: "text-sky-300", bg: "bg-sky-300/20", border: "border-sky-300" };
  if (xp >= 2000) return { name: "Платин", icon: Medal, color: "text-emerald-400", bg: "bg-emerald-400/20", border: "border-emerald-400" };
  if (xp >= 1000) return { name: "Алтан", icon: Crown, color: "text-amber-400", bg: "bg-amber-400/20", border: "border-amber-400" };
  if (xp >= 500) return { name: "Мөнгөн", icon: Medal, color: "text-gray-300", bg: "bg-gray-300/20", border: "border-gray-300" };
  return { name: "Хүрэл", icon: ShieldIcon, color: "text-orange-600", bg: "bg-orange-600/20", border: "border-orange-600" };
}

function ShieldIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" />
    </svg>
  );
}

/** Win rate from history */
function calcWinRate(history: HistoryEntry[]) {
  if (history.length === 0) return 0;
  const wins = history.filter((h) => (h.accuracy || 0) >= 50).length;
  return Math.round((wins / history.length) * 100);
}

/** Average accuracy */
function calcAvgAccuracy(history: HistoryEntry[]) {
  if (history.length === 0) return 0;
  const total = history.reduce((sum, h) => sum + (h.accuracy || 0), 0);
  return Math.round(total / history.length);
}

/** XP for next level: 100 XP per level */
function xpForNextLevel(level: number) {
  return level * 100;
}

/** XP progress within current level */
function xpProgressInLevel(xp: number, level: number) {
  const baseXp = (level - 1) * 100;
  return xp - baseXp;
}

export default function ProfilePage() {
  const params = useParams<{ id: string }>();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isActioning, setIsActioning] = useState(false);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await fetch(`/api/profile?publicId=${params.id}`);
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleFriendAction = async (action: string) => {
    setIsActioning(true);
    try {
      const res = await fetch("/api/friends", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target_public_id: params.id, action })
      });
      if (res.ok) {
        fetchProfile();
      } else {
        alert("Алдаа гарлаа");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsActioning(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
          <span className="text-foreground/60 text-sm font-medium">Уншиж байна...</span>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-error/10 flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl text-error">!</span>
          </div>
          <p className="text-error font-bold text-lg">Хэрэглэгч олдсонгүй</p>
          <Link href="/leaderboard" className="mt-4 inline-block text-sm text-primary underline">Жагсаалт руу буцах</Link>
        </div>
      </div>
    );
  }

  const rankInfo = getRankIcon(profile.xp);
  const winRate = calcWinRate(profile.history);
  const avgAccuracy = calcAvgAccuracy(profile.history);
  const currentLevelXp = xpProgressInLevel(profile.xp, profile.level);
  const nextLevelXp = xpForNextLevel(profile.level);
  const xpProgressPercent = Math.min(100, Math.round((currentLevelXp / nextLevelXp) * 100));

  const statCards = [
    { label: "НИЙТ ТОГЛОЛТ", value: String(profile.totalMatches), icon: Swords, color: "text-blue-400" },
    { label: "ЯЛАЛТЫН ХАРЬЦАА", value: `${winRate}%`, icon: Target, color: winRate >= 50 ? "text-green-400" : "text-red-400" },
    { label: "ДУНДАЖ ОНОО", value: String(avgAccuracy), icon: Zap, color: "text-yellow-400" },
    { label: "НИЙТ XP", value: String(profile.xp), icon: Star, color: "text-purple-400" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      {/* Header */}
      <header className="p-4 border-b border-card-border/50 sticky top-0 bg-background/80 backdrop-blur-md z-20 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="p-2 bg-card border border-card-border rounded-xl hover:bg-card-border transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <span className="font-bold text-lg">Тоглогчийн профайл</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 mt-2 space-y-6">

        {/* MLBB-style Hero Profile Card */}
        <div className="relative bg-card border border-card-border rounded-3xl overflow-hidden shadow-xl">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/5"></div>

          {/* Top section: Avatar + Name + ID + Level + Rank */}
          <div className="relative z-10 p-6 pb-4 flex flex-col md:flex-row items-center md:items-start gap-5">
            {/* Avatar - Large MLBB style */}
            <div className="relative shrink-0">
              <div className={`w-28 h-28 rounded-2xl bg-gradient-to-br from-background to-card border-4 ${rankInfo.border} flex items-center justify-center text-5xl font-bold shadow-2xl shadow-primary/30 transform rotate-3 hover:rotate-0 transition-transform duration-300`}>
                {profile.avatar}
              </div>
              {/* Level badge */}
              <div className="absolute -top-2 -right-2 bg-warning text-black text-xs font-bold px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1">
                <Crown className="w-3 h-3" /> {profile.level}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-3xl md:text-4xl font-extrabold mb-1">{profile.name}</h1>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-3">
                <span className="text-xs font-mono text-foreground/50 bg-background border border-card-border px-2.5 py-0.5 rounded-md">
                  ID: {profile.id}
                </span>
                {/* Rank badge */}
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${rankInfo.bg} ${rankInfo.color} ${rankInfo.border} border`}>
                  <rankInfo.icon className="w-3.5 h-3.5" />
                  {rankInfo.name}
                </span>
              </div>

              {/* Win Rate */}
              <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
                <span className="text-2xl font-bold">{winRate}%</span>
                <span className="text-xs text-foreground/50 uppercase tracking-wider">Ялалтын хувь</span>
              </div>

              {/* XP Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-foreground/70 font-medium">
                    <Star className="w-3 h-3 inline mr-1 text-warning" />
                    Дараагийн түвшин: {nextLevelXp - currentLevelXp} XP
                  </span>
                  <span className="text-foreground/50 font-mono">{currentLevelXp} / {nextLevelXp} XP</span>
                </div>
                <div className="h-3 bg-background rounded-full overflow-hidden border border-card-border/50">
                  <div
                    className="h-full bg-gradient-to-r from-primary via-accent to-warning rounded-full transition-all duration-1000 relative"
                    style={{ width: `${xpProgressPercent}%` }}
                  >
                    <div className="absolute inset-0 bg-white/10 rounded-full"></div>
                  </div>
                </div>
              </div>

              {/* Friend actions */}
              {!profile.isSelf && (
                <div className="mt-4 flex justify-center md:justify-start">
                  {profile.friendStatus === 'none' && (
                    <button onClick={() => handleFriendAction('request')} disabled={isActioning}
                      className="ui-btn-primary py-2.5 px-5 text-sm flex items-center gap-2 rounded-xl">
                      <UserPlus className="w-4 h-4" /> Найзаар нэмэх
                    </button>
                  )}
                  {profile.friendStatus === 'pending_sent' && (
                    <button disabled
                      className="ui-btn-secondary py-2.5 px-5 text-sm flex items-center gap-2 opacity-70 rounded-xl">
                      <Clock className="w-4 h-4" /> Хүсэлт илгээсэн
                    </button>
                  )}
                  {profile.friendStatus === 'pending_received' && (
                    <button onClick={() => handleFriendAction('accept')} disabled={isActioning}
                      className="bg-success text-white py-2.5 px-5 rounded-xl text-sm font-bold flex items-center gap-2 hover:brightness-110 transition-all">
                      <Check className="w-4 h-4" /> Зөвшөөрөх
                    </button>
                  )}
                  {profile.friendStatus === 'accepted' && (
                    <button disabled
                      className="ui-btn-secondary py-2.5 px-5 text-sm flex items-center gap-2 border-primary/20 text-primary rounded-xl">
                      <UserCheck className="w-4 h-4" /> Найзууд
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Stats Grid - MLBB style */}
          <div className="relative z-10 px-4 pb-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {statCards.map((stat) => (
                <div key={stat.label} className="bg-background/60 border border-card-border/50 rounded-xl p-4 text-center hover:bg-background/80 transition-colors">
                  <stat.icon className={`w-5 h-5 ${stat.color} mx-auto mb-1.5`} />
                  <div className={`text-xl font-bold ${stat.color}`}>{stat.value}</div>
                  <div className="text-[10px] text-foreground/50 uppercase tracking-wider mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Match History */}
        <div className="flex items-center justify-between mt-6 mb-3">
          <h3 className="font-bold text-xl flex items-center gap-2">
            <Swords className="w-5 h-5 text-accent" /> Сүүлийн тоглолтууд
          </h3>
          {profile.history.length > 0 && (
            <span className="text-xs text-foreground/50 bg-card border border-card-border px-2.5 py-1 rounded-full">
              Нийт {profile.history.length}
            </span>
          )}
        </div>

        <div className="bg-card border border-card-border rounded-3xl overflow-hidden shadow-sm">
          {profile.history.length > 0 ? (
            <div className="divide-y divide-card-border/50">
              {profile.history.slice(0, 30).map((match: HistoryEntry, idx: number) => (
                <div key={idx} className="flex items-center justify-between p-4 hover:bg-card-border/30 transition-colors">
                  <div className="flex items-center gap-4">
                    {/* Colored bar - green for pass, red for fail */}
                    <div className={`w-1.5 h-14 rounded-full ${match.accuracy >= 50 ? "bg-success shadow-sm shadow-success/40" : "bg-error shadow-sm shadow-error/40"}`}></div>
                    <div>
                      <div className="font-bold text-sm md:text-base flex items-center gap-2">
                        <span>{match.game_sessions?.courses?.subject || 'Хичээл'}</span>
                        {match.accuracy >= 50 ? (
                          <span className="text-[10px] bg-success/20 text-success px-1.5 py-0.5 rounded font-bold">ДАВСАН</span>
                        ) : (
                          <span className="text-[10px] bg-error/20 text-error px-1.5 py-0.5 rounded font-bold">УНАСАН</span>
                        )}
                      </div>
                      <div className="text-xs text-foreground/50 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" /> {new Date(match.played_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-5 text-right">
                    <div className="hidden sm:block">
                      <div className="text-xs text-foreground/50">Нарийвчлал</div>
                      <div className="font-semibold text-sm">{match.accuracy}%</div>
                    </div>
                    <div>
                      <div className={`font-bold text-lg tabular-nums ${match.accuracy >= 50 ? "text-success" : "text-error"}`}>
                        {match.score} оноо
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Empty state - Хоосон төлөв */
            <div className="p-10 text-center">
              <div className="w-20 h-20 rounded-full bg-card-border/30 flex items-center justify-center mx-auto mb-4">
                <Swords className="w-10 h-10 text-foreground/30" />
              </div>
              <h3 className="font-bold text-lg text-foreground/60 mb-1">Тоглолтын түүх байхгүй</h3>
              <p className="text-sm text-foreground/40 max-w-xs mx-auto">
                Та тоглоом тоглож эхлэхэд таны тоглолтын түүх, оноо, нарийвчлал энд харагдах болно.
              </p>
              <Link
                href="/dashboard"
                className="mt-5 inline-flex items-center gap-2 ui-btn-primary px-5 py-2.5 rounded-xl text-sm font-bold"
              >
                <Zap className="w-4 h-4" /> Тоглож эхлэх
              </Link>
            </div>
          )}
        </div>

      </main>
    </div>
  );
}
