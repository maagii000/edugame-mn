"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, FileText, Plus, AlertCircle, Loader2 } from "lucide-react";
import { textbookFiles } from "@/lib/platform-data";

export default function AdminCoursesPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [courses, setCourses] = useState<any[]>([]);
  const [subject, setSubject] = useState("");
  const [grade, setGrade] = useState("10");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setError(null);
      const res = await fetch("/api/courses");
      if (res.ok) {
        const data = await res.json();
        setCourses(Array.isArray(data) ? data : []);
      } else {
        setError("Хичээлийн жагсаалтыг татахад алдаа гарлаа.");
      }
    } catch (err) {
      console.error("Failed to fetch courses", err);
      setError("Серверт холбогдоход алдаа гарлаа.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !grade || !title) return;
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, grade: parseInt(grade), title, description }),
      });
      if (res.ok) {
        setSubject("");
        setTitle("");
        setDescription("");
        fetchCourses();
      } else {
        const err = await res.json();
        setError(err.error || "Алдаа гарлаа");
      }
    } catch (err) {
      console.error(err);
      setError("Серверт холбогдоход алдаа гарлаа.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      <header className="p-4 border-b border-card-border/60 bg-white/85 backdrop-blur sticky top-0 z-20 flex items-center gap-4 flex-wrap">
        <Link href="/admin" className="p-2 bg-card border border-card-border rounded-xl hover:bg-card-border transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">Хичээлүүд</h1>
          <p className="text-sm text-foreground/60">Багш өөрийн хичээл, бүлэг, материал, AI асуултаа удирдана</p>
        </div>
        <Link href="/dashboard" className="text-xs ui-link text-foreground/50 hover:text-foreground">
          Хэрэглэгчийн хуудас &rarr;
        </Link>
      </header>

      {/* Access Warning */}
      <div className="max-w-5xl mx-auto mt-2 px-4">
        <div className="p-3 rounded-xl border border-warning/30 bg-warning/5 text-xs text-warning">
          Зөвхөн багш/админ эрхтэй хэрэглэгчдэд зориулагдсан.
        </div>
      </div>

      <main className="max-w-5xl mx-auto p-4 mt-2 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 space-y-6">
          <div className="ui-card p-5">
            <h2 className="font-bold text-xl mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" /> Миний хичээлүүд
            </h2>

            {error && (
              <div className="mb-4 px-3 py-2 rounded-xl border border-error/30 bg-error/5 text-error text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" /> {error}
              </div>
            )}

            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="ui-skeleton h-20 rounded-xl" />
                ))}
              </div>
            ) : courses.length > 0 ? (
              <div className="space-y-3">
                {courses.map((course) => (
                  <div key={course.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-card-border rounded-xl bg-white hover:border-primary/30 transition-colors">
                    <div>
                      <h3 className="font-semibold text-lg">{course.title}</h3>
                      <p className="text-sm text-foreground/60">{course.grade}-р анги • {course.subject}</p>
                    </div>
                    <div className="mt-3 sm:mt-0 flex gap-2">
                      <Link href={`/admin/courses/${course.id}`} className="ui-btn-secondary px-4 py-2 text-sm">Дэлгэрэнгүй</Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="ui-empty">
                <BookOpen className="ui-empty-icon" />
                <h3 className="ui-empty-title">Хичээл байхгүй</h3>
                <p className="ui-empty-text">
                  Танд үүсгэсэн хичээл одоогоор алга байна. Баруун талын формаар шинэ хичээл үүсгэнэ үү.
                </p>
              </div>
            )}
          </div>

          <div className="ui-card p-5">
            <h2 className="font-bold text-xl mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-accent" /> Нээлттэй PDF материалууд
            </h2>
            {textbookFiles.length > 0 ? (
              <div className="space-y-3">
                {textbookFiles.map((book) => (
                  <div key={book} className="flex items-center justify-between p-3 border border-card-border rounded-xl bg-white">
                    <span className="font-semibold">{book}</span>
                    <Link href="/admin/ai-gen" className="text-sm ui-link">AI асуулт үүсгэх</Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="ui-empty">
                <p className="ui-empty-text">PDF материал байхгүй байна.</p>
              </div>
            )}
          </div>
        </section>

        <aside className="ui-card p-5 h-fit sticky top-24">
          <h2 className="font-bold text-xl mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5" /> Шинэ хичээл үүсгэх
          </h2>
          <form onSubmit={handleCreateCourse} className="space-y-4">
            <div>
              <label className="block text-sm text-foreground/80 mb-1">Хичээлийн нэр</label>
              <input required className="ui-input" placeholder="Жнь: Математик, Нийгэм" value={subject} onChange={e => setSubject(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm text-foreground/80 mb-1">Анги</label>
              <select className="ui-select" value={grade} onChange={e => setGrade(e.target.value)}>
                {[12,11,10,9,8,7,6,5,4,3,2,1].map(g => (
                  <option key={g} value={g}>{g}-р анги</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-foreground/80 mb-1">Сэдэв/Гарчиг</label>
              <input required className="ui-input" placeholder="Жнь: 1-р бүлэг: Тригонометр" value={title} onChange={e => setTitle(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm text-foreground/80 mb-1">Тайлбар (заавал биш)</label>
              <textarea className="ui-input min-h-[80px]" placeholder="Товч тайлбар" value={description} onChange={e => setDescription(e.target.value)} />
            </div>
            <button type="submit" disabled={isSubmitting} className="w-full ui-btn-primary mt-2">
              {isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Үүсгэж байна...</> : "Хичээл үүсгэх"}
            </button>
          </form>
        </aside>
      </main>
    </div>
  );
}
