import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { executeQuery } from "@/lib/supabase/query";

/** Rank thresholds and names */
const RANK_TIERS = [
  { min: 5000, name: "Домог", color: "text-yellow-400", bg: "bg-yellow-400/10", border: "border-yellow-400/30", icon: "Crown" },
  { min: 3500, name: "Алмаз", color: "text-sky-300", bg: "bg-sky-300/10", border: "border-sky-300/30", icon: "Diamond" },
  { min: 2000, name: "Платин", color: "text-emerald-400", bg: "bg-emerald-400/10", border: "border-emerald-400/30", icon: "Award" },
  { min: 1000, name: "Алтан", color: "text-amber-400", bg: "bg-amber-400/10", border: "border-amber-400/30", icon: "Medal" },
  { min: 500, name: "Мөнгөн", color: "text-gray-300", bg: "bg-gray-300/10", border: "border-gray-300/30", icon: "Medal" },
  { min: 0, name: "Хүрэл", color: "text-orange-600", bg: "bg-orange-600/10", border: "border-orange-600/30", icon: "Shield" },
];

function getRank(mmr: number) {
  for (const tier of RANK_TIERS) {
    if (mmr >= tier.min) return tier;
  }
  return RANK_TIERS[RANK_TIERS.length - 1];
}

function getNextRank(mmr: number) {
  for (let i = 0; i < RANK_TIERS.length - 1; i++) {
    if (mmr >= RANK_TIERS[i].min) continue;
    return { nextName: RANK_TIERS[i].name, nextMin: RANK_TIERS[i].min, currentMin: i > 0 ? RANK_TIERS[i - 1].min : 0 };
  }
  return null; // Already max rank
}

const SUBJECT_LIST = ["Нийгэм судлал", "Биологи", "Газар зүй", "Эрүүл мэнд"];

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user data
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: userData, error: userErr } = await executeQuery<any>(async (client) => {
      return await client
        .from("users")
        .select("xp, level")
        .eq("id", user.id)
        .single();
    });

    if (userErr || !userData) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get subject-based stats from history joined with game_sessions -> courses
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: historyData } = await executeQuery<any[]>(async (client) => {
      return await client
        .from("user_history")
        .select(`
          score, accuracy, xp_earned,
          game_sessions!inner(
            course_id,
            courses!inner(subject)
          )
        `)
        .eq("user_id", user.id)
        .order("played_at", { ascending: false });
    });

    const overallXp = userData.xp || 0;
    const overallLevel = userData.level || 1;

    // Compute per-subject stats
    const subjectStats: Record<string, { totalScore: number; totalXp: number; count: number; avgAccuracy: number; totalAccuracy: number }> = {};
    let totalMatches = 0;
    let totalAccuracy = 0;
    let totalScore = 0;

    for (const entry of historyData || []) {
      const subject = entry.game_sessions?.courses?.subject;
      if (!subject) continue;

      if (!subjectStats[subject]) {
        subjectStats[subject] = { totalScore: 0, totalXp: 0, count: 0, avgAccuracy: 0, totalAccuracy: 0 };
      }

      subjectStats[subject].totalScore += entry.score || 0;
      subjectStats[subject].totalXp += entry.xp_earned || 0;
      subjectStats[subject].count += 1;
      subjectStats[subject].totalAccuracy += entry.accuracy || 0;
      totalAccuracy += entry.accuracy || 0;
      totalScore += entry.score || 0;
      totalMatches += 1;
    }

    // MMR is based on total XP per subject (proportionally distributed)
    const subjects = SUBJECT_LIST.map((subject) => {
      const stat = subjectStats[subject];
      if (!stat || stat.count === 0) {
        return {
          subject,
          rank: "Хүрэл",
          rankColor: "text-orange-600",
          progress: 0,
          mmr: 0,
          totalMatches: 0,
          avgAccuracy: 0,
        };
      }

      const mmr = Math.round(stat.totalXp * 0.5 + stat.totalScore * 0.3 + stat.count * 10);
      const rankInfo = getRank(mmr);
      const nextRankInfo = getNextRank(mmr);

      let progress = 100;
      if (nextRankInfo) {
        const range = nextRankInfo.nextMin - nextRankInfo.currentMin;
        const currentProgress = mmr - nextRankInfo.currentMin;
        progress = Math.min(100, Math.round((currentProgress / range) * 100));
      }

      const avgAccuracy = stat.count > 0 ? Math.round(stat.totalAccuracy / stat.count) : 0;

      return {
        subject,
        rank: rankInfo.name,
        rankColor: rankInfo.color,
        progress,
        mmr,
        totalMatches: stat.count,
        avgAccuracy,
        tierIcon: rankInfo.icon,
      };
    });

    // Active subjects = subjects with at least 1 match
    const activeSubjects = subjects.filter((s) => s.totalMatches > 0).length;

    const overallAvgAccuracy = totalMatches > 0 ? Math.round(totalAccuracy / totalMatches) : 0;

    const response = {
      overallXp,
      overallLevel,
      avgAccuracy: overallAvgAccuracy,
      activeSubjects: activeSubjects || subjects.length,
      totalMatches,
      totalScore,
      subjects,
    };

    return NextResponse.json(response);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
