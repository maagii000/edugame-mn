import Link from "next/link";
import { Gamepad2, Trophy, BarChart3, Users } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-background text-foreground">
      <div className="max-w-4xl w-full flex flex-col items-center text-center space-y-8">
        
        <div className="w-24 h-24 rounded-full bg-card border-2 border-accent flex items-center justify-center mb-4">
          <Gamepad2 className="w-12 h-12 text-accent" />
        </div>
        
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter">
          EduGame <span className="text-accent">MN</span>
        </h1>
        
        <p className="text-xl md:text-2xl text-foreground/80 max-w-2xl">
          Монголын хамгийн анхны хиймэл оюун ухаанд суурилсан, тоглоомчилсон сургалтын систем. Тоглож суралц, өрсөлд, шилдэг нь бол.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full mt-12 mb-12">
          <div className="bg-card/50 p-6 rounded-2xl border border-card-border flex flex-col items-center space-y-3 hover:border-accent transition-colors">
            <Trophy className="w-8 h-8 text-accent" />
            <h3 className="font-semibold">Зэрэглэл ахих</h3>
          </div>
          <div className="bg-card/50 p-6 rounded-2xl border border-card-border flex flex-col items-center space-y-3 hover:border-accent transition-colors">
            <BarChart3 className="w-8 h-8 text-accent" />
            <h3 className="font-semibold">Үнэн зөв статистик</h3>
          </div>
          <div className="bg-card/50 p-6 rounded-2xl border border-card-border flex flex-col items-center space-y-3 hover:border-accent transition-colors">
            <Gamepad2 className="w-8 h-8 text-accent" />
            <h3 className="font-semibold">Сонирхолтой үеүд</h3>
          </div>
          <div className="bg-card/50 p-6 rounded-2xl border border-card-border flex flex-col items-center space-y-3 hover:border-accent transition-colors">
            <Users className="w-8 h-8 text-accent" />
            <h3 className="font-semibold">Найзуудтайгаа өрсөлдөх</h3>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto mt-8">
          <Link href="/login" className="bg-accent text-accent-foreground px-8 py-4 rounded-full font-bold text-lg hover:scale-105 transition-transform">
            Нэвтрэх
          </Link>
          <Link href="/register" className="bg-card border-2 border-primary text-primary-foreground px-8 py-4 rounded-full font-bold text-lg hover:bg-primary/20 transition-colors">
            Шинээр бүртгүүлэх
          </Link>
        </div>

      </div>
    </div>
  );
}
