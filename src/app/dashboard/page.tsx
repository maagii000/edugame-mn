import Link from "next/link";
import { Gamepad2, History, BarChart2, Trophy, Zap, Star, Play } from "lucide-react";

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      {/* Top Navbar */}
      <header className="flex items-center justify-between p-4 border-b border-card-border/50 sticky top-0 bg-background/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
            <span className="text-accent-foreground font-bold text-xs">ID</span>
          </div>
          <span className="font-bold text-accent">DEVELOPER</span>
        </div>
        <nav className="hidden md:flex items-center gap-2">
          <Link href="/dashboard" className="px-4 py-2 border border-accent text-accent rounded-lg flex items-center gap-2 bg-accent/10">
            <Gamepad2 className="w-4 h-4" /> ТОГЛООМ
          </Link>
          <Link href="/history" className="px-4 py-2 border border-card-border rounded-lg flex items-center gap-2 hover:border-accent/50 transition-colors">
            <History className="w-4 h-4" /> ТҮҮХ
          </Link>
          <Link href="/stats" className="px-4 py-2 border border-card-border rounded-lg flex items-center gap-2 hover:border-accent/50 transition-colors">
            <BarChart2 className="w-4 h-4 text-success" /> СТАТИСТИК
          </Link>
          <Link href="/leaderboard" className="px-4 py-2 border border-card-border rounded-lg flex items-center gap-2 hover:border-accent/50 transition-colors">
            <Trophy className="w-4 h-4 text-warning" /> ТОП
          </Link>
        </nav>
        <div className="w-10 h-10 border border-card-border rounded-lg flex items-center justify-center">
          <div className="w-4 h-4 bg-foreground/20 rounded-sm"></div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 mt-6 space-y-6">
        
        {/* Daily Goal */}
        <div className="bg-card/40 border border-card-border rounded-2xl p-4 flex items-center gap-4 relative overflow-hidden">
          <div className="absolute left-0 top-0 w-1 h-full bg-primary"></div>
          <Zap className="w-8 h-8 text-primary shrink-0" />
          <div>
            <h3 className="font-bold text-primary">ӨДРИЙН ЗОРИЛТ</h3>
            <p className="text-foreground/60 text-sm">1/10 асуулт хариуллаа</p>
          </div>
        </div>

        {/* Quote */}
        <div className="bg-card/20 border border-card-border/50 rounded-xl p-4 text-center italic text-accent/80 font-medium">
          "Буруу хариулт бол хамгийн сайн багш."
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="bg-card/40 border border-card-border rounded-2xl p-6 flex flex-col justify-center relative">
            <div className="text-3xl font-bold text-accent mb-1">688</div>
            <div className="text-xs text-foreground/50 tracking-wider font-semibold uppercase">Нийт оноо</div>
          </div>
          
          <div className="flex items-center justify-center">
            <div className="w-32 h-32 rounded-full border-4 border-accent/20 flex flex-col items-center justify-center relative shadow-[0_0_30px_rgba(255,183,3,0.15)]">
              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle cx="60" cy="60" r="56" fill="transparent" stroke="var(--color-accent)" strokeWidth="4" strokeDasharray="351" strokeDashoffset="200" className="translate-x-1 translate-y-1" />
              </svg>
              <div className="text-xs text-accent tracking-widest mb-1">LVL</div>
              <div className="text-4xl font-bold text-accent">1</div>
            </div>
          </div>

          <div className="bg-card/40 border border-card-border rounded-2xl p-6 flex flex-col justify-center items-end text-right">
            <div className="text-3xl font-bold mb-1">1</div>
            <div className="text-xs text-foreground/50 tracking-wider font-semibold uppercase flex items-center gap-1">
              STREAK <span className="text-orange-500">🔥</span>
            </div>
          </div>
        </div>

        {/* Progress Bar Area */}
        <div className="space-y-4 pt-4">
          <div className="flex justify-between text-sm font-semibold">
            <span className="flex items-center gap-2"><Trophy className="w-4 h-4 text-primary" /> Шинэхэн</span>
            <span className="text-foreground/50">188/500</span>
          </div>
          <div className="h-2 bg-card-border rounded-full overflow-hidden">
            <div className="h-full bg-accent w-1/3"></div>
          </div>
          <div className="flex justify-between items-center text-sm pt-2">
            <div className="flex gap-1 items-center">
              <span className="text-foreground/50 mr-2">ОД:</span>
              <Star className="w-4 h-4 text-accent fill-accent" />
              <Star className="w-4 h-4 text-accent fill-accent" />
              <Star className="w-4 h-4 text-accent fill-accent" />
            </div>
            <div className="text-primary font-bold flex items-center gap-2">
              <Trophy className="w-4 h-4" /> PROMO 0/2
            </div>
          </div>
        </div>

        {/* Available Lessons Grid */}
        <h3 className="font-bold text-xl mt-8 mb-4">Хичээлүүд</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <Link href="/play/lesson-1" className="bg-card border border-card-border rounded-2xl p-5 hover:border-accent transition-all group flex items-center justify-between">
            <div>
              <div className="text-xs text-primary font-bold mb-2">НИЙГЭМ СУДЛАЛ 10-Р АНГИ</div>
              <h4 className="font-bold text-lg group-hover:text-accent transition-colors">Улс төр ба эрх зүй</h4>
              <p className="text-sm text-foreground/60 mt-1">1-р бүлэг</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all">
              <Play className="w-5 h-5 ml-1" />
            </div>
          </Link>

          <Link href="/play/lesson-2" className="bg-card border border-card-border rounded-2xl p-5 hover:border-accent transition-all group flex items-center justify-between">
            <div>
              <div className="text-xs text-success font-bold mb-2">БИОЛОГИ 11-Р АНГИ</div>
              <h4 className="font-bold text-lg group-hover:text-accent transition-colors">Эсийн бүтэц</h4>
              <p className="text-sm text-foreground/60 mt-1">2-р бүлэг</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-success/20 flex items-center justify-center text-success group-hover:bg-success group-hover:text-success-foreground transition-all">
              <Play className="w-5 h-5 ml-1" />
            </div>
          </Link>

        </div>

      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 w-full bg-card border-t border-card-border p-4 flex justify-around">
        <Link href="/dashboard" className="flex flex-col items-center text-accent">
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
        <Link href="/leaderboard" className="flex flex-col items-center text-foreground/50">
          <Trophy className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold">ТОП</span>
        </Link>
      </nav>
    </div>
  );
}
