"use client";

import { useState, useRef, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Gamepad2,
  UserCircle2,
  GraduationCap,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  Check,
  AlertCircle,
  Loader2,
  MapPin,
  School,
  Mail,
  Lock,
  Phone,
  Smartphone,
  Search,
  ChevronDown,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  aimags,
  classGroups,
  districts,
  grades,
  roles,
  allSchools,
  countryCodes,
} from "@/lib/platform-data";

const stepLabels = ["Үүрэг", "Байршил", "Сургууль", "Бүртгэл"];

// И-мэйл баталгаажуулалт
function validateEmail(email: string): string | null {
  if (!email.trim()) return "И-мэйл хаягаа оруулна уу.";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) return "Зөв и-мэйл хаяг оруулна уу.";
  return null;
}

// Утасны дугаар баталгаажуулалт
function validatePhone(phone: string): string | null {
  if (!phone.trim()) return "Утасны дугаараа оруулна уу.";
  const digitOnly = phone.replace(/\D/g, "");
  if (digitOnly.length < 6 || digitOnly.length > 15)
    return "Утасны дугаар буруу байна. (6-15 оронтой байх ёстой)";
  return null;
}

// Нууц үгийн баталгаажуулалт
function validatePassword(password: string): string | null {
  if (!password) return null;
  if (password.length < 6)
    return "Нууц үг хамгийн багадаа 6 тэмдэгттэй байх ёстой.";
  const hasUpperCase = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  if (!hasUpperCase)
    return "Нууц үг дор хаяж нэг том үсэг агуулсан байх ёстой.";
  if (!hasNumber) return "Нууц үг дор хаяж нэг тоо агуулсан байх ёстой.";
  return null;
}

// Нууц үгийн батжуур хэмжигч (сайжруулсан хувилбар)
function getPasswordStrength(password: string): {
  label: string;
  color: string;
  width: string;
  details: string[];
} {
  if (!password)
    return {
      label: "",
      color: "",
      width: "0%",
      details: [],
    };

  let score = 0;
  const details: string[] = [];

  // Урт
  if (password.length >= 6) {
    score++;
    if (password.length >= 10) score++;
    if (password.length >= 14) score++;
  } else {
    details.push("Хамгийн багадаа 6 тэмдэгт");
  }

  // Том үсэг
  if (/[A-Z]/.test(password)) {
    score++;
  } else {
    details.push("Дор хаяж 1 том үсэг");
  }

  // Жижиг үсэг
  if (/[a-z]/.test(password)) {
    score++;
  } else {
    details.push("Дор хаяж 1 жижиг үсэг");
  }

  // Тоо
  if (/\d/.test(password)) {
    score++;
  } else {
    details.push("Дор хаяж 1 тоо");
  }

  // Тусгай тэмдэгт
  if (/[^A-Za-z0-9]/.test(password)) {
    score++;
  }

  if (score <= 2)
    return {
      label: "Сул",
      color: "bg-error",
      width: "20%",
      details,
    };
  if (score === 3)
    return {
      label: "Дунджаас доош",
      color: "bg-orange-500",
      width: "40%",
      details,
    };
  if (score === 4)
    return { label: "Дунд", color: "bg-warning", width: "60%", details };
  if (score === 5)
    return {
      label: "Сайн",
      color: "bg-lime-500",
      width: "80%",
      details,
    };
  return {
    label: "Хүчтэй",
    color: "bg-success",
    width: "100%",
    details: [],
  };
}

