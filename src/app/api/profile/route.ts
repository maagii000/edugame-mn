import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/supabase/query";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const publicId = searchParams.get("publicId");

    if (!publicId) {
      return NextResponse.json({ error: "Missing publicId" }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Fetch profile
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: profile, error } = await executeQuery<any>(async (client) => {
      return await client
        .from("users")
        .select("id, public_id, first_name, last_name, xp, level, avatar_url")
        .eq("public_id", publicId)
        .single();
    });

    if (error || !profile) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Fetch stats
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: history } = await executeQuery<any[]>(async (client) => {
      return await client
        .from("user_history")
        .select("score, accuracy, xp_earned, played_at, game_sessions(course_id, courses(subject))")
        .eq("user_id", profile.id)
        .order("played_at", { ascending: false })
        .limit(30);
    });

    const totalMatches = history ? history.length : 0;

    let friendStatus = "none";
    if (user && user.id !== profile.id) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: fData } = await executeQuery<any>(async (client) => {
        return await client
          .from("friendships")
          .select("status, user_id, friend_id")
          .or(`and(user_id.eq.${user.id},friend_id.eq.${profile.id}),and(user_id.eq.${profile.id},friend_id.eq.${user.id})`)
          .single();
      });

      if (fData) {
        if (fData.status === "accepted") friendStatus = "accepted";
        else if (fData.status === "pending" && fData.user_id === user.id) friendStatus = "pending_sent";
        else if (fData.status === "pending" && fData.friend_id === user.id) friendStatus = "pending_received";
      }
    }

    return NextResponse.json({
      id: profile.public_id,
      name: `${profile.last_name ? profile.last_name.charAt(0) + '.' : ''} ${profile.first_name}`.trim(),
      level: profile.level,
      xp: profile.xp,
      avatar: profile.first_name.charAt(0).toUpperCase(),
      totalMatches,
      friendStatus,
      isSelf: user?.id === profile.id,
      history: history || []
    });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
