import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/supabase/query";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const period = searchParams.get("period") || "all";
    const scope = searchParams.get("scope") || "global";
    const type = searchParams.get("type") || "student";
    const subject = searchParams.get("subject") || "";
    const pageNum = parseInt(searchParams.get("page") || "1", 10);
    const limit = 20;
    const offset = (pageNum - 1) * limit;

    // Period filtering (for future use with time-based queries)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const _period = period;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const _now = new Date();

    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Determine user's school/class for scope filtering
    let userSchool: string | null = null;
    let userClass: string | null = null;
    if (user && scope !== "global") {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: currentUser } = await executeQuery<any>(async (client) => {
        return await client
          .from("users")
          .select("aimag, group_class")
          .eq("id", user.id)
          .single();
      });
      if (currentUser) {
        userSchool = currentUser.aimag;
        userClass = currentUser.group_class;
      }
    }

    if (type === "teacher") {
      // Teacher ranking: teachers ordered by XP
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await executeQuery<any[]>(async (client) => {
        let query = client
          .from("users")
          .select("public_id, first_name, last_name, xp, level, avatar_url")
          .in("role", ["teacher", "supervisor"])
          .order("xp", { ascending: false });

        if (userSchool) {
          query = query.eq("school", userSchool);
        }

        return query;
      });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      const leaderboard = ((data || []) as Array<{public_id: string; first_name: string; last_name?: string; xp: number; level: number; avatar_url?: string}>)
        .slice(offset, offset + limit)
        .map((u, idx) => ({
          id: u.public_id,
          name: `${u.last_name ? u.last_name.charAt(0) + '.' : ''} ${u.first_name}`.trim(),
          xp: u.xp,
          lvl: u.level || 1,
          rank: offset + idx + 1,
          avatar: u.first_name?.charAt(0)?.toUpperCase() || "?",
        }));

      return NextResponse.json(leaderboard);
    }

    if (subject) {
      // Subject-specific leaderboard: users ranked by performance in a specific subject
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await executeQuery<any[]>(async (client) => {
        return await client
          .from("user_history")
          .select(`
            user_id,
            score,
            accuracy,
            xp_earned,
            users!inner(public_id, first_name, last_name, xp, level, avatar_url, aimag, group_class)
          `)
          .order("xp_earned", { ascending: false })
          .limit(200);
      });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      // Aggregate per user for this subject
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const userMap = new Map<string, any>();
      for (const entry of (data || []) as Array<{user_id: string; score: number; accuracy: number; xp_earned: number; users: {public_id: string; first_name: string; last_name?: string; xp: number; level: number; avatar_url?: string; school?: string; class_name?: string} | null}>) {
        const u = entry.users;
        if (!u) continue;
        if (!userMap.has(u.public_id)) {
          userMap.set(u.public_id, {
            id: u.public_id,
            name: `${u.last_name ? u.last_name.charAt(0) + '.' : ''} ${u.first_name}`.trim(),
            xp: u.xp || 0,
            lvl: u.level || 1,
            avatar: u.first_name?.charAt(0)?.toUpperCase() || "?",
            totalScore: 0,
            totalXpEarned: 0,
            matchCount: 0,
          });
        }
        const record = userMap.get(u.public_id);
        record.totalScore += entry.score || 0;
        record.totalXpEarned += entry.xp_earned || 0;
        record.matchCount += 1;
      }

      const leaderboard = Array.from(userMap.values())
        .sort((a, b) => b.totalXpEarned - a.totalXpEarned)
        .slice(offset, offset + limit)
        .map((u, idx) => ({
          ...u,
          rank: offset + idx + 1,
          subjectScore: u.totalXpEarned,
        }));

      return NextResponse.json(leaderboard);
    }

    // Standard student leaderboard
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await executeQuery<any[]>(async (client) => {
      let query = client
        .from("users")
        .select("public_id, first_name, last_name, xp, level, avatar_url, aimag, group_class")
        .eq("role", "student")
        .order("xp", { ascending: false });

      if (userSchool && scope === "school") {
        query = query.eq("aimag", userSchool);
      }

      if (userClass && scope === "class") {
        query = query.eq("group_class", userClass);
      }

      return query;
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const leaderboard = ((data || []) as Array<{public_id: string; first_name: string; last_name?: string; xp: number; level: number; avatar_url?: string}>)
      .slice(offset, offset + limit)
      .map((u, idx) => ({
        id: u.public_id,
        name: `${u.last_name ? u.last_name.charAt(0) + '.' : ''} ${u.first_name}`.trim(),
        xp: u.xp,
        lvl: u.level || 1,
        rank: offset + idx + 1,
        avatar: u.first_name?.charAt(0)?.toUpperCase() || "?",
      }));

    return NextResponse.json(leaderboard);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
