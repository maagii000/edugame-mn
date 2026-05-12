"use client";

import { useState, useEffect, useCallback, Component, ReactNode } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Timer, ArrowLeft, ShieldAlert, Loader2, AlertCircle, RefreshCw, Home } from "lucide-react";
import WrongAnswerLearning from "@/components/WrongAnswerLearning";

interface Question {
  id: number;
  lesson_id: number;
  question_text: string;
  options: string[];
  correct_answer: string;
  difficulty: string;
  time_limit_seconds: number;
  explanation: string | null;
  type: string;
  created_at: string;
}

// ===== Error Boundary Component =====
type ErrorBoundaryProps = { children: ReactNode; fallback?: ReactNode };
type ErrorBoundaryState = { hasError: boolean; error: Error | null };

class PlayErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="ui-error-boundary">
            <div className="ui-error-card">
              <AlertCircle className="w-16 h-16 text-error mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Тоглолтын үед алдаа гарлаа</h2>
              <p className="text-foreground/60 mb-6 text-sm">
                Системд гэнэтийн алдаа гарлаа. Дахин оролдоно уу.
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => window.location.reload()}
                  className="ui-btn-primary px-5 py-2.5"
                >
                  <RefreshCw className="w-4 h-4" /> Дахин ачаалах
                </button>
                <Link href="/dashboard" className="ui-btn-secondary px-5 py-2.5">
                  <Home className="w-4 h-4" /> Буцах
                </Link>
              </div>
              {process.env.NODE_ENV === "development" && (
                <details className="mt-4 text-left text-xs text-foreground/50">
                  <summary className="cursor-pointer">Алдааны мэдээлэл</summary>
                  <pre className="mt-2 p-2 bg-error/5 rounded-lg overflow-auto max-h-32">
                    {this.state.error?.message}
                    {"\n"}
                    {this.state.error?.stack}
                  </pre>
                </details>
              )}
            </div>
          </div>
        )
      );
    }
    return this.props.children;
  }
}

// ===== Loading Skeleton =====
function PlaySkeleton() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center p-4">
      <div className="w-full max-w-2xl flex items-center justify-between py-4 mb-4">
        <div className="ui-skeleton w-10 h-10 rounded-xl" />
        <div className="ui-skeleton w-28 h-6 rounded-full" />
      </div>
      <div className="w-full max-w-2xl bg-card border border-card-border rounded-3xl p-6 sm:p-8 shadow-2xl animate-fade-in">
        <div className="ui-skeleton h-14 rounded-2xl mb-8" />
        <div className="ui-skeleton w-32 h-4 rounded mb-6" />
        <div className="space-y-3 mb-8">
          <div className="ui-skeleton w-full h-6 rounded" />
          <div className="ui-skeleton w-3/4 h-6 rounded" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="ui-skeleton h-16 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

