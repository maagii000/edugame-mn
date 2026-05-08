"use client";

import { useState } from "react";
import Link from "next/link";
import { Gamepad2, UserCircle2, GraduationCap, ShieldCheck, ArrowRight, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<"student" | "teacher" | "supervisor">("student");
  const [phone, setPhone] = useState("");
  const router = useRouter();

  const handleNext = () => setStep(s => Math.min(s + 1, 4));
  const handlePrev = () => setStep(s => Math.max(s - 1, 1));
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-xl bg-card p-8 rounded-3xl border border-card-border shadow-2xl relative overflow-hidden">
        
        {/* Progress bar */}
        <div className="absolute top-0 left-0 w-full h-1 bg-background">
          <div className="h-full bg-accent transition-all duration-300" style={{ width: `${(step / 4) * 100}%` }} />
        </div>

        <div className="flex flex-col items-center mb-8 pt-4">
          <div className="w-16 h-16 rounded-full bg-background border border-accent flex items-center justify-center mb-4">
            <Gamepad2 className="w-8 h-8 text-accent" />
          </div>
          <h2 className="text-3xl font-bold text-foreground">Шинээр бүртгүүлэх</h2>
          <p className="text-foreground/60 mt-2 text-center">Алхам {step} / 4</p>
        </div>

        <form onSubmit={step === 4 ? handleSubmit : (e) => { e.preventDefault(); handleNext(); }} className="space-y-6">
          
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
              <h3 className="text-lg font-medium text-center mb-4">Та хэн бэ?</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button type="button" onClick={() => setRole("student")} className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-3 transition-colors ${role === "student" ? "border-accent bg-accent/10" : "border-card-border hover:border-accent/50 bg-background"}`}>
                  <UserCircle2 className={`w-8 h-8 ${role === "student" ? "text-accent" : "text-foreground/60"}`} />
                  <span className="font-semibold">Сурагч</span>
                </button>
                <button type="button" onClick={() => setRole("teacher")} className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-3 transition-colors ${role === "teacher" ? "border-accent bg-accent/10" : "border-card-border hover:border-accent/50 bg-background"}`}>
                  <GraduationCap className={`w-8 h-8 ${role === "teacher" ? "text-accent" : "text-foreground/60"}`} />
                  <span className="font-semibold">Багш</span>
                </button>
                <button type="button" onClick={() => setRole("supervisor")} className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-3 transition-colors ${role === "supervisor" ? "border-accent bg-accent/10" : "border-card-border hover:border-accent/50 bg-background"}`}>
                  <ShieldCheck className={`w-8 h-8 ${role === "supervisor" ? "text-accent" : "text-foreground/60"}`} />
                  <span className="font-semibold">Хянагч</span>
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
              <h3 className="text-lg font-medium text-center mb-4">Байршил сонгох</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-foreground/80 mb-1">Улс</label>
                  <select className="w-full bg-background border border-card-border rounded-xl py-3 px-4 focus:border-accent outline-none">
                    <option>Монгол Улс</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-foreground/80 mb-1">Аймаг / Хот</label>
                  <select className="w-full bg-background border border-card-border rounded-xl py-3 px-4 focus:border-accent outline-none">
                    <option>Улаанбаатар</option>
                    <option>Дархан-Уул</option>
                    <option>Орхон</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-foreground/80 mb-1">Дүүрэг / Сум</label>
                  <select className="w-full bg-background border border-card-border rounded-xl py-3 px-4 focus:border-accent outline-none">
                    <option>Сүхбаатар</option>
                    <option>Чингэлтэй</option>
                    <option>Баянзүрх</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
              <h3 className="text-lg font-medium text-center mb-4">Сургуулийн мэдээлэл</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-foreground/80 mb-1">Сургууль</label>
                  <select className="w-full bg-background border border-card-border rounded-xl py-3 px-4 focus:border-accent outline-none">
                    <option>1-р сургууль</option>
                    <option>11-р сургууль</option>
                    <option>21-р сургууль</option>
                  </select>
                </div>
                {role === "student" && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-foreground/80 mb-1">Анги (1-12)</label>
                      <input type="number" min="1" max="12" className="w-full bg-background border border-card-border rounded-xl py-3 px-4 focus:border-accent outline-none" placeholder="10" />
                    </div>
                    <div>
                      <label className="block text-sm text-foreground/80 mb-1">Бүлэг (а-з)</label>
                      <input type="text" maxLength={1} className="w-full bg-background border border-card-border rounded-xl py-3 px-4 focus:border-accent outline-none uppercase" placeholder="А" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
              <h3 className="text-lg font-medium text-center mb-4">Хувийн мэдээлэл</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-foreground/80 mb-1">Овог</label>
                    <input type="text" className="w-full bg-background border border-card-border rounded-xl py-3 px-4 focus:border-accent outline-none" required />
                  </div>
                  <div>
                    <label className="block text-sm text-foreground/80 mb-1">Нэр</label>
                    <input type="text" className="w-full bg-background border border-card-border rounded-xl py-3 px-4 focus:border-accent outline-none" required />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-foreground/80 mb-1">Утасны дугаар</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/50 font-bold">+976</span>
                    <input 
                      type="tel" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 8))}
                      className="w-full bg-background border border-card-border rounded-xl py-3 pl-16 pr-4 focus:border-accent outline-none"
                      placeholder="88xxxxxx"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            {step > 1 && (
              <button type="button" onClick={handlePrev} className="px-4 py-3 bg-background border border-card-border rounded-xl hover:bg-card-border transition-colors">
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <button type="submit" className="flex-1 bg-accent text-accent-foreground py-3 rounded-xl font-bold hover:brightness-110 transition-all flex items-center justify-center gap-2">
              {step === 4 ? "Бүртгэл үүсгэх" : "Дараах"} {step < 4 && <ArrowRight className="w-5 h-5" />}
            </button>
          </div>

        </form>

        <p className="text-center text-sm text-foreground/60 mt-8">
          Бүртгэлтэй юу? <Link href="/login" className="text-accent font-semibold hover:underline">Нэвтрэх</Link>
        </p>

      </div>
    </div>
  );
}
