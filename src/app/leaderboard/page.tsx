"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Trophy, Crown, Medal, Search, Gamepad2, History, BarChart2 } from "lucide-react";

const mockLeaderboard = [
  { id: "MGL001", name: "Тэмүүлэн", xp: 12450, lvl: 45, rank: 1, avatar: "Т" },
  { id: "MGL002", name: "Анар", xp: 11200, lvl: 42, rank: 2, avatar: "А" },
  { id: "MGL003", name: "Билгүүн", xp: 10850, lvl: 40, rank: 3, avatar: "Б" },
  { id: "MGL004", name: "Номин", xp: 9500, lvl: 35, rank: 4, avatar: "Н" },
  { id: "MGL005", name: "Мөнхжин", xp: 8200, lvl: 32, rank: 5, avatar: "М" },
  { id: "MGL006", name: "Хулан", xp: 7900, lvl: 30, rank: 6, avatar: "Х" },
  { id: "MGL007", name: "Сарнай", xp: 7100, lvl: 28, rank: 7, avatar: "С" },
];

export default function LeaderboardPage() {
  const [period, setPeriod] = useState<"all" | "month" | "week" | "day">("all");
  const [scope, setScope] = useState<"global" | "school" | "class">("global");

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
        
        {/* Filters */}
        <div className="bg-card border border-card-border rounded-2xl p-2 flex flex-col md:flex-row justify-between gap-2">
          <div className="flex bg-background rounded-xl p-1 w-full md:w-auto">
            <button onClick={() => setScope("global")} className={`flex-1 px-4 py-2 rounded-lg text-sm font-bold transition-all ${scope === "global" ? "bg-accent text-accent-foreground" : "text-foreground/60 hover:text-foreground"}`}>Улс</button>
            <button onClick={() => setScope("school")} className={`flex-1 px-4 py-2 rounded-lg text-sm font-bold transition-all ${scope === "school" ? "bg-accent text-accent-foreground" : "text-foreground/60 hover:text-foreground"}`}>Сургууль</button>
            <button onClick={() => setScope("class")} className={`flex-1 px-4 py-2 rounded-lg text-sm font-bold transition-all ${scope === "class" ? "bg-accent text-accent-foreground" : "text-foreground/60 hover:text-foreground"}`}>Анги</button>
          </div>
          <div className="flex bg-background rounded-xl p-1 w-full md:w-auto overflow-x-auto no-scrollbar">
            <button onClick={() => setPeriod("all")} className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-bold transition-all ${period === "all" ? "bg-card-border text-foreground" : "text-foreground/60 hover:text-foreground"}`}>Бүх цаг</button>
            <button onClick={() => setPeriod("month")} className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-bold transition-all ${period === "month" ? "bg-card-border text-foreground" : "text-foreground/60 hover:text-foreground"}`}>Сар</button>
            <button onClick={() => setPeriod("week")} className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-bold transition-all ${period === "week" ? "bg-card-border text-foreground" : "text-foreground/60 hover:text-foreground"}`}>7 хоног</button>
            <button onClick={() => setPeriod("day")} className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-bold transition-all ${period === "day" ? "bg-card-border text-foreground" : "text-foreground/60 hover:text-foreground"}`}>24 цаг</button>
          </div>
        </div>

        {/* Podium (Top 3) */}
        <div className="flex items-end justify-center gap-2 md:gap-6 pt-12 pb-8 h-64">
          {/* Rank 2 */}
          <div className="flex flex-col items-center w-1/3 max-w-[120px] animate-in slide-in-from-bottom-8 duration-700">
            <div className="w-16 h-16 rounded-full bg-card border-4 border-[#C0C0C0] flex items-center justify-center text-2xl font-bold mb-2 relative z-10 shadow-[0_0_20px_rgba(192,192,192,0.3)]">
              {mockLeaderboard[1].avatar}
              <div className="absolute -bottom-3 bg-[#C0C0C0] text-black text-[10px] font-bold px-2 py-0.5 rounded-full">2</div>
            </div>
            <div className="text-sm font-bold text-center truncate w-full">{mockLeaderboard[1].name}</div>
            <div className="text-xs text-foreground/50">{mockLeaderboard[1].xp} XP</div>
            <div className="w-full h-24 bg-gradient-to-t from-card to-[#C0C0C0]/20 rounded-t-lg mt-2 border-t-2 border-[#C0C0C0]"></div>
          </div>

          {/* Rank 1 */}
          <div className="flex flex-col items-center w-1/3 max-w-[140px] animate-in slide-in-from-bottom-12 duration-500">
            <Crown className="w-8 h-8 text-warning mb-1 drop-shadow-[0_0_10px_rgba(255,209,102,0.8)]" />
            <div className="w-20 h-20 rounded-full bg-card border-4 border-warning flex items-center justify-center text-3xl font-bold mb-2 relative z-10 shadow-[0_0_30px_rgba(255,209,102,0.4)]">
              {mockLeaderboard[0].avatar}
              <div className="absolute -bottom-3 bg-warning text-black text-xs font-bold px-3 py-0.5 rounded-full">1</div>
            </div>
            <div className="text-base font-bold text-center text-warning truncate w-full">{mockLeaderboard[0].name}</div>
            <div className="text-sm text-foreground/80 font-bold">{mockLeaderboard[0].xp} XP</div>
            <div className="w-full h-32 bg-gradient-to-t from-card to-warning/20 rounded-t-lg mt-2 border-t-2 border-warning"></div>
          </div>

          {/* Rank 3 */}
          <div className="flex flex-col items-center w-1/3 max-w-[120px] animate-in slide-in-from-bottom-6 duration-1000">
            <div className="w-14 h-14 rounded-full bg-card border-4 border-[#CD7F32] flex items-center justify-center text-xl font-bold mb-2 relative z-10 shadow-[0_0_20px_rgba(205,127,50,0.3)]">
              {mockLeaderboard[2].avatar}
              <div className="absolute -bottom-2 bg-[#CD7F32] text-black text-[10px] font-bold px-2 py-0.5 rounded-full">3</div>
            </div>
            <div className="text-sm font-bold text-center truncate w-full">{mockLeaderboard[2].name}</div>
            <div className="text-xs text-foreground/50">{mockLeaderboard[2].xp} XP</div>
            <div className="w-full h-20 bg-gradient-to-t from-card to-[#CD7F32]/20 rounded-t-lg mt-2 border-t-2 border-[#CD7F32]"></div>
          </div>
        </div>

        {/* List */}
        <div className="bg-card border border-card-border rounded-3xl overflow-hidden shadow-xl">
          <div className="divide-y divide-card-border/50">
            {mockLeaderboard.slice(3).map((user) => (
              <div key={user.rank} className="flex items-center p-4 hover:bg-card-border/20 transition-colors">
                <div className="w-8 font-bold text-foreground/50 text-center">{user.rank}</div>
                <div className="w-10 h-10 rounded-full bg-background border border-card-border flex items-center justify-center font-bold ml-2 mr-4">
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
              </div>
            ))}
          </div>
        </div>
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
