"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Gamepad2, Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPreparingSession, setIsPreparingSession] = useState(true);
  const [isRecoverySessionReady, setIsRecoverySessionReady] = useState(false);
  const [isResetRequestMode, setIsResetRequestMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const prepareRecoverySession = async () => {
      setError(null);

      try {
        const supabase = createSupabaseBrowserClient();
        const url = new URL(window.location.href);
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
        const code = url.searchParams.get("code");
        const emailFromQuery = url.searchParams.get("email")?.trim().toLowerCase() ?? "";
        const type = hashParams.get("type");
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");

        if (emailFromQuery) {
          setEmail(emailFromQuery);
          setIsResetRequestMode(true);
          return;
        }

        if (code) {
          const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeError) {
            setError("Reset link хүчингүй эсвэл хугацаа дууссан байна. Шинэ линк аваад дахин оролдоно уу.");
            return;
          }
          setIsRecoverySessionReady(true);
          return;
        }

        if (type === "recovery" && accessToken && refreshToken) {
          const { error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (sessionError) {
            setError("Reset link хүчингүй эсвэл хугацаа дууссан байна. Шинэ линк аваад дахин оролдоно уу.");
            return;
          }

          setIsRecoverySessionReady(true);
          return;
        }

        const { data } = await supabase.auth.getSession();
        if (data.session) {
          setIsRecoverySessionReady(true);
          return;
        }

        setIsResetRequestMode(true);
      } catch {
        setError("Нууц үг сэргээх session бэлтгэх үед алдаа гарлаа. Дахин оролдоно уу.");
      } finally {
        setIsPreparingSession(false);
      }
    };

    void prepareRecoverySession();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!isResetRequestMode && password.length < 6) {
      setError("Нууц үг хамгийн багадаа 6 тэмдэгттэй байх ёстой.");
      return;
    }

    if (!isResetRequestMode && password !== confirmPassword) {
      setError("Нууц үг давтсан утгатай таарахгүй байна.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (isResetRequestMode) {
        const normalizedEmail = email.trim().toLowerCase();
        if (!normalizedEmail || !normalizedEmail.includes("@")) {
          setError("И-мэйлээ зөв оруулна уу.");
          return;
        }

        const supabase = createSupabaseBrowserClient();
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (resetError) {
          setError(resetError.message);
          return;
        }

        setMessage("Нууц үг сэргээх холбоос и-мэйл рүү илгээгдлээ. Холбоосоор орж шинэ нууц үгээ хадгална уу.");
        return;
      } else {
        if (!isRecoverySessionReady) {
          setError("Reset link хүчингүй байна. Шинэ линк аваад дахин оролдоно уу.");
          return;
        }

        const supabase = createSupabaseBrowserClient();
        const { error: updateError } = await supabase.auth.updateUser({ password });
        if (updateError) {
          setError(updateError.message);
          return;
        }
      }

      setMessage("Нууц үг амжилттай шинэчлэгдлээ. Одоо шинэ нууц үгээр нэвтэрнэ үү.");
      setTimeout(() => {
        router.push("/login");
      }, 1200);
    } catch {
      setError("Нууц үг шинэчлэх үед алдаа гарлаа. Дахин оролдоно уу.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="ui-surface min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md ui-card p-8 rounded-3xl">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-white border border-primary/30 flex items-center justify-center mb-4">
            <Gamepad2 className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-3xl font-bold text-foreground">Нууц үг солих</h2>
          <p className="text-foreground/60 mt-2 text-center">Шинэ нууц үгээ оруулаад хадгална уу.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isResetRequestMode && (
            <div>
              <label className="block text-sm font-medium text-foreground/80 mb-1">И-мэйл</label>
              <input
                type="email"
                className="ui-input"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          )}

          {!isResetRequestMode && <div>
            <label className="block text-sm font-medium text-foreground/80 mb-1">Шинэ нууц үг</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                className="ui-input pr-11"
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/60 hover:text-foreground"
                aria-label={showPassword ? "Нууц үгийг нуух" : "Нууц үгийг харах"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>}

          {!isResetRequestMode && <div>
            <label className="block text-sm font-medium text-foreground/80 mb-1">Шинэ нууц үг давтах</label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                className="ui-input pr-11"
                placeholder="********"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/60 hover:text-foreground"
                aria-label={showConfirmPassword ? "Нууц үгийг нуух" : "Нууц үгийг харах"}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>}

          {error && <p className="text-sm text-error">{error}</p>}
          {message && <p className="text-sm text-success">{message}</p>}
          {isPreparingSession && <p className="text-sm text-foreground/60">Reset link шалгаж байна...</p>}

          <button
            type="submit"
            className="w-full ui-btn-primary disabled:opacity-70"
            disabled={isSubmitting || isPreparingSession || (!isRecoverySessionReady && !isResetRequestMode)}
          >
            {isSubmitting ? "Шинэчилж байна..." : isResetRequestMode ? "Сэргээх холбоос илгээх" : "Нууц үг шинэчлэх"}
          </button>
        </form>

        <p className="text-center text-sm text-foreground/60 mt-8">
          <Link href="/login" className="ui-link">Нэвтрэх хуудас руу буцах</Link>
        </p>
      </div>
    </div>
  );
}
