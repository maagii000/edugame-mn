"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Plus, BookOpen } from "lucide-react";
import { textbooks } from "@/lib/platform-data";

export default function CourseDetailsPage() {
  const { id } = useParams();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [lessons, setLessons] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [chapter, setChapter] = useState("");
  const [topic, setTopic] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Сурах бичиг сонголт
  const [selectedTextbookId, setSelectedTextbookId] = useState("");
  const [selectedChapterTitle, setSelectedChapterTitle] = useState("");

  // Сонгогдсон сурах бичгийн бүлгүүд
  const selectedTextbook = textbooks.find((t) => t.id === selectedTextbookId);
  const chapters = selectedTextbook?.chapters || [];

  const fetchLessons = useCallback(async () => {
    try {
      const res = await fetch(`/api/lessons?courseId=${id}`);
      if (res.ok) {
        const data = await res.json();
        setLessons(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) fetchLessons();
  }, [id, fetchLessons]);

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    setIsSubmitting(true);

    // Хэрэв сурах бичиг болон бүлэг сонгосон бол chapter талбарыг бөглөх
    const chapterValue = selectedChapterTitle || chapter;

    try {
      const res = await fetch("/api/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          course_id: id,
          title,
          chapter: chapterValue,
          topic,
          source_pdf_id: selectedTextbookId || null,
        }),
      });
      if (res.ok) {
        setTitle("");
        setChapter("");
        setTopic("");
        setSelectedTextbookId("");
        setSelectedChapterTitle("");
        fetchLessons();
      } else {
        const err = await res.json();
        alert(err.error || "Алдаа гарлаа");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      <header className="p-4 border-b border-card-border/60 bg-white/85 backdrop-blur sticky top-0 z-20 flex items-center gap-4">
        <Link href="/admin/courses" className="p-2 bg-card border border-card-border rounded-xl hover:bg-card-border transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Хичээлийн дэлгэрэнгүй</h1>
          <p className="text-sm text-foreground/60">Сэдэв нэмэх болон асуултууд үүсгэх</p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 mt-4 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 space-y-6">
          <div className="ui-card p-5">
            <h2 className="font-bold text-xl mb-4">Сэдвүүд (Lessons)</h2>
            {isLoading ? (
              <p className="text-sm text-foreground/60">Уншиж байна...</p>
            ) : lessons.length > 0 ? (
              <div className="space-y-3">
                {lessons.map((lesson) => (
                  <div key={lesson.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-card-border rounded-xl bg-white">
                    <div>
                      <h3 className="font-semibold">{lesson.title}</h3>
                      <p className="text-xs text-foreground/60 mt-1">
                        Бүлэг: {lesson.chapter || "-"} | Сэдэв: {lesson.topic || "-"} | Асуулт: {lesson.questions?.[0]?.count || 0}
                      </p>
                      {lesson.source_pdf_id && (
                        <p className="text-xs text-primary/70 mt-0.5">
                          <BookOpen className="w-3 h-3 inline mr-1" />
                          Сурах бичиг холбогдсон
                        </p>
                      )}
                    </div>
                    <div className="mt-3 sm:mt-0">
                      <Link href={`/admin/ai-gen?lessonId=${lesson.id}`} className="ui-btn-secondary px-3 py-2 text-sm border-primary/20 text-primary hover:bg-primary/5">
                        AI Асуулт үүсгэх
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-foreground/60 bg-secondary/30 p-4 rounded-xl text-center">Сэдэв байхгүй байна.</p>
            )}
          </div>
        </section>

        <aside className="ui-card p-5 h-fit sticky top-24">
          <h2 className="font-bold text-xl mb-4 flex items-center gap-2"><Plus className="w-5 h-5" />Шинэ сэдэв нэмэх</h2>
          <form onSubmit={handleCreateLesson} className="space-y-4">
            <div>
              <label className="block text-sm text-foreground/80 mb-1">Сэдвийн нэр *</label>
              <input required className="ui-input" placeholder="Жнь: Квадрат тэгшитгэл" value={title} onChange={e => setTitle(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm text-foreground/80 mb-1">Сурах бичиг холбох (заавал биш)</label>
              <select
                value={selectedTextbookId}
                onChange={(e) => {
                  setSelectedTextbookId(e.target.value);
                  setSelectedChapterTitle("");
                }}
                className="w-full bg-background border border-card-border rounded-xl py-2.5 px-3 focus:border-primary outline-none"
              >
                <option value="">-- Сонгохгүй --</option>
                {textbooks.map((tb) => (
                  <option key={tb.id} value={tb.id}>
                    {tb.title}
                  </option>
                ))}
              </select>
            </div>
            {selectedTextbook && (
              <div>
                <label className="block text-sm text-foreground/80 mb-1">Сурах бичгийн бүлэг (заавал биш)</label>
                <select
                  value={selectedChapterTitle}
                  onChange={(e) => setSelectedChapterTitle(e.target.value)}
                  className="w-full bg-background border border-card-border rounded-xl py-2.5 px-3 focus:border-primary outline-none"
                >
                  <option value="">-- Сонгохгүй --</option>
                  {chapters.map((ch) => (
                    <option key={ch.title} value={ch.title}>
                      {ch.title}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="block text-sm text-foreground/80 mb-1">Бүлэг (заавал биш)</label>
              <input className="ui-input" placeholder="Жнь: 1-р бүлэг" value={chapter} onChange={e => setChapter(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm text-foreground/80 mb-1">Дэд сэдэв (заавал биш)</label>
              <input className="ui-input" value={topic} onChange={e => setTopic(e.target.value)} />
            </div>
            <button type="submit" disabled={isSubmitting} className="w-full ui-btn-primary mt-2">
              {isSubmitting ? "Нэмж байна..." : "Сэдэв нэмэх"}
            </button>
          </form>
        </aside>
      </main>
    </div>
  );
}
