"use client";

import { useState } from "react";
import Link from "next/link";
import { Gamepad2, ArrowRight, Eye, EyeOff, AlertCircle, Mail, Lock, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type AuthErrorLike = {
  message?: string;
  code?: string;
};

type EmailLookupResult = {
  exists: boolean;
  providers: string[];
};

function getReadableAuthError(error: AuthErrorLike) {
  const rawMessage = error.message ?? "Unknown auth error";
  const code = error.code ?? "unknown_code";
  const normalized = rawMessage.toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return {
      title: "И-мэйл эсвэл нууц үг буруу байна.",
      detail: "Бүртгэлтэй и-мэйлээ зөв бичсэн эсэх, мөн нууц үгээ шалгаад дахин оролдоно уу.",
    };
  }

  if (normalized.includes("email not confirmed")) {
    return {
      title: "И-мэйл хаяг баталгаажаагүй байна.",
      detail: "Бүртгүүлсэн и-мэйл рүү очсон баталгаажуулах холбоос дээр дарсны дараа нэвтрэнэ үү. Хэрэв и-мэйл ирээгүй бол спам хавтасаа шалгана уу.",
    };
  }

  if (normalized.includes("too many requests")) {
    return {
      title: "Хэт олон удаа нэвтрэх оролдлого хийсэн байна.",
      detail: "Аюулгүй байдлын үүднээс таны оролдлого түр хязгаарлагдлаа. 1-2 минут хүлээгээд дахин оролдоно уу.",
    };
  }

  if (normalized.includes("over_email_send_rate_limit") || normalized.includes("email rate limit exceeded")) {
    return {
      title: "И-мэйл илгээх хязгаарт хүрсэн байна.",
      detail: "Нууц үг сэргээх хүсэлтийг түр хойшлуулна уу. 60-120 секундийн дараа дахин оролдоно уу.",
    };
  }

  if (normalized.includes("invalid password") || normalized.includes("password is invalid")) {
    return {
      title: "Нууц үг буруу байна.",
      detail: "Нууц үгээ дахин шалгана уу. Хэрэв мартсан бол 'Нууц үг мартсан?' холбоосыг ашиглана уу.",
    };
  }

  if (normalized.includes("user not found")) {
    return {
      title: "Бүртгэл олдсонгүй.",
      detail: "Энэ и-мэйлээр бүртгэл үүсгээгүй байна. Шинээр бүртгүүлээд дахин оролдоно уу.",
    };
  }

  if (normalized.includes("provider is not enabled") || normalized.includes("unsupported provider")) {
    return {
      title: "Нэвтрэх эрх тохиргоогүй байна.",
      detail: `${rawMessage}. Супер админ-д хандан тохиргоог шалгуулна уу.`,
    };
  }

  if (normalized.includes("email address not authorized") || normalized.includes("email not allowed")) {
    return {
      title: "Энэ и-мэйл хаягаар нэвтрэх эрхгүй байна.",
      detail: "Зөвхөн зөвшөөрөгдсөн и-мэйл хаягууд нэвтрэх боломжтой. Багш эсвэл админ-аасаа хандан эрх нээлгээрэй.",
    };
  }

  if (normalized.includes("network") || normalized.includes("fetch failed") || normalized.includes("failed to fetch")) {
    return {
      title: "Интернэт холбоо тасарсан байна.",
      detail: "Интернэт холболтоо шалгаад дахин оролдоно уу. Хэрэв холболт тогтвортой бол сервер түр ачаалалтай байж болно.",
    };
  }

  if (normalized.includes("timeout") || normalized.includes("timed out")) {
    return {
      title: "Холболт хугацаа хэтэрсэн.",
      detail: "Сервер хариу өгөхгүй байна. Дахин оролдоно уу.",
    };
  }

  if (normalized.includes("ssl") || normalized.includes("certificate")) {
    return {
      title: "Аюулгүй холболт амжилтгүй боллоо.",
      detail: "SSL тохиргоотой холбоотой асуудал гарлаа. Системийн админ-д мэдэгдэнэ үү.",
    };
  }

  if (rawMessage.startsWith("Auth API returned error:")) {
    return {
      title: "Серверийн алдаа.",
      detail: "Нэвтрэх систем түр ачаалалтай байна. Дахин оролдоно уу.",
    };
  }

  // Fallback with friendlier message
  return {
    title: "Нэвтрэх үед алдаа гарлаа.",
    detail: `Түр алдаа гарлаа. Дахин оролдох эсвэл админ-д хандана уу. (${code})`,
  };
}

function validateEmail(email: string): string | null {
  if (!email.trim()) return "И-мэйл хаягаа оруулна уу.";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) return "Зөв и-мэйл хаяг оруулна уу.";
  return null;
}

