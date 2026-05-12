"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Gamepad2,
  History,
  BarChart2,
  Trophy,
  Zap,
  Star,
  Play,
  BookOpen,
  Sparkles,
} from "lucide-react";

/** Fake loading delay to demonstrate skeleton states */
const FAKE_DELAY_MS = 1200;

/** Hardcoded stats to use as fallback when no API is ready */
const DEFAULT_STATS = {
  totalScore: 688,
  level: 1,
  streak: 1,
  answeredToday: 1,
  dailyGoal: 10,
  rank: "Шинэхэн",
  rankProgress: 188,
  rankMax: 500,
  stars: 3,
  promo: { current: 0, max: 2 },
};

type Course = {
  id: string;
  title: string;
  subject?: string;
  grade?: string;
  chapter?: string;
  tag?: string;
  tagColor?: string;
};

/** Skeleton loader component for the dashboard */
function DashboardSkeleton() {
  return (
    <div className="ui-surface min-h-screen text-foreground pb-20">
      <header className="flex items-center justify-between p-4 border-b border-card-border/70 bg-white/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="ui-skeleton w-8 h-8 rounded-full" />
          <div className="ui-skeleton w-24 h-4 rounded" />
        </div>
        <div className="hidden md:flex items-center gap-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="ui-skeleton w-24 h-10 rounded-lg" />
          ))}
        </div>
        <div className="ui-skeleton w-10 h-10 rounded-lg" />
      </header>

      <main className="max-w-4xl mx-auto p-4 mt-6 space-y-6">
        {/* Daily goal skeleton */}
        <div className="ui-card p-4 animate-fade-in">
          <div className="flex items-center gap-4">
            <div className="ui-skeleton w-8 h-8 rounded-lg" />
            <div className="space-y-2 flex-1">
              <div className="ui-skeleton w-32 h-4 rounded" />
              <div className="ui-skeleton w-48 h-3 rounded" />
            </div>
          </div>
        </div>

        {/* Quote skeleton */}
        <div className="ui-skeleton h-14 rounded-xl" />

        {/* Stats grid skeleton */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="ui-card p-6 space-y-3">
            <div className="ui-skeleton w-16 h-8 rounded" />
            <div className="ui-skeleton w-20 h-3 rounded" />
          </div>
          <div className="flex items-center justify-center">
            <div className="ui-skeleton w-32 h-32 rounded-full" />
          </div>
          <div className="ui-card p-6 space-y-3">
            <div className="ui-skeleton w-12 h-8 rounded" />
            <div className="ui-skeleton w-16 h-3 rounded" />
          </div>
        </div>

        {/* Progress skeleton */}
        <div className="space-y-3">
          <div className="ui-skeleton w-full h-5 rounded" />
          <div className="ui-skeleton w-full h-2 rounded-full" />
          <div className="ui-skeleton w-full h-5 rounded" />
        </div>

        {/* Lessons skeleton */}
        <div className="ui-skeleton w-24 h-6 rounded mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="ui-card p-5">
              <div className="flex items-center justify-between">
                <div className="space-y-2 flex-1 mr-4">
                  <div className="ui-skeleton w-32 h-3 rounded" />
                  <div className="ui-skeleton w-40 h-5 rounded" />
                  <div className="ui-skeleton w-24 h-3 rounded" />
                </div>
                <div className="ui-skeleton w-12 h-12 rounded-full shrink-0" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

/** Empty state for courses */
function EmptyCoursesState() {
  return (
    <div className="ui-empty col-span-full">
      <BookOpen className="ui-empty-icon" />
      <h3 className="ui-empty-title">Хичээл олдсонгүй</h3>
      <p className="ui-empty-text">
        Одоогоор танд нээлттэй хичээл байхгүй байна. Багш тань хичээл
        нэмэхэд энд харагдах болно.
      </p>
      <Link
        href="/admin/courses"
        className="mt-4 ui-btn-primary text-sm px-5 py-2.5"
      >
        Хичээл нэмэх
      </Link>
    </div>
  );
}

export default function Dashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await fetch("/api/courses");
        if (res.ok) {
          const data = await res.json();
          setCourses(Array.isArray(data) ? data : []);
        } else {
          // API exists but returned error; show empty
          setCourses([]);
        }
      } catch {
        // API not available yet; use empty state
        setCourses([]);
      } finally {
        // Simulate brief loading for skeleton demo
        setTimeout(() => setIsLoading(false), FAKE_DELAY_MS);
      }
    };
    fetchCourses();
  }, []);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const hasCourses = courses.length > 0;

  return (
    <div className="ui-surface min-h-screen text-foreground pb-20">
      {/* Top Navbar */}
      <header className="flex items-center justify-between p-4 border-b border-card-border/70 sticky top-0 bg-white/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <span className="text-accent-foreground font-bold text-xs">
              EG
            </span>
          </div>
          <span className="font-bold text-primary">EduGame</span>
        </div>
        <nav className="hidden md:flex items-center gap-2">
          <Link
            href="/dashboard"
            className="px-4 py-2 border border-primary/50 text-primary rounded-lg flex items-center gap-2 bg-primary/10"
          >
            <Gamepad2 className="w-4 h-4" /> ТОГЛООМ
          </Link>
          <Link
            href="/history"
            className="px-4 py-2 border border-card-border rounded-lg flex items-center gap-2 hover:border-primary/50 transition-colors"
          >
            <History className="w-4 h-4" /> ТҮҮХ
          </Link>
          <Link
            href="/stats"
            className="px-4 py-2 border border-card-border rounded-lg flex items-center gap-2 hover:border-primary/50 transition-colors"
          >
            <BarChart2 className="w-4 h-4 text-success" /> СТАТИСТИК
          </Link>
          <Link
            href="/leaderboard"
            className="px-4 py-2 border border-card-border rounded-lg flex items-center gap-2 hover:border-primary/50 transition-colors"
          >
            <Trophy className="w-4 h-4 text-warning" /> ТОП
          </Link>
        </nav>
        <Link
          href="/settings"
          className="w-10 h-10 border border-card-border rounded-lg flex items-center justify-center hover:border-primary/40 transition-colors"
        >
          <div className="w-4 h-4 bg-foreground/20 rounded-sm"></div>
        </Link>
      </header>

      <main className="max-w-4xl mx-auto p-4 mt-6 space-y-6">
        {/* Daily Goal */}
        <div className="ui-card p-4 flex items-center gap-4 relative overflow-hidden animate-fade-in">
          <div className="absolute left-0 top-0 w-1 h-full bg-primary"></div>
          <Zap className="w-8 h-8 text-primary shrink-0" />
          <div>
            <h3 className="font-bold text-primary">ӨДРИЙН ЗОРИЛТ</h3>
            <p className="text-foreground/60 text-sm">
              {DEFAULT_STATS.answeredToday}/{DEFAULT_STATS.dailyGoal} асуулт
              хариуллаа
            </p>
          </div>
        </div>

        {/* Quote */}
        <div className="bg-white/70 border border-card-border/70 rounded-xl p-4 text-center italic text-primary/80 font-medium animate-fade-in animation-delay-100">
          &ldquo;Буруу хариулт бол хамгийн сайн багш.&rdquo;
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="ui-card p-6 flex flex-col justify-center relative animate-fade-in-up animation-delay-100">
            <div className="text-3xl font-bold text-primary mb-1">
              {DEFAULT_STATS.totalScore}
            </div>
            <div className="text-xs text-foreground/50 tracking-wider font-semibold uppercase">
              Нийт оноо
            </div>
          </div>

          <div className="flex items-center justify-center animate-scale-in animation-delay-200">
            <div className="w-32 h-32 rounded-full border-4 border-primary/20 flex flex-col items-center justify-center relative shadow-lg shadow-primary/20">
              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle
                  cx="60"
                  cy="60"
                  r="56"
                  fill="transparent"
                  stroke="var(--color-accent)"
                  strokeWidth="4"
                  strokeDasharray="351"
                  strokeDashoffset="200"
                  className="translate-x-1 translate-y-1"
                />
              </svg>
              <div className="text-xs text-primary tracking-widest mb-1">
                LVL
              </div>
              <div className="text-4xl font-bold text-primary">
                {DEFAULT_STATS.level}
              </div>
            </div>
          </div>

          <div className="ui-card p-6 flex flex-col justify-center items-end text-right animate-fade-in-up animation-delay-300">
            <div className="text-3xl font-bold mb-1">
              {DEFAULT_STATS.streak}
            </div>
            <div className="text-xs text-foreground/50 tracking-wider font-semibold uppercase flex items-center gap-1">
              STREAK <span className="text-orange-500">&#x1F525;</span>
            </div>
          </div>
        </div>

        {/* Progress Bar Area */}
        <div className="space-y-4 pt-4 animate-fade-in animation-delay-200">
          <div className="flex justify-between text-sm font-semibold">
            <span className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-primary" />{" "}
              {DEFAULT_STATS.rank}
            </span>
            <span className="text-foreground/50">
              {DEFAULT_STATS.rankProgress}/{DEFAULT_STATS.rankMax}
            </span>
          </div>
          <div className="h-2 bg-card-border rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-1000"
              style={{
                width: `${
                  (DEFAULT_STATS.rankProgress / DEFAULT_STATS.rankMax) * 100
                }%`,
              }}
            />
          </div>
          <div className="flex justify-between items-center text-sm pt-2">
            <div className="flex gap-1 items-center">
              <span className="text-foreground/50 mr-2">ОД:</span>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < DEFAULT_STATS.stars
                      ? "text-primary fill-primary"
                      : "text-card-border"
                  }`}
                />
              ))}
            </div>
            <div className="text-primary font-semibold flex items-center gap-2">
              <Trophy className="w-4 h-4" /> PROMO{" "}
              {DEFAULT_STATS.promo.current}/{DEFAULT_STATS.promo.max}
            </div>
          </div>
        </div>

        {/* Available Lessons Grid */}
        <h3 className="font-bold text-xl mt-8 mb-4 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary" /> Хичээлүүд
          {!hasCourses && (
            <Sparkles className="w-4 h-4 text-warning animate-pulse" />
          )}
        </h3>

        {hasCourses ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courses.map((course, index) => (
              <Link
                key={course.id}
                href={`/play/${course.id}`}
                className="ui-card p-5 hover:border-primary/60 transition-all group flex items-center justify-between animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div>
                  <div className="text-xs text-primary font-bold mb-2">
                    {course.subject || "Хичээл"} {course.grade || ""}
                  </div>
                  <h4 className="font-bold text-lg group-hover:text-primary transition-colors">
                    {course.title}
                  </h4>
                  {course.chapter && (
                    <p className="text-sm text-foreground/60 mt-1">
                      {course.chapter}
                    </p>
                  )}
                </div>
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all shrink-0 ml-4">
                  <Play className="w-5 h-5 ml-0.5" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyCoursesState />
        )}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 w-full bg-white border-t border-card-border p-4 flex justify-around z-20">
        <Link
          href="/dashboard"
          className="flex flex-col items-center text-primary"
        >
          <Gamepad2 className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold">ТОГЛООМ</span>
        </Link>
        <Link
          href="/history"
          className="flex flex-col items-center text-foreground/50"
        >
          <History className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold">ТҮҮХ</span>
        </Link>
        <Link
          href="/stats"
          className="flex flex-col items-center text-foreground/50"
        >
          <BarChart2 className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold">СТАТИСТИК</span>
        </Link>
        <Link
          href="/leaderboard"
          className="flex flex-col items-center text-foreground/50"
        >
          <Trophy className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-bold">ТОП</span>
        </Link>
      </nav>
    </div>
  );
}
