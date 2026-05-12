"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, Trophy, Crown, Search, Gamepad2, History, BarChart2, ChevronDown, User, Users, BookOpen } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface LeaderboardUser {
  id: string;
  name: string;
  xp: number;
  lvl: number;
  rank: number;
  avatar: string;
}

const PERIODS = [
  { key: "all", label: "Бүх цаг" },
  { key: "month", label: "Энэ сар" },
  { key: "week", label: "Энэ 7 хоног" },
  { key: "day", label: "Өнөөдөр" },
] as const;

const SCOPES = [
  { key: "global", label: "Улс", icon: Trophy },
  { key: "school", label: "Сургууль", icon: Users },
  { key: "class", label: "Анги", icon: BookOpen },
] as const;

const TYPES = [
  { key: "student", label: "Сурагч" },
  { key: "teacher", label: "Багш" },
] as const;

export default function LeaderboardPage() {
  const [period, setPeriod] = useState<string>("all");
  const [scope, setScope] = useState<string>("global");
  const [type, setType] = useState<string>("student");
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const fetchLeaderboard = useCallback(async (pageNum = 1, append = false) => {
    try {
      if (append) {
        setIsLoadingMore(true);
      } else {
        setIsLoading(true);
      }

      const params = new URLSearchParams({
        period,
        scope,
        type,
        page: String(pageNum),
      });
      const res = await fetch(`/api/leaderboard?${params}`);
      if (res.ok) {
        const data = await res.json();
        if (append) {
          if (data.length === 0) {
            setHasMore(false);
          } else {
            setLeaderboard((prev) => [...prev, ...data]);
          }
        } else {
          setLeaderboard(data);
          setHasMore(data.length >= 20);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, [period, scope, type]);

  useEffect(() => {
    setPage(1);
    setHasMore(true);
    fetchLeaderboard(1);

    // Set up realtime subscription
    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel('public:users')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'users' }, () => {
        fetchLeaderboard(1);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period, scope, type]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchLeaderboard(nextPage, true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">

      {/* Header */}
      <header className="p-4 border-b border-card-border/50 sticky top-0 bg-background/80 backdrop-blur-md z-20 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="p-2 bg-card border border-card-border rounded-xl hover:bg-card-border transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-warning">
            <Trophy className="w-6 h-6" /> ЖАГСААЛТ
          </h1>
        </div>
        <div className="flex gap-2">
          <button className="p-2 bg-card border border-card-border rounded-xl hover:bg-card-border transition-colors">
            <Search className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 mt-2 space-y-6">

        {/* Type Toggle (Student / Teacher) */}
        <div className="bg-card border border-card-border rounded-2xl p-2">
          <div className="flex bg-background rounded-xl p-1">
            {TYPES.map((t) => (
              <button
                key={t.key}
                onClick={() => setType(t.key)}
                className={`flex-1 px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                  type === t.key ? "bg-accent text-accent-foreground" : "text-foreground/60 hover:text-foreground"
                }`}
              >
                {t.key === "student" ? <User className="w-4 h-4" /> : <Users className="w-4 h-4" />}
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="bg-card border border-card-border rounded-2xl p-2 flex flex-col md:flex-row justify-between gap-2">
          <div className="flex bg-background rounded-xl p-1 w-full md:w-auto">
            {SCOPES.map((s) => (
              <button
                key={s.key}
                onClick={() => setScope(s.key)}
                className={`flex-1 px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-1.5 ${
                  scope === s.key ? "bg-accent text-accent-foreground" : "text-foreground/60 hover:text-foreground"
                }`}
              >
                <s.icon className="w-4 h-4" />
                {s.label}
              </button>
            ))}
          </div>
          <div className="flex bg-background rounded-xl p-1 w-full md:w-auto overflow-x-auto no-scrollbar">
            {PERIODS.map((p) => (
              <button
                key={p.key}
                onClick={() => setPeriod(p.key)}
                className={`whitespace-nowrap flex-1 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                  period === p.key
                    ? "bg-card-border text-foreground shadow-sm"
                    : "text-foreground/60 hover:text-foreground"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-20 text-foreground/60">Уншиж байна...</div>
        ) : leaderboard.length >= 3 ? (
          <>
            {/* Podium (Top 3) */}
            <div className="flex items-end justify-center gap-2 md:gap-6 pt-12 pb-8 h-64 relative">
              {/* Background glow */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-warning/10 rounded-full blur-3xl"></div>

              {/* Rank 2 */}
              <Link href={`/profile/${leaderboard[1].id}`}
                className="flex flex-col items-center w-1/3 max-w-[120px] animate-in slide-in-from-bottom-8 duration-700 hover:scale-105 transition-transform cursor-pointer group">
                <div className="relative mb-2">
                  <div className="w-16 h-16 rounded-full bg-card border-4 border-[#C0C0C0] flex items-center justify-center text-2xl font-bold shadow-lg shadow-[#C0C0C0]/30 group-hover:shadow-[#C0C0C0]/50 transition-shadow">
                    {leaderboard[1].avatar}
                  </div>
                  <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 bg-[#C0C0C0] text-black text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow">2</div>
                </div>
                <div className="text-sm font-bold text-center truncate w-full max-w-[100px]">{leaderboard[1].name}</div>
                <div className="text-xs text-foreground/50">{leaderboard[1].xp} XP</div>
                <div className="w-full h-24 bg-gradient-to-t from-card to-[#C0C0C0]/20 rounded-t-lg mt-2 border-t-2 border-[#C0C0C0] transition-all group-hover:to-[#C0C0C0]/30"></div>
              </Link>

              {/* Rank 1 */}
              <Link href={`/profile/${leaderboard[0].id}`}
                className="flex flex-col items-center w-1/3 max-w-[140px] animate-in slide-in-from-bottom-12 duration-500 hover:scale-105 transition-transform cursor-pointer group relative">
                <div className="absolute -top-8 text-warning animate-bounce">
                  <Crown className="w-8 h-8 drop-shadow-[0_0_12px_rgba(255,209,102,0.9)]" />
                </div>
                <div className="relative mb-2 mt-2">
                  <div className="w-20 h-20 rounded-full bg-card border-4 border-warning flex items-center justify-center text-3xl font-bold shadow-xl shadow-warning/40 group-hover:shadow-warning/60 transition-shadow">
                    {leaderboard[0].avatar}
                    {/* Pulsing ring */}
                    <div className="absolute inset-0 rounded-full border-2 border-warning/30 animate-ping"></div>
                  </div>
                  <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 bg-warning text-black text-xs font-bold px-3 py-0.5 rounded-full shadow">1</div>
                </div>
                <div className="text-base font-bold text-center text-warning truncate w-full max-w-[120px]">{leaderboard[0].name}</div>
                <div className="text-sm text-foreground/80 font-bold">{leaderboard[0].xp} XP</div>
                <div className="w-full h-32 bg-gradient-to-t from-card to-warning/20 rounded-t-lg mt-2 border-t-2 border-warning transition-all group-hover:to-warning/30"></div>
              </Link>

              {/* Rank 3 */}
              <Link href={`/profile/${leaderboard[2].id}`}
                className="flex flex-col items-center w-1/3 max-w-[120px] animate-in slide-in-from-bottom-6 duration-1000 hover:scale-105 transition-transform cursor-pointer group">
                <div className="relative mb-2">
                  <div className="w-14 h-14 rounded-full bg-card border-4 border-[#CD7F32] flex items-center justify-center text-xl font-bold shadow-lg shadow-[#CD7F32]/30 group-hover:shadow-[#CD7F32]/50 transition-shadow">
                    {leaderboard[2].avatar}
                  </div>
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-[#CD7F32] text-black text-[10px] font-bold px-2 py-0.5 rounded-full shadow">3</div>
                </div>
                <div className="text-sm font-bold text-center truncate w-full max-w-[100px]">{leaderboard[2].name}</div>
                <div className="text-xs text-foreground/50">{leaderboard[2].xp} XP</div>
                <div className="w-full h-20 bg-gradient-to-t from-card to-[#CD7F32]/20 rounded-t-lg mt-2 border-t-2 border-[#CD7F32] transition-all group-hover:to-[#CD7F32]/30"></div>
              </Link>
            </div>

            {/* List */}
            <div className="bg-card border border-card-border rounded-3xl overflow-hidden shadow-xl">
              <div className="divide-y divide-card-border/50">
                {leaderboard.slice(3).map((user) => (
                  <Link key={user.id} href={`/profile/${user.id}`}
                    className="flex items-center p-4 hover:bg-card-border/20 transition-colors group">
                    <div className={`w-8 font-bold text-center ${
                      user.rank <= 10 ? "text-warning" : "text-foreground/50"
                    }`}>{user.rank}</div>
                    <div className="w-10 h-10 rounded-full bg-background border border-card-border flex items-center justify-center font-bold ml-2 mr-4 group-hover:border-primary/40 transition-colors">
                      {user.avatar}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold">{user.name}</h3>
                      <p className="text-xs text-foreground/50">LVL {user.lvl}</p>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-accent">{user.xp}</div>
                      <div className="text-[10px] text-foreground/50 uppercase">XP</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Load More */}
            {hasMore && (
              <div className="flex justify-center pt-2 pb-8">
                <button
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                  className="ui-btn-secondary px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-card-border/50 transition-all"
                >
                  {isLoadingMore ? (
                    <span className="animate-spin w-4 h-4 border-2 border-foreground/30 border-t-foreground rounded-full"></span>
                  ) : (
                    <ChevronDown className="w-5 h-5" />
                  )}
                  {isLoadingMore ? "Уншиж байна..." : "Цааш үзэх"}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-20 text-foreground/60">Хангалттай хэрэглэгч бүртгэгдээгүй байна.</div>
        )}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 w-full bg-card border-t border-card-border p-4 flex justify-around z-30">
        <Link href="/dashboard" className="flex flex-col items-center text-foreground/50">
          <Gamepad2 className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold">ТОГЛООМ</span>
        </Link>
        <Link href="/history" className="flex flex-col items-center text-foreground/50">
          <History className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold">ТҮҮХ</span>
        </Link>
        <Link href="/stats" className="flex flex-col items-center text-foreground/50">
          <BarChart2 className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold">СТАТИСТИК</span>
        </Link>
        <Link href="/leaderboard" className="flex flex-col items-center text-warning">
          <Trophy className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold">ТОП</span>
        </Link>
      </nav>

    </div>
  );
}