// Нууц үгийн шаардлагын шалгалт
function getPasswordChecks(password: string) {
  return [
    { label: "Хамгийн багадаа 6 тэмдэгт", met: password.length >= 6 },
    {
      label: "Дор хаяж 1 том үсэг (A-Z)",
      met: /[A-Z]/.test(password),
    },
    {
      label: "Дор хаяж 1 жижиг үсэг (a-z)",
      met: /[a-z]/.test(password),
    },
    { label: "Дор хаяж 1 тоо (0-9)", met: /\d/.test(password) },
    {
      label: "Тусгай тэмдэгт (!@#$%^&*)",
      met: /[^A-Za-z0-9]/.test(password),
    },
    { label: "Хамгийн багадаа 10 тэмдэгт", met: password.length >= 10 },
  ];
}

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<"forward" | "backward">("forward");
  const [isAnimating, setIsAnimating] = useState(false);
  const [role, setRole] = useState<"student" | "teacher" | "supervisor">("student");
  const [aimag, setAimag] = useState("Улаанбаатар");
  const [duureg, setDuureg] = useState("Сүхбаатар");
  const [school, setSchool] = useState("");
  const [schoolSearch, setSchoolSearch] = useState("");
  const [showSchoolDropdown, setShowSchoolDropdown] = useState(false);
  const [grade, setGrade] = useState("11");
  const [groupClass, setGroupClass] = useState("а");
  const [customGroup, setCustomGroup] = useState("");
  const [lastName, setLastName] = useState("");
  const [firstName, setFirstName] = useState("");

  // Холбоо барих мэдээлэл
  const [registerMethod, setRegisterMethod] = useState<"email" | "phone">("email");
  const [email, setEmail] = useState("");
  const [emailExists, setEmailExists] = useState(false);
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [countryCode, setCountryCode] = useState("+976");

  // Нууц үг
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  // Төлөв
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);

  const router = useRouter();
  const formRef = useRef<HTMLDivElement>(null);
  const schoolSearchRef = useRef<HTMLInputElement>(null);

  // Сургуулийн шүүлт
  const filteredSchools = useMemo(() => {
    let list = allSchools.filter(
      (s) => s.aimag === aimag && s.duureg === duureg
    );
    if (schoolSearch.trim()) {
      const q = schoolSearch.toLowerCase();
      list = list.filter((s) => s.name.toLowerCase().includes(q));
    }
    return list;
  }, [aimag, duureg, schoolSearch]);

  // Хэрэв сургууль өөрчлөгдөхөд сонголтыг цэвэрлэх
  useEffect(() => {
    if (
      school &&
      !filteredSchools.find((s) => s.name === school)
    ) {
      setSchool("");
    }
  }, [filteredSchools, school]);

  // Step шилжилтийн анимейшн
  const animateStep = (newStep: number, dir: "forward" | "backward") => {
    if (isAnimating) return;
    setIsAnimating(true);
    setDirection(dir);
    setFieldErrors({});

    // Анимейшн класс солих
    setTimeout(() => {
      setStep(newStep);
      setTimeout(() => {
        setIsAnimating(false);
        formRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      }, 50);
    }, 150);
  };

  const handleNext = () => {
    animateStep(Math.min(step + 1, 4), "forward");
  };

  const handlePrev = () => {
    animateStep(Math.max(step - 1, 1), "backward");
  };

  // И-мэйл шалгах
  const checkEmailExists = async (targetEmail: string) => {
    const normalizedEmail = targetEmail.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      setEmailExists(false);
      return false;
    }

    setIsCheckingEmail(true);
    try {
      const response = await fetch("/api/auth/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail }),
      });

      if (!response.ok) {
        setEmailExists(false);
        return false;
      }

      const data = (await response.json()) as { exists?: boolean };
      const exists = !!data.exists;
      setEmailExists(exists);
      return exists;
    } catch {
      setEmailExists(false);
      return false;
    } finally {
      setIsCheckingEmail(false);
    }
  };

  // Холбоо барих хэлбэрийг солих
  const toggleRegisterMethod = () => {
    setRegisterMethod((prev) => (prev === "email" ? "phone" : "email"));
    setFieldErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors.email;
      delete newErrors.phone;
      return newErrors;
    });
  };

  // И-мэйл дээр суурилсан бүртгэл
  const handleEmailSignUp = async (supabase: ReturnType<typeof createSupabaseBrowserClient>) => {
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          role,
          country: "Монгол Улс",
          aimag,
          duureg,
          school,
          grade: role === "student" ? grade : undefined,
          group_class:
            role === "student" ? customGroup.trim() || groupClass : undefined,
          first_name: firstName,
          last_name: lastName,
          phone: `${countryCode}${phoneNumber}`,
          register_method: "email",
        },
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      return false;
    }

    const isExistingUser =
      !!data.user &&
      Array.isArray(data.user.identities) &&
      data.user.identities.length === 0;

    if (isExistingUser) {
      setError(
        "Энэ и-мэйл өмнө нь бүртгэлтэй байна. Шууд нэвтрэх эсвэл нууц үг сэргээхийг ашиглана уу."
      );
      return false;
    }

    return true;
  };

  // Утасны дугаар дээр суурилсан бүртгэл (яг одоо Supabase дамжуулан бүртгэнэ)
  const handlePhoneSignUp = async (supabase: ReturnType<typeof createSupabaseBrowserClient>) => {
    const fullPhone = `${countryCode}${phoneNumber}`;
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: `${fullPhone.replace(/\D/g, "")}@phone.edugame.mn`,
      password,
      options: {
        data: {
          role,
          country: "Монгол Улс",
          aimag,
          duureg,
          school,
          grade: role === "student" ? grade : undefined,
          group_class:
            role === "student" ? customGroup.trim() || groupClass : undefined,
          first_name: firstName,
          last_name: lastName,
          phone: fullPhone,
          register_method: "phone",
        },
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      return false;
    }

    const isExistingUser =
      !!data.user &&
      Array.isArray(data.user.identities) &&
      data.user.identities.length === 0;

    if (isExistingUser) {
      setError(
        "Энэ утасны дугаар өмнө нь бүртгэлтэй байна."
      );
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setFieldErrors({});

    // Алхам 4 талбаруудыг шалгах
    const errors: Record<string, string> = {};

    if (!firstName.trim()) errors.firstName = "Нэрээ оруулна уу.";
    if (!lastName.trim()) errors.lastName = "Овгоо оруулна уу.";

    if (registerMethod === "email") {
      const emailErr = validateEmail(email);
      if (emailErr) errors.email = emailErr;
    } else {
      const phoneErr = validatePhone(phoneNumber);
      if (phoneErr) errors.phone = phoneErr;
    }

    const passwordErr = validatePassword(password);
    if (passwordErr) errors.password = passwordErr;

    if (!password) errors.password = "Нууц үгээ оруулна уу.";
    if (password !== confirmPassword)
      errors.confirmPassword = "Нууц үг таарахгүй байна.";
    if (!confirmPassword)
      errors.confirmPassword = "Нууц үгээ давтан оруулна уу.";

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    // Шинээр и-мэйл байгаа эсэхийг шалгах
    if (registerMethod === "email") {
      const exists = await checkEmailExists(email);
      if (exists) {
        setError(
          "Энэ и-мэйл өмнө нь бүртгэлтэй байна."
        );
        return;
      }
    }

    if (password !== confirmPassword) {
      setError("Нууц үг таарахгүй байна.");
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();
      let success = false;

      if (registerMethod === "email") {
        success = await handleEmailSignUp(supabase);
      } else {
        success = await handlePhoneSignUp(supabase);
      }

      if (!success) return;

      setMessage("Бүртгэл амжилттай! Баталгаажуулах холбоосыг имэйл хаяг руу илгээсэн.");
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch {
      setError(
        "Supabase тохиргоо дутуу байна. .env.local файлдаа NEXT_PUBLIC_SUPABASE_URL болон NEXT_PUBLIC_SUPABASE_ANON_KEY-г бөглөнө үү."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const passwordStrength = getPasswordStrength(password);
  const passwordChecks = getPasswordChecks(password);

  // Талбарын алдааны мэдээлэл харуулах
  const renderFieldError = (field: string) => {
    if (!fieldErrors[field]) return null;
    return (
      <p className="mt-1 text-xs text-error flex items-center gap-1">
        <AlertCircle className="w-3 h-3" /> {fieldErrors[field]}
      </p>
    );
  };

  // Step container анимейшн класс
  const isForward = direction === "forward";

  // Анимейшн төлөв
  const getStepAnimationClass = () => {
    if (!isAnimating) return "opacity-100 translate-x-0";
    if (isForward)
      return "opacity-0 translate-x-8";
    return "opacity-0 -translate-x-8";
  };

  return (
    <div className="ui-surface min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-xl ui-card p-8 rounded-3xl relative overflow-hidden">
        {/* Дэвшилтийн зураас */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-secondary">
          <div
            className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500 ease-out"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>

        {/* Анимейшнтай step үзүүлэлтүүд */}
        <div className="flex justify-between items-center pt-6 pb-2 px-2">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex flex-col items-center">
              <div
                className={`ui-step transition-all duration-300 ${
                  s < step
                    ? "ui-step-completed scale-100"
                    : s === step
                    ? "ui-step-active scale-110"
                    : "ui-step-inactive scale-100"
                }`}
              >
                {s < step ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <span>{s}</span>
                )}
              </div>
              <span
                className={`ui-step-label mt-1.5 transition-all duration-300 ${
                  s === step
                    ? "ui-step-label-active"
                    : "ui-step-label-inactive"
                }`}
              >
                {stepLabels[s - 1]}
              </span>
            </div>
          ))}
        </div>

        {/* Гарчиг */}
        <div className="flex flex-col items-center mb-6 pt-2">
          <div className="w-16 h-16 rounded-2xl bg-white border border-primary/30 flex items-center justify-center mb-4">
            <Gamepad2 className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-3xl font-bold text-foreground">
            Шинээр бүртгүүлэх
          </h2>
          <p className="text-foreground/60 mt-2 text-center">
            Алхам {step} / 4 - {stepLabels[step - 1]}
          </p>
        </div>

        {/* Форм */}
        <form
          onSubmit={
            step === 4
              ? handleSubmit
              : (e) => {
                  e.preventDefault();
                  handleNext();
                }
          }
          className="space-y-6"
        >
          {/* Анимейшнтай агуулга */}
          <div
            ref={formRef}
            className="min-h-[280px] overflow-hidden"
          >
            <div
              key={`step-${step}-${direction}`}
              className={`transition-all duration-300 ease-out ${getStepAnimationClass()}`}
              onTransitionEnd={() => setIsAnimating(false)}
            >
              {/* АЛХАМ 1: Үүрэг сонгох */}
              {step === 1 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-center mb-4">
                    Та хэн бэ?
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {roles.map((item) => {
                      const Icon =
                        item.value === "student"
                          ? UserCircle2
                          : item.value === "teacher"
                          ? GraduationCap
                          : ShieldCheck;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => setRole(item.value)}
                          className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-3 transition-all duration-200 ${
                            role === item.value
                              ? "border-primary bg-primary/10 shadow-md shadow-primary/20 scale-[1.02]"
                              : "border-card-border hover:border-primary/40 bg-white hover:scale-[1.02]"
                          }`}
                        >
                          <Icon
                            className={`w-8 h-8 ${
                              role === item.value
                                ? "text-primary"
                                : "text-foreground/60"
                            }`}
                          />
                          <span
                            className={`font-semibold ${
                              role === item.value
                                ? "text-primary"
                                : "text-foreground"
                            }`}
                          >
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {role === "student" && (
                    <p className="text-xs text-foreground/50 text-center">
                      Сурагч бол 1-12 ангид хамрагдах боломжтой
                    </p>
                  )}
                  {role === "teacher" && (
                    <p className="text-xs text-foreground/50 text-center">
                      Багш бол хичээл үүсгэх, дүн тавих эрхтэй
                    </p>
                  )}
                  {role === "supervisor" && (
                    <p className="text-xs text-foreground/50 text-center">
                      Хянагч нь сурагчдын үйл ажиллагааг хянах эрхтэй
                    </p>
                  )}
                </div>
              )}

              {/* АЛХАМ 2: Байршил сонгох */}
              {step === 2 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-center mb-4 flex items-center justify-center gap-2">
                    <MapPin className="w-5 h-5 text-primary" />{" "}
                    Байршил сонгох
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm text-foreground/80 mb-1">
                        Улс
                      </label>
                      <select
                        className="ui-select"
                        value="Монгол Улс"
                        disabled
                      >
                        <option>Монгол Улс</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm text-foreground/80 mb-1">
                        Аймаг / Хот
                      </label>
                      <select
                        className="ui-select"
                        value={aimag}
                        onChange={(e) => setAimag(e.target.value)}
                      >
                        {aimags.map((item) => (
                          <option key={item}>{item}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm text-foreground/80 mb-1">
                        Дүүрэг / Сум
                      </label>
                      <select
                        className="ui-select"
                        value={duureg}
                        onChange={(e) => setDuureg(e.target.value)}
                      >
                        {districts.map((item) => (
                          <option key={item}>{item}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* АЛХАМ 3: Сургуулийн мэдээлэл */}
              {step === 3 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-center mb-4 flex items-center justify-center gap-2">
                    <School className="w-5 h-5 text-accent" />{" "}
                    Сургуулийн мэдээлэл
                  </h3>
                  <div className="space-y-4">
                    {/* Хайлттай сургуулийн сонголт */}
                    <div className="relative">
                      <label className="block text-sm text-foreground/80 mb-1">
                        Сургууль
                      </label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40 pointer-events-none" />
                        <input
                          ref={schoolSearchRef}
                          type="text"
                          className="ui-input pl-10 pr-10"
                          placeholder="Сургуулийн нэрээр хайх..."
                          value={schoolSearch}
                          onChange={(e) => {
                            setSchoolSearch(e.target.value);
                            setShowSchoolDropdown(true);
                          }}
                          onFocus={() => setShowSchoolDropdown(true)}
                        />
                        <button
                          type="button"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-foreground"
                          onClick={() =>
                            setShowSchoolDropdown((prev) => !prev)
                          }
                        >
                          {showSchoolDropdown ? (
                            <X className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      {/* Унасан жагсаалт */}
                      {showSchoolDropdown && (
                        <div className="absolute z-50 mt-1 w-full bg-white border border-card-border rounded-xl shadow-lg max-h-48 overflow-y-auto">
                          {filteredSchools.length === 0 ? (
                            <p className="p-3 text-sm text-foreground/50 text-center">
                              Сургууль олдсонгүй
                            </p>
                          ) : (
                            filteredSchools.map((s) => (
                              <button
                                key={`${s.aimag}-${s.duureg}-${s.name}`}
                                type="button"
                                className={`w-full text-left px-3 py-2.5 text-sm hover:bg-primary/5 transition-colors border-b border-card-border/50 last:border-b-0 ${
                                  school === s.name
                                    ? "bg-primary/10 text-primary font-semibold"
                                    : "text-foreground"
                                }`}
                                onClick={() => {
                                  setSchool(s.name);
                                  setSchoolSearch(s.name);
                                  setShowSchoolDropdown(false);
                                }}
                              >
                                <span>{s.name}</span>
                                <span className="ml-2 text-[10px] text-foreground/40">
                                  {s.type}
                                </span>
                              </button>
                            ))
                          )}
                        </div>
                      )}

                      {/* Сонгогдсон сургуулийн мэдээлэл */}
                      {school && !showSchoolDropdown && (
                        <p className="mt-1 text-xs text-success flex items-center gap-1">
                          <Check className="w-3 h-3" /> Сонгогдсон: {school}
                        </p>
                      )}
                    </div>

                    {role === "student" && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm text-foreground/80 mb-1">
                            Анги (1-12)
                          </label>
                          <select
                            className="ui-select"
                            value={grade}
                            onChange={(e) => setGrade(e.target.value)}
                          >
                            {grades.map((item) => (
                              <option key={item} value={item}>
                                {item}-р анги
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm text-foreground/80 mb-1">
                            Бүлэг (а-з)
                          </label>
                          <select
                            className="ui-select"
                            value={groupClass}
                            onChange={(e) => setGroupClass(e.target.value)}
                          >
                            {classGroups.map((item) => (
                              <option key={item}>{item}</option>
                            ))}
                          </select>
                        </div>
                        <div className="col-span-2">
                          <label className="block text-sm text-foreground/80 mb-1">
                            Custom бүлэг
                          </label>
                          <input
                            type="text"
                            maxLength={12}
                            className="ui-input"
                            placeholder="жишээ: мат-1"
                            value={customGroup}
                            onChange={(e) =>
                              setCustomGroup(e.target.value)
                            }
                          />
                        </div>
                      </div>
                    )}
                    {role !== "student" && (
                      <div className="bg-secondary/30 rounded-xl p-4 text-sm text-foreground/70">
                        <p>
                          Багш / Хянагчийн хувьд нэмэлт мэдээлэл
                          шаардлагагүй. Таны бүртгэлийг админ
                          баталгаажуулсны дараа идэвхжих болно.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* АЛХАМ 4: Хувийн мэдээлэл */}
              {step === 4 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-center mb-4 flex items-center justify-center gap-2">
                    <UserCircle2 className="w-5 h-5 text-primary" />{" "}
                    Хувийн мэдээлэл
                  </h3>
                  <div className="space-y-4">
                    {/* Овог Нэр */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-foreground/80 mb-1">
                          Овог
                        </label>
                        <input
                          type="text"
                          className={`ui-input ${
                            fieldErrors.lastName
                              ? "border-error focus:border-error focus:ring-error/10"
                              : ""
                          }`}
                          value={lastName}
                          onChange={(e) => {
                            setLastName(e.target.value);
                            if (fieldErrors.lastName)
                              setFieldErrors((prev) => ({
                                ...prev,
                                lastName: "",
                              }));
                          }}
                          required
                          placeholder="Овог"
                        />
                        {renderFieldError("lastName")}
                      </div>
                      <div>
                        <label className="block text-sm text-foreground/80 mb-1">
                          Нэр
                        </label>
                        <input
                          type="text"
                          className={`ui-input ${
                            fieldErrors.firstName
                              ? "border-error focus:border-error focus:ring-error/10"
                              : ""
                          }`}
                          value={firstName}
                          onChange={(e) => {
                            setFirstName(e.target.value);
                            if (fieldErrors.firstName)
                              setFieldErrors((prev) => ({
                                ...prev,
                                firstName: "",
                              }));
                          }}
                          required
                          placeholder="Нэр"
                        />
                        {renderFieldError("firstName")}
                      </div>
                    </div>

                    {/* Бүртгэлийн арга солих toggle */}
                    <div className="flex items-center justify-center gap-2 bg-secondary/30 rounded-xl p-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (registerMethod !== "email")
                            toggleRegisterMethod();
                        }}
                        className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                          registerMethod === "email"
                            ? "bg-white shadow-sm text-primary"
                            : "text-foreground/60 hover:text-foreground"
                        }`}
                      >
                        <Mail className="w-4 h-4 inline mr-1.5" />
                        И-мэйл
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (registerMethod !== "phone")
                            toggleRegisterMethod();
                        }}
                        className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                          registerMethod === "phone"
                            ? "bg-white shadow-sm text-primary"
                            : "text-foreground/60 hover:text-foreground"
                        }`}
                      >
                        <Smartphone className="w-4 h-4 inline mr-1.5" />
                        Утас
                      </button>
                    </div>

                    {/* И-мэйл эсвэл Утасны дугаар */}
                    {registerMethod === "email" ? (
                      <div>
                        <label className="block text-sm text-foreground/80 mb-1">
                          И-мэйл
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" />
                          <input
                            type="email"
                            className={`ui-input pl-10 ${
                              fieldErrors.email
                                ? "border-error focus:border-error focus:ring-error/10"
                                : ""
                            }`}
                            placeholder="name@example.com"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              setEmailExists(false);
                              if (fieldErrors.email)
                                setFieldErrors((prev) => ({
                                  ...prev,
                                  email: "",
                                }));
                            }}
                            onBlur={() => {
                              if (email) void checkEmailExists(email);
                            }}
                            required
                            autoComplete="email"
                          />
                        </div>
                        {renderFieldError("email")}
                        {isCheckingEmail && (
                          <p className="mt-1 text-xs text-foreground/60 flex items-center gap-1">
                            <Loader2 className="w-3 h-3 animate-spin" />{" "}
                            И-мэйл шалгаж байна...
                          </p>
                        )}
                        {!isCheckingEmail && emailExists && (
                          <p className="mt-1 text-xs text-error flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" /> Энэ и-мэйл
                            өмнө нь бүртгэлтэй байна.
                          </p>
                        )}
                        {!isCheckingEmail &&
                          email &&
                          !emailExists && (
                            <p className="mt-1 text-xs text-success flex items-center gap-1">
                              <Check className="w-3 h-3" /> Энэ и-мэйл
                              ашиглах боломжтой.
                            </p>
                          )}
                      </div>
                    ) : (
                      <div>
                        <label className="block text-sm text-foreground/80 mb-1">
                          Утасны дугаар
                        </label>
                        <div className="flex gap-2">
                          <div className="flex-shrink-0">
                            <select
                              className="ui-input w-28"
                              value={countryCode}
                              onChange={(e) =>
                                setCountryCode(e.target.value)
                              }
                            >
                              {countryCodes.map((cc) => (
                                <option key={cc.code} value={cc.code}>
                                  {cc.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="relative flex-1">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" />
                            <input
                              type="tel"
                              className={`ui-input pl-10 ${
                                fieldErrors.phone
                                  ? "border-error focus:border-error focus:ring-error/10"
                                  : ""
                              }`}
                              placeholder="99112233"
                              value={phoneNumber}
                              onChange={(e) => {
                                const digitsOnly = e.target.value.replace(
                                  /\D/g,
                                  ""
                                );
                                setPhoneNumber(digitsOnly);
                                if (fieldErrors.phone)
                                  setFieldErrors((prev) => ({
                                    ...prev,
                                    phone: "",
                                  }));
                              }}
                              required
                              autoComplete="tel"
                            />
                          </div>
                        </div>
                        {renderFieldError("phone")}
                        {phoneNumber.length >= 6 && (
                          <p className="mt-1 text-xs text-success flex items-center gap-1">
                            <Check className="w-3 h-3" />{" "}
                            {countryCode}
                            {phoneNumber}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Нууц үгийн хэсэг */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-foreground/80 mb-1">
                          Нууц үг
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" />
                          <input
                            type={showPassword ? "text" : "password"}
                            className={`ui-input pl-10 pr-11 ${
                              fieldErrors.password
                                ? "border-error focus:border-error focus:ring-error/10"
                                : ""
                            }`}
                            placeholder="Хамгийн багадаа 6 тэмдэгт"
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              if (fieldErrors.password)
                                setFieldErrors((prev) => ({
                                  ...prev,
                                  password: "",
                                }));
                            }}
                            onFocus={() => setPasswordFocused(true)}
                            onBlur={() => setPasswordFocused(false)}
                            required
                            autoComplete="new-password"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowPassword((prev) => !prev)
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/60 hover:text-foreground"
                            aria-label={
                              showPassword
                                ? "Нууц үгийг нуух"
                                : "Нууц үгийг харах"
                            }
                          >
                            {showPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>

                        {/* Сайжруулсан нууц үгийн батжуур үзүүлэлт */}
                        {password && (
                          <div className="mt-2">
                            <div className="h-2 bg-secondary rounded-full overflow-hidden">
                              <div
                                className={`h-full ${passwordStrength.color} transition-all duration-500 ease-out rounded-full`}
                                style={{
                                  width: passwordStrength.width,
                                }}
                              />
                            </div>
                            <div className="flex justify-between items-center mt-1">
                              <p
                                className={`text-[10px] font-medium ${
                                  passwordStrength.color === "bg-success"
                                    ? "text-success"
                                    : passwordStrength.color ===
                                      "bg-lime-500"
                                    ? "text-lime-600"
                                    : passwordStrength.color ===
                                      "bg-warning"
                                    ? "text-warning"
                                    : passwordStrength.color ===
                                      "bg-orange-500"
                                    ? "text-orange-600"
                                    : "text-error"
                                }`}
                              >
                                Нууц үгийн батжуур:{" "}
                                {passwordStrength.label}
                              </p>
                              {passwordStrength.label && (
                                <span className="text-[10px] text-foreground/40">
                                  {password.length} тэмдэгт
                                </span>
                              )}
                            </div>
                          </div>
                        )}

                        {renderFieldError("password")}

                        {/* Нууц үгийн шаардлагууд */}
                        {(passwordFocused || password) && (
                          <div className="mt-2 space-y-1">
                            {passwordChecks.map((check) => (
                              <div
                                key={check.label}
                                className={`flex items-center gap-1.5 text-[10px] transition-colors duration-200 ${
                                  check.met
                                    ? "text-success"
                                    : "text-foreground/40"
                                }`}
                              >
                                {check.met ? (
                                  <Check className="w-3 h-3 shrink-0" />
                                ) : (
                                  <div className="w-3 h-3 rounded-full border border-foreground/20 shrink-0" />
                                )}
                                {check.label}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm text-foreground/80 mb-1">
                          Нууц үг давтах
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" />
                          <input
                            type={
                              showConfirmPassword ? "text" : "password"
                            }
                            className={`ui-input pl-10 pr-11 ${
                              fieldErrors.confirmPassword
                                ? "border-error focus:border-error focus:ring-error/10"
                                : ""
                            }`}
                            placeholder="Нууц үгээ дахин бичнэ үү"
                            value={confirmPassword}
                            onChange={(e) => {
                              setConfirmPassword(e.target.value);
                              if (fieldErrors.confirmPassword)
                                setFieldErrors((prev) => ({
                                  ...prev,
                                  confirmPassword: "",
                                }));
                            }}
                            required
                            autoComplete="new-password"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowConfirmPassword((prev) => !prev)
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/60 hover:text-foreground"
                            aria-label={
                              showConfirmPassword
                                ? "Нууц үгийг нуух"
                                : "Нууц үгийг харах"
                            }
                          >
                            {showConfirmPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                        {renderFieldError("confirmPassword")}
                        {confirmPassword &&
                          password !== confirmPassword &&
                          !fieldErrors.confirmPassword && (
                            <p className="mt-1 text-xs text-warning flex items-center gap-1">
                              <AlertCircle className="w-3 h-3" />{" "}
                              Нууц үг таарахгүй байна
                            </p>
                          )}
                        {confirmPassword &&
                          password === confirmPassword && (
                            <p className="mt-1 text-xs text-success flex items-center gap-1">
                              <Check className="w-3 h-3" />{" "}
                              Нууц үг таарч байна
                            </p>
                          )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Алдаа / Амжилтын мэдээлэл */}
          {error && (
            <div className="rounded-xl border border-error/30 bg-error/5 px-4 py-3 animate-fade-in">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-error shrink-0 mt-0.5" />
                <p className="text-sm text-error">{error}</p>
              </div>
            </div>
          )}
          {message && (
            <div className="rounded-xl border border-success/30 bg-success/5 px-4 py-3 animate-fade-in">
              <div className="flex items-center gap-2">
                <Check className="w-5 h-5 text-success shrink-0" />
                <p className="text-sm text-success font-medium">
                  {message}
                </p>
              </div>
            </div>
          )}

          {/* Навигацийн товчнууд */}
          <div className="flex gap-3 pt-2">
            {step > 1 && (
              <button
                type="button"
                onClick={handlePrev}
                className="ui-btn-secondary px-4 py-3"
                disabled={isSubmitting || isAnimating}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <button
              type="submit"
              className="flex-1 ui-btn-primary disabled:opacity-70 disabled:cursor-not-allowed"
              disabled={isSubmitting || isCheckingEmail || isAnimating}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />{" "}
                  Үүсгэж байна...
                </>
              ) : step === 4 ? (
                "Бүртгэл үүсгэх"
              ) : (
                <>
                  Дараах <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Доод холбоос */}
        <p className="text-center text-sm text-foreground/60 mt-8">
          Бүртгэлтэй юу?{" "}
          <Link href="/login" className="ui-link">
            Нэвтрэх
          </Link>
        </p>
      </div>
    </div>
  );
}
