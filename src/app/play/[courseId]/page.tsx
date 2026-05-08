"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Timer, ArrowLeft } from "lucide-react";

export default function PlaySession() {
  const [timeLeft, setTimeLeft] = useState(25);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

  // Timer logic
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center p-4">
      
      {/* Header */}
      <div className="w-full max-w-2xl flex items-center justify-between py-4 mb-4">
        <Link href="/dashboard" className="p-2 bg-card border border-card-border rounded-xl hover:bg-card-border transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="font-bold text-accent">ID DEVELOPER</div>
      </div>

      <div className="w-full max-w-2xl bg-card border border-card-border rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        
        {/* Progress and Timer */}
        <div className="flex items-center gap-4 mb-8 bg-background p-3 rounded-2xl border border-card-border">
          <Timer className="w-5 h-5 text-primary shrink-0 animate-pulse" />
          <div className="h-2 flex-1 bg-card-border rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#06D6A0] transition-all duration-1000 ease-linear" 
              style={{ width: `${(timeLeft / 30) * 100}%` }}
            ></div>
          </div>
          <div className="text-xl font-bold text-accent w-8 text-right">{timeLeft}</div>
        </div>

        {/* Question Info */}
        <div className="mb-6 space-y-3">
          <div className="text-sm font-semibold text-foreground/50">Асуулт #34</div>
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full border border-primary text-primary text-xs font-bold tracking-wider">ХЯЛБАР</span>
            <span className="px-3 py-1 rounded-full border border-primary text-primary text-xs font-bold tracking-wider">MC</span>
            <span className="px-3 py-1 rounded-full border border-[#D97706] text-[#D97706] text-xs font-bold tracking-wider">1 БҮЛЭГ / 2-Р ЗҮЙЛ</span>
          </div>
        </div>

        {/* Question Text */}
        <h2 className="text-xl sm:text-2xl font-bold mb-8 leading-snug">
          Монгол Улсын нутаг дэвсгэр ямар нэгжид хуваагддаг вэ? <br/>
          <span className="text-foreground/70 text-lg sm:text-xl font-medium mt-2 block">(2-р зүйл)</span>
        </h2>

        {/* Options */}
        <div className="space-y-3">
          {[
            "А. Аймаг болон бүс нутагт",
            "Б. Улс төрийн болон эдийн засгийн нэгжид",
            "В. Зөвхөн засаг захиргааны нэгжид",
            "Г. Тусгай захиргааны нэгжид"
          ].map((option, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedAnswer(idx)}
              className={`w-full text-left p-4 sm:p-5 rounded-2xl border-2 transition-all ${
                selectedAnswer === idx 
                  ? "border-primary bg-primary/10 shadow-[0_0_15px_rgba(157,78,221,0.2)]" 
                  : "border-card-border bg-background hover:border-primary/50"
              }`}
            >
              <span className="text-lg font-medium">{option}</span>
            </button>
          ))}
        </div>

        {/* Action Button (Appears only when selected) */}
        {selectedAnswer !== null && (
          <div className="mt-8 animate-in slide-in-from-bottom-4 fade-in flex justify-end">
            <button className="bg-primary text-primary-foreground px-8 py-3 rounded-xl font-bold text-lg hover:brightness-110 transition-all shadow-lg shadow-primary/30">
              Баталгаажуулах
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