// ===== Session ID helpers =====
function getOrCreateSessionId(courseId: string): string {
  try {
    const storageKey = `eg_session_${courseId}`;
    const existing = localStorage.getItem(storageKey);
    if (existing) return existing;
    const newId = `session-${courseId}-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
    localStorage.setItem(storageKey, newId);
    return newId;
  } catch {
    return `session-${courseId}-${Date.now()}`;
  }
}

function clearSessionId(courseId: string): void {
  try {
    localStorage.removeItem(`eg_session_${courseId}`);
  } catch {}
}

// ===== Main Game Content =====
function PlaySessionContent() {
  const { courseId } = useParams();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [correctAnswer, setCorrectAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [xp, setXp] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [textInputValue, setTextInputValue] = useState("");

  const courseIdStr = typeof courseId === "string" ? courseId : "";

  // Secure Exam Mode
  useEffect(() => {
    if (isFinished) return;

    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    const handleCopy = (e: ClipboardEvent) => e.preventDefault();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && (e.key === "c" || e.key === "v")) {
        e.preventDefault();
      }
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        setError("Анхааруулга: Цонхноос гарахыг хориглоно! Дахин давтагдвал тоглолт зогсоно.");
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("copy", handleCopy);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isFinished]);

  // Fetch Questions
  useEffect(() => {
    if (!courseIdStr) return;

    const initGame = async () => {
      try {
        setPageLoading(true);
        setError(null);

        // Create/reuse session ID
        const sid = getOrCreateSessionId(courseIdStr);
        setSessionId(sid);

        // Try to start a session via API
        try {
          await fetch("/api/games/start", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ course_id: courseIdStr, session_id: sid }),
          });
        } catch {
          // API not available yet; continue with local state
        }

        // Fetch lessons for the course
        const lessonsRes = await fetch(`/api/lessons?courseId=${courseIdStr}`);
        if (!lessonsRes.ok) {
          throw new Error("Хичээлийн мэдээллийг татахад алдаа гарлаа.");
        }
        const lessons = await lessonsRes.json();

        if (!Array.isArray(lessons) || lessons.length === 0) {
          setError("Энэ хичээлд одоогоор сэдэв байхгүй байна.");
          setPageLoading(false);
          return;
        }

        let allQuestions: Question[] = [];
        for (const lesson of lessons) {
          try {
            const qRes = await fetch(`/api/questions?lessonId=${lesson.id}`);
            if (qRes.ok) {
              const qs = await qRes.json();
              if (Array.isArray(qs)) {
                allQuestions = [...allQuestions, ...qs];
              }
            }
          } catch {
            // Skip failed lesson questions
          }
        }

        if (allQuestions.length === 0) {
          setError("Энэ хичээлд одоогоор асуулт алга байна. Багш тань асуулт нэмэхэд тоглох боломжтой.");
          setPageLoading(false);
          return;
        }

        setQuestions(allQuestions);
        setTimeLeft(allQuestions[0].time_limit_seconds || 30);
      } catch (err) {
        console.error("Play page init error:", err);
        setError("Ачаалахад алдаа гарлаа. Дахин оролдоно уу.");
      } finally {
        setPageLoading(false);
      }
    };
    initGame();
  }, [courseIdStr]);

  // Timer logic
  useEffect(() => {
    if (timeLeft > 0 && !isFinished && !isSubmitted) {
      const timer = setTimeout(() => setTimeLeft((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !isFinished && !isSubmitted && questions.length > 0) {
      setSelectedAnswer(null);
      handleTimeUp();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, isFinished, isSubmitted, questions]);

  const handleTimeUp = useCallback(() => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setTimeLeft(questions[currentIdx + 1].time_limit_seconds || 30);
    } else {
      finishGame();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIdx, questions]);

  const handleSubmit = async () => {
    const currentQuestion = questions[currentIdx];
    const isTextInput = currentQuestion.type === "text_input";
    const answerToSubmit = isTextInput
      ? textInputValue.trim()
      : selectedAnswer;

    if ((isTextInput && !answerToSubmit) || (!isTextInput && !selectedAnswer) || isSubmitting) return;
    setIsSubmitting(true);
    setIsSubmitted(true);

    try {
      const res = await fetch("/api/games/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          question_id: currentQuestion.id,
          selected_answer: answerToSubmit,
        }),
      });

      if (res.ok) {
        const result = await res.json();
        if (result.correct !== undefined) {
          setIsCorrect(result.correct);
          if (result.correct) {
            setScore((prev) => prev + (currentQuestion.time_limit_seconds || 10));
            setXp((prev) => prev + 5);
          }
        }
        setCorrectAnswer(result.correct_answer || null);
      }

      // Brief delay to show result
      setTimeout(() => {
        advanceToNext();
      }, 1200);
    } catch {
      setTimeout(() => {
        advanceToNext();
      }, 500);
    } finally {
      setIsSubmitting(false);
    }
  };

  const advanceToNext = useCallback(() => {
    setSelectedAnswer(null);
    setTextInputValue("");
    setIsSubmitted(false);
    setCorrectAnswer(null);
    setIsCorrect(null);

    if (currentIdx < questions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setTimeLeft(questions[currentIdx + 1].time_limit_seconds || 30);
    } else {
      finishGame();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIdx, questions]);

  const finishGame = useCallback(() => {
    setIsFinished(true);
    if (courseIdStr) clearSessionId(courseIdStr);

    try {
      fetch("/api/games/finish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId }),
      }).catch(() => {});
    } catch {
      // API not available; continue
    }
  }, [courseIdStr, sessionId]);

  // ===== Error State =====
  if (error && !pageLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
        <div className="ui-card p-8 text-center max-w-md w-full animate-scale-in">
          <AlertCircle className="w-16 h-16 text-warning mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Анхаарна уу</h2>
          <p className="text-foreground/60 mb-6">{error}</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="ui-btn-primary px-5 py-2.5"
            >
              <RefreshCw className="w-4 h-4" /> Дахин ачаалах
            </button>
            <Link href="/dashboard" className="ui-btn-secondary px-5 py-2.5">
              Буцах
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ===== Loading State =====
  if (pageLoading) {
    return <PlaySkeleton />;
  }

  // ===== Finished State =====
  if (isFinished) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-4">
        <div className="ui-card p-8 text-center space-y-4 max-w-md w-full animate-scale-in">
          <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mx-auto">
            <TrophyIcon />
          </div>
          <h2 className="text-3xl font-bold">Тоглолт дууслаа!</h2>
          <div className="bg-secondary/50 rounded-2xl p-4 space-y-2">
            <p className="text-lg">
              Оноо: <span className="font-bold text-primary">{score}</span>
            </p>
            <p className="text-lg">
              XP: <span className="font-bold text-accent">{xp}</span>
            </p>
          </div>
          <p className="text-foreground/60">Таны мэдлэгээ сорьсонд баярлалаа.</p>
          <Link href="/dashboard" className="ui-btn-primary w-full inline-block mt-4">
            Хянах самбар
          </Link>
        </div>
      </div>
    );
  }

  // ===== Active Game State =====
  const currentQ = questions[currentIdx];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center p-4">
      {/* Header */}
      <div className="w-full max-w-2xl flex items-center justify-between py-4 mb-4">
        <Link href="/dashboard" className="p-2 bg-card border border-card-border rounded-xl hover:bg-card-border transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-2 text-warning text-xs font-bold bg-warning/10 px-3 py-1 rounded-full border border-warning/20">
          <ShieldAlert className="w-4 h-4" /> SECURE MODE
        </div>
      </div>

      <div className="w-full max-w-2xl bg-card border border-card-border rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl animate-scale-in">
        {/* Progress and Timer */}
        <div className="flex items-center gap-4 mb-8 bg-background p-3 rounded-2xl border border-card-border">
          <Timer className="w-5 h-5 text-primary shrink-0 animate-pulse" />
          <div className="h-2 flex-1 bg-card-border rounded-full overflow-hidden">
            {(() => {
              const pct = (timeLeft / (currentQ.time_limit_seconds || 30)) * 100;
              let barColor = "bg-[#06D6A0]";
              if (pct <= 30) barColor = "bg-error";
              else if (pct <= 60) barColor = "bg-warning";
              return (
                <div
                  className={`h-full transition-all duration-1000 ease-linear ${barColor}`}
                  style={{ width: `${pct}%` }}
                />
              );
            })()}
          </div>
          <div className={`text-xl font-bold w-8 text-right ${timeLeft <= 5 ? "text-error" : "text-accent"}`}>
            {timeLeft}
          </div>
        </div>

        {/* Warning banner */}
        {error && (
          <div className="mb-4 px-3 py-2 rounded-xl border border-warning/30 bg-warning/5 text-warning text-xs font-medium animate-fade-in">
            {error}
          </div>
        )}

        {/* Question Info */}
        <div className="mb-6 space-y-3">
          <div className="text-sm font-semibold text-foreground/50">
            Асуулт #{currentIdx + 1} / {questions.length}
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full border border-primary text-primary text-xs font-bold tracking-wider uppercase">
              {currentQ.difficulty || "Дунд"}
            </span>
          </div>
        </div>

        {/* Question Text */}
        <h2 className="text-xl sm:text-2xl font-bold mb-8 leading-snug">
          {currentQ.question_text}
        </h2>

        {/* Options / Input */}
        {currentQ.type === "text_input" ? (
          <div className="space-y-3">
            <input
              type="text"
              value={textInputValue}
              onChange={(e) => setTextInputValue(e.target.value)}
              disabled={isSubmitted}
              placeholder="Хариултаа энд бичнэ үү..."
              className="w-full p-4 sm:p-5 rounded-2xl border-2 border-card-border bg-background text-lg font-medium focus:border-primary focus:outline-none transition-all disabled:opacity-60"
              onKeyDown={(e) => {
                if (e.key === "Enter" && textInputValue.trim() && !isSubmitted) {
                  handleSubmit();
                }
              }}
            />
          </div>
        ) : (
          <div className="space-y-3">
            {(currentQ.options || []).map((option: string, idx: number) => {
              let optionClass = "border-card-border bg-background hover:border-primary/50";

              if (isSubmitted) {
                if (correctAnswer && option === correctAnswer) {
                  optionClass = "border-success bg-success/10";
                } else if (selectedAnswer === option && option !== correctAnswer) {
                  optionClass = "border-error bg-error/10";
                }
              } else if (selectedAnswer === option) {
                optionClass = "border-primary bg-primary/10 shadow-lg shadow-primary/20";
              }

              return (
                <button
                  key={idx}
                  onClick={() => {
                    if (!isSubmitted) setSelectedAnswer(option);
                  }}
                  disabled={isSubmitted}
                  className={`w-full text-left p-4 sm:p-5 rounded-2xl border-2 transition-all ${optionClass}`}
                >
                  <span className="text-lg font-medium">{option}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Result feedback */}
        {isSubmitted && isCorrect !== null && (
          <div className={`mt-4 p-3 rounded-xl text-sm font-medium animate-fade-in ${
            isCorrect
              ? "bg-success/10 text-success border border-success/20"
              : "bg-error/10 text-error border border-error/20"
          }`}>
            {isCorrect ? "Зөв хариулсан!" : "Буруу хариулсан."}
          </div>
        )}

        {/* Wrong Answer Learning Helper */}
        {isSubmitted && isCorrect === false && correctAnswer && (
          <WrongAnswerLearning
            correctAnswer={correctAnswer}
            explanation={currentQ.explanation}
          />
        )}

        {/* Action Button */}
        {((currentQ.type === "text_input" && textInputValue.trim() && !isSubmitted) ||
          (currentQ.type !== "text_input" && selectedAnswer !== null && !isSubmitted)) && (
          <div className="mt-8 animate-fade-in flex justify-end">
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="bg-primary text-primary-foreground px-8 py-3 rounded-xl font-bold text-lg hover:brightness-110 transition-all shadow-lg shadow-primary/30 flex items-center gap-2"
            >
              {isSubmitting ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Шалгаж байна...</>
              ) : (
                "Баталгаажуулах"
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function TrophyIcon() {
  return (
    <svg className="w-8 h-8 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 3h14v4a7 7 0 11-14 0V3zm0 4A5 5 0 0010 12h4a5 5 0 005-5M12 12v5m-3 4h6" />
    </svg>
  );
}

// ===== Exported Component with Error Boundary =====
export default function PlaySession() {
  return (
    <PlayErrorBoundary>
      <PlaySessionContent />
    </PlayErrorBoundary>
  );
}
