"use client";

import { BookOpen, Lightbulb } from "lucide-react";

interface WrongAnswerLearningProps {
  correctAnswer: string;
  explanation: string | null;
}

export default function WrongAnswerLearning({
  correctAnswer,
  explanation,
}: WrongAnswerLearningProps) {
  return (
    <div className="mt-4 space-y-3 animate-fade-in">
      {/* Correct answer in green */}
      <div className="p-4 rounded-2xl border-2 border-success bg-success/5">
        <div className="flex items-center gap-2 mb-2">
          <BookOpen className="w-4 h-4 text-success" />
          <span className="text-sm font-bold text-success uppercase tracking-wide">
            Зөв хариулт
          </span>
        </div>
        <p className="text-lg font-semibold text-success">{correctAnswer}</p>
      </div>

      {/* Explanation */}
      {explanation && (
        <div className="p-4 rounded-2xl border border-card-border bg-card">
          <span className="text-sm font-bold text-foreground/70 uppercase tracking-wide">
            Тайлбар
          </span>
          <p className="mt-1 text-foreground/80">{explanation}</p>
        </div>
      )}

      {/* Tip */}
      <div className="flex items-start gap-2 p-3 rounded-xl bg-warning/5 border border-warning/20">
        <Lightbulb className="w-4 h-4 text-warning shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-warning font-medium">
          Дараагийн удаа энэ асуулттай төстэй асуулт ирэх магадлал өндөр
        </p>
      </div>
    </div>
  );
}
