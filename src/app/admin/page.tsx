import Link from "next/link";
import {
  BookOpen,
  Users,
  PlusCircle,
  Settings,
  LayoutDashboard,
  BrainCircuit,
  Upload,
  ArrowLeft,
} from "lucide-react";

/**
 * Admin Dashboard
 *
 * Зөвхөн багш/админ эрхтэй хэрэглэгчид хандах боломжтой.
 * Хаалттай хуудас - URL-ээр шууд оролдсон хэрэглэгчдэд access warning харуулна.
 * Production дээр middleware эсвэл Supabase RLS-ээр хамгаалах шаардлагатай.
 */
export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r border-card-border hidden md:flex flex-col p-4">
        <div className="flex items-center gap-2 mb-8 p-2">
          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-accent-foreground font-bold">
            Б
          </div>
          <span className="font-bold text-lg text-accent">
            Багшийн Удирдлага
          </span>
        </div>

        <nav className="flex-1 space-y-2">
          <Link
            href="/admin"
            className="flex items-center gap-3 p-3 rounded-xl bg-accent/10 text-accent font-medium border border-accent/20"
          >
            <LayoutDashboard className="w-5 h-5" /> Хянах самбар
          </Link>
          <Link
            href="/admin/courses"
            className="flex items-center gap-3 p-3 rounded-xl hover:bg-card-border/50 font-medium transition-colors"
          >
            <BookOpen className="w-5 h-5 text-primary" /> Хичээлүүд
          </Link>
          <Link
            href="/admin/students"
            className="flex items-center gap-3 p-3 rounded-xl hover:bg-card-border/50 font-medium transition-colors"
          >
            <Users className="w-5 h-5 text-success" /> Сурагчид
          </Link>
          <Link
            href="/admin/ai-gen"
            className="flex items-center gap-3 p-3 rounded-xl hover:bg-card-border/50 font-medium transition-colors"
          >
            <BrainCircuit className="w-5 h-5 text-warning" /> AI Асуулт
            үүсгэх
          </Link>
        </nav>

        <div className="pt-4 border-t border-card-border">
          <Link
            href="/settings"
            className="flex items-center gap-3 p-3 rounded-xl hover:bg-card-border/50 font-medium transition-colors"
          >
            <Settings className="w-5 h-5 text-foreground/50" /> Тохиргоо
          </Link>
          <Link
            href="/dashboard"
            className="flex items-center gap-3 p-3 rounded-xl hover:bg-card-border/50 font-medium transition-colors mt-1"
          >
            <ArrowLeft className="w-5 h-5 text-foreground/50" /> Хэрэглэгчийн
            хуудас
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {/* Access Warning for non-teachers */}
        <div className="mb-6 p-4 rounded-2xl border border-warning/30 bg-warning/5">
          <p className="text-sm text-warning font-medium">
            Анхаар: Энэ хэсэг нь зөвхөн багш/админ эрхтэй хэрэглэгчдэд
            зориулагдсан. Хэрэв та сурагч бол{" "}
            <Link href="/dashboard" className="underline font-bold">
              хянах самбар
            </Link>
            руу буцах эсвэл дээрх &quot;Хэрэглэгчийн хуудас&quot;
            холбоосыг дарна уу.
          </p>
        </div>

        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">
              Сайн байна уу, Багш аа!
            </h1>
            <p className="text-foreground/60 mt-1">
              Өнөөдөр ямар хичээл бэлдэх вэ?
            </p>
          </div>
          <button className="bg-accent text-accent-foreground px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:brightness-110 transition-all">
            <PlusCircle className="w-5 h-5" /> Шинэ хичээл
          </button>
        </header>

        {/* Quick Actions / AI Upload */}
        <div className="bg-card border border-primary/30 rounded-3xl p-8 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>

          <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 justify-between">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 mb-2">
                <BrainCircuit className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-bold text-primary">
                  AI-р асуулт үүсгэх
                </h2>
              </div>
              <p className="text-foreground/80 mb-6">
                PDF ном оруулах эсвэл текст хуулж тавиад DeepSeek V4-р
                автоматаар асуулт, хариулт үүсгүүлнэ үү.
              </p>

              <Link
                href="/admin/ai-gen"
                className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-bold flex items-center w-max gap-2 hover:brightness-110 transition-all shadow-lg shadow-primary/20"
              >
                <Upload className="w-5 h-5" /> PDF оруулах
              </Link>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-card border border-card-border rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary/20 rounded-lg text-primary">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-foreground/80">
                Нийт хичээл
              </h3>
            </div>
            <div className="text-4xl font-bold mt-4">12</div>
          </div>
          <div className="bg-card border border-card-border rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-success/20 rounded-lg text-success">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-foreground/80">Сурагчид</h3>
            </div>
            <div className="text-4xl font-bold mt-4">156</div>
          </div>
          <div className="bg-card border border-card-border rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-accent/20 rounded-lg text-accent">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-foreground/80">
                AI үүсгэсэн асуулт
              </h3>
            </div>
            <div className="text-4xl font-bold mt-4">482</div>
          </div>
        </div>

        {/* Recent Courses */}
        <h3 className="font-bold text-xl mb-4">
          Сүүлийн үүсгэсэн хичээлүүд
        </h3>
        <div className="bg-card border border-card-border rounded-2xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-card-border/30 text-sm text-foreground/60">
              <tr>
                <th className="p-4 font-medium">Хичээлийн нэр</th>
                <th className="p-4 font-medium">Бүлэг / Сэдэв</th>
                <th className="p-4 font-medium">Асуултын тоо</th>
                <th className="p-4 font-medium">Огноо</th>
                <th className="p-4 font-medium text-right">Үйлдэл</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-card-border/50 text-sm">
              <tr className="hover:bg-card-border/20 transition-colors">
                <td className="p-4 font-semibold text-primary">
                  Нийгэм Судлал (10-р анги)
                </td>
                <td className="p-4 text-foreground/80">
                  Улс төр ба эрх зүй
                </td>
                <td className="p-4">25 асуулт</td>
                <td className="p-4 text-foreground/60">2026-05-08</td>
                <td className="p-4 text-right">
                  <button className="text-accent hover:underline font-medium">
                    Засах
                  </button>
                </td>
              </tr>
              <tr className="hover:bg-card-border/20 transition-colors">
                <td className="p-4 font-semibold text-success">
                  Биологи (11-р анги)
                </td>
                <td className="p-4 text-foreground/80">Эсийн бүтэц</td>
                <td className="p-4">40 асуулт</td>
                <td className="p-4 text-foreground/60">2026-05-07</td>
                <td className="p-4 text-right">
                  <button className="text-accent hover:underline font-medium">
                    Засах
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
