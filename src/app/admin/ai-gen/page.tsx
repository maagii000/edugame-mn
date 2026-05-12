"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, BrainCircuit, Loader2, Save, FileText, BookOpen } from "lucide-react";
import { textbooks } from "@/lib/platform-data";

interface Question {
  question_text: string;
  type: string;
  difficulty: string;
  options: string[];
  correct_answer: string;
  explanation: string;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Алдаа гарлаа";
}

export default function AiGenPage() {
  const [text, setText] = useState("");
  const [grade, setGrade] = useState("10");
  const [subject, setSubject] = useState("Нийгэм судлал");
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [error, setError] = useState("");

  // Сурах бичиг сонголт
  const [selectedTextbookId, setSelectedTextbookId] = useState("");
  const [selectedChapter, setSelectedChapter] = useState("");

  // Сонгогдсон сурах бичгийн бүлгүүд
  const selectedTextbook = textbooks.find((t) => t.id === selectedTextbookId);
  const chapters = selectedTextbook?.chapters || [];

  // Сурах бичгийг сонгох үед анги, хичээлийг автоматаар тохируулах
  const handleTextbookChange = (textbookId: string) => {
    setSelectedTextbookId(textbookId);
    setSelectedChapter("");

    const tb = textbooks.find((t) => t.id === textbookId);
    if (tb) {
      setGrade(String(tb.grade));
      setSubject(tb.subject);
    }
  };

  // "Энэ хичээлээс асуулт үүсгэх" товч
  const handleGenerateFromTextbook = async () => {
    if (!selectedTextbookId) {
      setError("Эхлээд сурах бичгээ сонгоно уу.");
      return;
    }
    if (!selectedChapter) {
      setError("Бүлгээ сонгоно уу.");
      return;
    }
    if (text.length < 50) {
      setError("Текст хэтэрхий богино байна (хамгийн багадаа 50 тэмдэгт).");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          grade,
          subject,
          textbookName: selectedTextbook?.title || "",
          chapterName: selectedChapter,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Алдаа гарлаа");

      setQuestions(data.questions || []);
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // Хуучин энгийн үүсгэх товч
  const handleGenerateSimple = async () => {
    if (text.length < 50) {
      setError("Текст хэтэрхий богино байна (хамгийн багадаа 50 тэмдэгт).");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          grade,
          subject,
          textbookName: selectedTextbook?.title || "",
          chapterName: selectedChapter || "",
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Алдаа гарлаа");

      setQuestions(data.questions || []);
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground p-8">

      <header className="max-w-5xl mx-auto flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link href="/admin" className="p-2 bg-card border border-card-border rounded-xl hover:bg-card-border transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <BrainCircuit className="w-8 h-8 text-primary" /> AI Асуулт үүсгэх
          </h1>
        </div>
      </header>

      <main className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* Input Form */}
        <div className="bg-card border border-card-border rounded-3xl p-6 shadow-xl">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-accent" /> Сурах бичиг сонгох
          </h2>

          {/* Сурах бичиг сонгогч */}
          <div className="space-y-4 mb-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-1">Сурах бичиг</label>
                <select
                  value={selectedTextbookId}
                  onChange={(e) => handleTextbookChange(e.target.value)}
                  className="w-full bg-background border border-card-border rounded-xl py-3 px-4 focus:border-primary outline-none"
                >
                  <option value="">-- Сонгох --</option>
                  {textbooks.map((tb) => (
                    <option key={tb.id} value={tb.id}>
                      {tb.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-1">Бүлэг / Сэдэв</label>
                <select
                  value={selectedChapter}
                  onChange={(e) => setSelectedChapter(e.target.value)}
                  disabled={!selectedTextbookId}
                  className="w-full bg-background border border-card-border rounded-xl py-3 px-4 focus:border-primary outline-none disabled:opacity-50"
                >
                  <option value="">-- Сонгох --</option>
                  {chapters.map((ch) => (
                    <option key={ch.title} value={ch.title}>
                      {ch.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {selectedChapter && selectedTextbook && (
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 text-sm text-foreground/80">
                <span className="font-bold text-primary">Сонгосон:</span>{' '}
                {selectedTextbook.title} → {selectedChapter}
                {(() => {
                  const ch = selectedTextbook.chapters.find(c => c.title === selectedChapter);
                  return ch ? ` (${ch.topics.join(", ")})` : "";
                })()}
              </div>
            )}
          </div>

          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-accent" /> Хичээлийн мэдээлэл
          </h2>

          <div className="space-y-4 mb-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-1">Анги</label>
                <select
                  value={grade} onChange={(e) => setGrade(e.target.value)}
                  className="w-full bg-background border border-card-border rounded-xl py-3 px-4 focus:border-primary outline-none"
                >
                  {[10, 11, 12].map(g => <option key={g} value={g}>{g}-р анги</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-1">Хичээл</label>
                <select
                  value={subject} onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-background border border-card-border rounded-xl py-3 px-4 focus:border-primary outline-none"
                >
                  <option>Нийгэм судлал</option>
                  <option>Биологи</option>
                  <option>Газар зүй</option>
                  <option>Эрүүл мэнд</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground/80 mb-1">Текст оруулах (PDF-ээс хуулсан)</label>
              <textarea
                value={text} onChange={(e) => setText(e.target.value)}
                className="w-full h-64 bg-background border border-card-border rounded-xl py-3 px-4 focus:border-primary outline-none resize-none"
                placeholder="Энд хичээлийн агуулгыг хуулж тавина уу..."
              />
            </div>

            {error && <p className="text-error text-sm font-medium">{error}</p>}

            {/* Сурах бичгээс асуулт үүсгэх товч */}
            {selectedTextbookId && selectedChapter && (
              <button
                onClick={handleGenerateFromTextbook}
                disabled={loading}
                className="w-full bg-accent text-accent-foreground py-4 rounded-xl font-bold hover:brightness-110 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> Боловсруулж байна...</>
                ) : (
                  <><BookOpen className="w-5 h-5" /> Энэ хичээлээс асуулт үүсгэх</>
                )}
              </button>
            )}

            <button
              onClick={handleGenerateSimple}
              disabled={loading}
              className="w-full bg-primary text-primary-foreground py-4 rounded-xl font-bold hover:brightness-110 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Боловсруулж байна (DeepSeek V4)...</> : "Асуулт үүсгэх"}
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="bg-card border border-card-border rounded-3xl p-6 shadow-xl flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Үүссэн асуултууд</h2>
            {questions.length > 0 && (
              <button className="bg-success text-success-foreground px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:brightness-110 transition-all text-sm">
                <Save className="w-4 h-4" /> Хадгалах
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {questions.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-foreground/40 text-center min-h-[300px]">
                <BrainCircuit className="w-16 h-16 mb-4 opacity-50" />
                <p>Зүүн талд текстээ оруулаад &quot;Асуулт үүсгэх&quot; товчийг дарна уу.</p>
              </div>
            ) : (
              questions.map((q, idx) => (
                <div key={idx} className="bg-background border border-card-border rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-sm font-bold text-primary">Асуулт {idx + 1}</span>
                    <span className="text-xs px-2 py-1 rounded bg-card-border font-medium uppercase">{q.difficulty}</span>
                  </div>
                  <p className="font-semibold mb-3">{q.question_text}</p>
                  <div className="space-y-1 mb-3">
                    {q.options.map((opt, i) => (
                      <div key={i} className={`text-sm p-2 rounded-lg border ${opt === q.correct_answer ? 'bg-success/10 border-success text-success-foreground font-medium' : 'border-card-border'}`}>
                        {opt}
                      </div>
                    ))}
                  </div>
                  <div className="text-xs text-warning bg-warning/10 p-2 rounded-lg border border-warning/20">
                    <span className="font-bold">Тайлбар:</span> {q.explanation}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </main>
    </div>
  );
}
