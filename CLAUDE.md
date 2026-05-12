# edugame-mn

## Төслийн талаар
Next.js + TypeScript + Supabase + Tailwind CSS бүхий боловсролын тоглоомын веб апп.

## Технологийн стек
- **Frontend:** Next.js, TypeScript, Tailwind CSS
- **Backend:** Supabase (PostgreSQL, Storage, Auth)
- **Deploy:** Vercel

## Supabase
- **Project ref:** `tpnpmbuiuiyxmrpcjxnw`
- **URL:** `https://tpnpmbuiuiyxmrpcjxnw.supabase.co`
- **Dashboard:** https://supabase.com/dashboard/project/tpnpmbuiuiyxmrpcjxnw
- **Setup SQL:** `scripts/supabase-setup.sql` (бүрэн, 1 удаа run хийсэн)
- **Status:** ✅ Бүрэн тохируулагдсан, API ажиллаж байна
- **Tables:** users, schools, courses, lessons, questions, game_sessions, leaderboard_entries, friendships, user_history

## Чухал командууд
```bash
# Dev server
npm run dev

# Supabase migrations хэрэглэх
npx supabase db push
```