function validatePassword(password: string): string | null {
  if (!password) return "Нууц үгээ оруулна уу.";
  if (password.length < 6) return "Нууц үг хамгийн багадаа 6 тэмдэгттэй байх ёстой.";
  return null;
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [error, setError] = useState<{ title: string; detail?: string } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  const checkEmailExists = async (targetEmail: string): Promise<EmailLookupResult> => {
    const normalizedEmail = targetEmail.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      return { exists: false, providers: [] };
    }

    try {
      const response = await fetch("/api/auth/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail }),
      });
      if (!response.ok) return { exists: false, providers: [] };
      const data = (await response.json()) as { exists?: boolean; providers?: string[] };
      return {
        exists: !!data.exists,
        providers: Array.isArray(data.providers) ? data.providers.map((provider) => provider.toLowerCase()) : [],
      };
    } catch {
      return { exists: false, providers: [] };
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    // Client-side validation
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);

    if (emailError || passwordError) {
      setFieldErrors({
        ...(emailError ? { email: emailError } : {}),
        ...(passwordError ? { password: passwordError } : {}),
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        const readable = getReadableAuthError(signInError);
        if ((signInError.message ?? "").toLowerCase().includes("invalid login credentials")) {
          const { exists, providers } = await checkEmailExists(email);
          const hasPasswordProvider = providers.includes("email");
          const oauthOnlyProvider = !hasPasswordProvider ? providers.find((provider) => provider !== "email") : null;

          setError(
            exists
              ? oauthOnlyProvider
                ? {
                    title: "Энэ бүртгэл нууц үггүй байна.",
                    detail: `Энэ и-мэйл ${oauthOnlyProvider} эрхээр бүртгэгдсэн байна. Доорх '${oauthOnlyProvider === "google" ? "Google" : oauthOnlyProvider}' товчоор нэвтэрнэ үү.`,
                  }
                : {
                    title: "Нууц үг буруу байна.",
                    detail: "Энэ и-мэйл бүртгэлтэй байна. Нууц үгээ дахин шалгах эсвэл 'Нууц үг мартсан' холбоосыг ашиглана уу.",
                  }
              : {
                  title: "Энэ и-мэйлээр бүртгэл олдсонгүй.",
                  detail: "Шинээр бүртгүүлээд дахин оролдоно уу.",
                },
          );
        } else {
          setError(readable);
        }
        return;
      }

      router.push("/dashboard");
    } catch {
      setError({
        title: "Системийн алдаа гарлаа.",
        detail: "Серверт холбогдоход асуудал гарлаа. Дахин оролдоно уу.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordReset = () => {
    const normalizedEmail = email.trim().toLowerCase();
    const destination = normalizedEmail ? `/reset-password?email=${encodeURIComponent(normalizedEmail)}` : "/reset-password";
    router.push(destination);
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setIsGoogleSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
        },
      });

      if (oauthError) {
        setError(getReadableAuthError(oauthError));
      }
    } catch {
      setError({
        title: "Google нэвтрэлт амжилтгүй боллоо.",
        detail: "Google-р нэвтрэх систем түр ажиллахгүй байна. Дахин оролдох эсвэл и-мэйлээр нэвтрэнэ үү.",
      });
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  const handleFacebookLogin = () => {
    setError({
      title: "Facebook нэвтрэлт одоогоор холбогдоогүй байна.",
      detail: "Facebook-р нэвтрэх боломжийг удахгүй нэмэх болно. Google эсвэл и-мэйлээр нэвтрэнэ үү.",
    });
  };

  return (
    <div className="ui-surface min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md ui-card p-8 rounded-3xl animate-scale-in">

        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-white border border-primary/30 flex items-center justify-center mb-4">
            <Gamepad2 className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-3xl font-bold text-foreground">Нэвтрэх</h2>
          <p className="text-foreground/60 mt-2 text-center">Тавтай морил! Тоглоомоо үргэлжлүүлэхэд бэлэн үү?</p>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="rounded-xl border border-error/30 bg-error/5 px-4 py-3 mb-4 animate-fade-in">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-error shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-error">{error.title}</p>
                {error.detail && <p className="mt-1 text-xs text-error/90">{error.detail}</p>}
              </div>
            </div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground/80 mb-1" htmlFor="login-email">И-мэйл</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" />
              <input
                id="login-email"
                type="email"
                className={`ui-input pl-10 ${fieldErrors.email ? "border-error focus:border-error focus:ring-error/10" : ""}`}
                placeholder="name@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }}
                required
                autoComplete="email"
              />
            </div>
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-error flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground/80 mb-1" htmlFor="login-password">Нууц үг</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                className={`ui-input pl-10 pr-11 ${fieldErrors.password ? "border-error focus:border-error focus:ring-error/10" : ""}`}
                placeholder="Нууц үгээ оруулна уу"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }}
                required
                autoComplete="current-password"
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
            {fieldErrors.password && (
              <p className="mt-1 text-xs text-error flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {fieldErrors.password}
              </p>
            )}
          </div>

          <div className="flex justify-between items-center">
            <button
              type="button"
              onClick={handlePasswordReset}
              className="text-sm ui-link"
              disabled={isSubmitting || isGoogleSubmitting}
            >
              Нууц үг мартсан?
            </button>
          </div>

          <button
            type="submit"
            className="w-full ui-btn-primary disabled:opacity-70 disabled:cursor-not-allowed"
            disabled={isSubmitting || isGoogleSubmitting}
          >
            {isSubmitting ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Нэвтэрч байна...</>
            ) : (
              <>Нэвтрэх <ArrowRight className="w-4 h-4" /></>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="mt-8 pt-6 border-t border-card-border/80">
          <p className="text-center text-sm text-foreground/60 mb-4">Эсвэл өөрөөр нэвтрэх</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              className="ui-btn-secondary py-2.5 px-4 text-sm font-medium disabled:opacity-70 disabled:cursor-not-allowed"
              onClick={handleGoogleLogin}
              disabled={isSubmitting || isGoogleSubmitting}
            >
              {isGoogleSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z" />
                </svg>
              )}
              {isGoogleSubmitting ? "Холбогдож байна..." : "Google"}
            </button>
            <button
              type="button"
              className="ui-btn py-2.5 px-4 text-sm font-medium bg-[#1877F2] text-white border border-[#1877F2] hover:brightness-110 disabled:opacity-70"
              onClick={handleFacebookLogin}
              disabled={isSubmitting || isGoogleSubmitting}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
              Facebook
            </button>
          </div>
        </div>

        {/* Footer Link */}
        <p className="text-center text-sm text-foreground/60 mt-8">
          Бүртгэлгүй юу? <Link href="/register" className="ui-link">Шинээр бүртгүүлэх</Link>
        </p>
      </div>
    </div>
  );
}
