"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Gamepad2,
  Trophy,
  BarChart3,
  Users,
  ChevronDown,
  Sparkles,
  Target,
  BrainCircuit,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const features = [
  {
    icon: Trophy,
    title: "Зэрэглэл ахих",
    description:
      "Асуултад хариулж, оноо цуглуулж, зэрэглэлээ ахиулаарай. Шинэ түвшин бүрт шинэ боломжууд нээгдэнэ.",
    href: "/dashboard",
    color: "text-primary",
    bgColor: "bg-primary/10",
    borderColor: "border-primary/30",
  },
  {
    icon: BarChart3,
    title: "Үнэн зөв статистик",
    description:
      "Хариулсан асуултын дэлгэрэнгүй статистик, сул талуудаа харж, аль хичээлдээ анхаарахаа мэдэж аваарай.",
    href: "/stats",
    color: "text-accent",
    bgColor: "bg-accent/10",
    borderColor: "border-accent/30",
  },
  {
    icon: Gamepad2,
    title: "Сонирхолтой тоглоом",
    description:
      "Хичээлийн агуулгыг тоглоом хэлбэрээр суралцаж, цаг хугацааны хязгаарлалттай даалгавруудыг гүйцэтгээрэй.",
    href: "/play/lesson-1",
    color: "text-success",
    bgColor: "bg-success/10",
    borderColor: "border-success/30",
  },
  {
    icon: Users,
    title: "Найзуудтайгаа өрсөлдөх",
    description:
      "Ангийнхаа хүүхдүүдтэй өрсөлдөж, хэн хамгийн олон асуултад зөв хариулсныг хараарай.",
    href: "/leaderboard",
    color: "text-warning",
    bgColor: "bg-warning/10",
    borderColor: "border-warning/30",
  },
];

const details = [
  {
    icon: BrainCircuit,
    title: "AI-д суурилсан асуултууд",
    description:
      "DeepSeek хиймэл оюун ухаан нь Монгол боловсролын стандартад нийцсэн өөрийн үнэлгээний асуултуудыг үүсгэж, дэвшилтэт үнэлгээг өгдөг.",
  },
  {
    icon: Target,
    title: "Тоглоомчилсон сургалт",
    description:
      "Оноо, түвшин, зэрэглэл, шагналууд нь сурагчдын идэвх оролцоог нэмэгдүүлж, сурах үйл явцыг илүү сонирхолтой болгодог.",
  },
  {
    icon: Sparkles,
    title: "Бодит цагийн үр дүн",
    description:
      "Багш нар сурагчдын дэвшлийг бодит цаг хугацаанд харж, сул талуудыг тодорхойлж, зорилтот дэмжлэг үзүүлэх боломжтой.",
  },
];

