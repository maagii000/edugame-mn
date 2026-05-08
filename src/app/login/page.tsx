"use client";

import { useState } from "react";
import Link from "next/link";
import { Gamepad2, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const router = useRouter();

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length >= 8) {
      setStep("otp");
    }
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length === 4 || otp.length === 6) {
      // Mock login success
      // In real app, call Supabase auth.verifyOtp
      router.push("/dashboard");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-md bg-card p-8 rounded-3xl border border-card-border shadow-2xl">
        
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-full bg-background border border-accent flex items-center justify-center mb-4">
            <Gamepad2 className="w-8 h-8 text-accent" />
          </div>
          <h2 className="text-3xl font-bold text-foreground">Нэвтрэх</h2>
          <p className="text-foreground/60 mt-2 text-center">Тавтай морил! Тоглоомоо үргэлжлүүлэхэд бэлэн үү?</p>
        </div>

        {step === "phone" ? (
          <form onSubmit={handlePhoneSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground/80 mb-1">Утасны дугаар</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/50 font-bold">+976</span>
                <input 
                  type="tel" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 8))}
                  className="w-full bg-background border border-card-border rounded-xl py-3 pl-16 pr-4 text-foreground focus:outline-none focus:border-accent transition-colors"
                  placeholder="88xxxxxx"
                  required
                />
              </div>
            </div>
            
            <button 
              type="submit"
              className="w-full bg-accent text-accent-foreground py-3 rounded-xl font-bold hover:brightness-110 transition-all flex items-center justify-center gap-2"
            >
              Код авах <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleOtpSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground/80 mb-1">Баталгаажуулах код (Mock: 1234)</label>
              <input 
                type="text" 
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                className="w-full bg-background border border-card-border rounded-xl py-3 px-4 text-center tracking-widest text-xl text-foreground focus:outline-none focus:border-accent transition-colors"
                placeholder="----"
                required
              />
            </div>
            
            <button 
              type="submit"
              className="w-full bg-accent text-accent-foreground py-3 rounded-xl font-bold hover:brightness-110 transition-all"
            >
              Нэвтрэх
            </button>
            <button 
              type="button"
              onClick={() => setStep("phone")}
              className="w-full text-sm text-foreground/60 hover:text-foreground mt-2"
            >
              Буцах
            </button>
          </form>
        )}

        <div className="mt-8 pt-6 border-t border-card-border">
          <p className="text-center text-sm text-foreground/60 mb-4">Эсвэл өөрөөр нэвтрэх</p>
          <div className="grid grid-cols-2 gap-3">
            <button className="bg-background border border-card-border py-2.5 rounded-xl font-medium hover:bg-card-border transition-colors text-sm flex items-center justify-center gap-2">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z" />
              </svg>
              Google
            </button>
            <button className="bg-[#1877F2] text-white border border-[#1877F2] py-2.5 rounded-xl font-medium hover:brightness-110 transition-colors text-sm flex items-center justify-center gap-2">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
              Facebook
            </button>
          </div>
        </div>

        <p className="text-center text-sm text-foreground/60 mt-8">
          Бүртгэлгүй юу? <Link href="/register" className="text-accent font-semibold hover:underline">Шинээр бүртгүүлэх</Link>
        </p>

      </div>
    </div>
  );
}
