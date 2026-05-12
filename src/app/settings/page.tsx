import Link from "next/link";
import { ArrowLeft, KeyRound, Lock, UserCog } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="p-4 border-b border-card-border/60 bg-white/85 backdrop-blur sticky top-0 z-20 flex items-center gap-4">
        <Link href="/dashboard" className="p-2 bg-card border border-card-border rounded-xl hover:bg-card-border transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Тохиргоо</h1>
          <p className="text-sm text-foreground/60">Профайл, нууцлал, AI түлхүүрийн хамгаалалт</p>
        </div>
      </header>

      <main className="max-w-3xl mx-auto p-4 mt-4 space-y-4">
        {[
          { title: "Профайл", text: "Овог нэр, сургууль, анги бүлгийн мэдээллийг баталгаажуулна.", icon: UserCog },
          { title: "Нууцлал", text: "Шалгалтын горимд copy болон screenshot эсэргүүцэх тохиргоог багш асаана.", icon: Lock },
          { title: "AI түлхүүр", text: "DeepSeek болон Gemini түлхүүрүүд зөвхөн server-side environment-д хадгалагдана.", icon: KeyRound },
        ].map((item) => (
          <section key={item.title} className="ui-card p-5 flex gap-4">
            <item.icon className="w-6 h-6 text-primary shrink-0" />
            <div>
              <h2 className="font-bold">{item.title}</h2>
              <p className="text-sm text-foreground/65 mt-1">{item.text}</p>
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}