export default function Home() {
  const [visibleFeatures, setVisibleFeatures] = useState(false);
  const detailsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisibleFeatures(true);
        }
      },
      { threshold: 0.1 }
    );

    if (detailsRef.current) {
      observer.observe(detailsRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const scrollToDetails = () => {
    detailsRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="ui-surface min-h-screen flex flex-col items-center p-6 md:p-8 text-foreground">
      {/* ===== Hero Section ===== */}
      <div className="max-w-4xl w-full flex flex-col items-center text-center space-y-8 min-h-[80vh] justify-center">
        {/* Logo */}
        <div className="animate-fade-in-up">
          <div className="w-24 h-24 rounded-3xl bg-white border border-card-border shadow-lg flex items-center justify-center mb-2 mx-auto">
            <Gamepad2 className="w-11 h-11 text-primary" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight animate-fade-in-up animation-delay-100">
          EduGame <span className="text-primary">MN</span>
        </h1>

        {/* Description */}
        <p className="text-lg md:text-2xl text-foreground/75 max-w-2xl animate-fade-in-up animation-delay-200">
          Монголын хамгийн анхны хиймэл оюун ухаанд суурилсан, тоглоомчилсон
          сургалтын систем. Тоглож суралц, өрсөлд, шилдэг нь бол.
        </p>

        {/* Feature Cards (clickable) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full mt-12 mb-12">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Link
                key={feature.title}
                href={feature.href}
                className={`ui-card p-6 flex flex-col items-center space-y-3 hover:${feature.borderColor} transition-all duration-300 hover:-translate-y-1 hover:shadow-lg group animate-fade-in-up`}
                style={{ animationDelay: `${0.3 + index * 0.1}s` }}
              >
                <div
                  className={`p-3 rounded-xl ${feature.bgColor} ${feature.color} transition-transform group-hover:scale-110`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-sm text-center">
                  {feature.title}
                </h3>
              </Link>
            );
          })}
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto mt-8 animate-fade-in-up animation-delay-500">
          <Link
            href="/login"
            className="ui-btn-primary text-lg px-8 py-4 rounded-full"
          >
            Нэвтрэх
          </Link>
          <Link
            href="/register"
            className="ui-btn-secondary text-lg px-8 py-4 rounded-full border-2 border-primary/35"
          >
            Шинээр бүртгүүлэх
          </Link>
        </div>

        {/* Scroll Down Hint */}
        <button
          onClick={scrollToDetails}
          className="mt-16 text-foreground/40 hover:text-primary transition-colors animate-bounce"
          aria-label="Дэлгэрэнгүй харах"
        >
          <ChevronDown className="w-8 h-8" />
        </button>
      </div>

      {/* ===== Features Details Section ===== */}
      <div
        ref={detailsRef}
        id="features-detail"
        className="max-w-5xl w-full mt-24 mb-24 scroll-mt-16"
      >
        <div
          className={`text-center mb-16 transition-all duration-700 ${
            visibleFeatures
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-8"
          }`}
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Яагаад <span className="text-primary">EduGame MN</span> гэж?
          </h2>
          <p className="text-lg text-foreground/60 max-w-2xl mx-auto">
            Бид боловсролыг тоглоомтой хослуулж, сурах үйл явцыг илүү үр дүнтэй,
            сонирхолтой болгодог.
          </p>
        </div>

        <div
          className={`grid grid-cols-1 md:grid-cols-3 gap-8 transition-all duration-700 delay-200 ${
            visibleFeatures
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-8"
          }`}
        >
          {details.map((detail, index) => {
            const Icon = detail.icon;
            return (
              <div
                key={detail.title}
                className="ui-card p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                  <Icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">{detail.title}</h3>
                <p className="text-foreground/70 leading-relaxed">
                  {detail.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Feature list with checks */}
        <div
          className={`mt-16 ui-card p-8 md:p-12 transition-all duration-700 delay-300 ${
            visibleFeatures
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-8"
          }`}
        >
          <h3 className="text-2xl font-bold mb-8 text-center">
            Бүх боломжууд
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
              <span>Хичээлийн агуулгад тохирсон AI-асуултууд</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
              <span>Олон түвшний хүндрэлтэй даалгаврууд</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
              <span>Багш нарт зориулсан сурагчийн дэвшил хянах хэрэгсэл</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
              <span>PDF материалаас автомат асуулт үүсгэх DeepSeek AI</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
              <span>Анги, бүлгээр өрсөлдөх тэмцээн</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
              <span>Шалгалтын аюулгүй горим (хуулах, хуурахаас сэргийлэх)</span>
            </div>
          </div>
        </div>

        {/* Final CTA */}
        <div className="text-center mt-16 animate-fade-in-up">
          <h3 className="text-2xl md:text-3xl font-bold mb-4">
            Өнөөдөр эхлэхэд бэлэн үү?
          </h3>
          <p className="text-foreground/60 mb-8 max-w-lg mx-auto">
            EduGame MN-ээр сурлагаа дээшлүүлж, ангийнхаа шилдэг сурагч болоорой.
          </p>
          <Link
            href="/register"
            className="ui-btn-primary text-lg px-10 py-4 rounded-full inline-flex items-center gap-3"
          >
            Үнэгүй бүртгүүлэх <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
