import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { session_id } = await req.json();

    if (!session_id) {
      return NextResponse.json({ error: "Missing session_id" }, { status: 400 });
    }

    // Get session
    const { data: sessionData, error: sessionErr } = await supabase
      .from("game_sessions")
      .select("*")
      .eq("id", session_id)
      .single();

    if (sessionErr || !sessionData || sessionData.user_id !== user.id) {
      return NextResponse.json({ error: "Invalid session" }, { status: 400 });
    }

    // Mark session as completed
    await supabase
      .from("game_sessions")
      .update({
        status: 'completed',
        ended_at: new Date().toISOString()
      })
      .eq("id", session_id);

    // Calculate accuracy
    const totalQuestions = sessionData.answers?.length || 1; // avoid div by 0
    const correctCount = sessionData.score;
    const accuracy = (correctCount / totalQuestions) * 100;

    // Insert into history
    await supabase
      .from("user_history")
      .insert({
        user_id: user.id,
        session_id: session_id,
        score: sessionData.score,
        xp_earned: sessionData.xp_earned,
        accuracy: parseFloat(accuracy.toFixed(2))
      });

    return NextResponse.json({ success: true, xpEarned: sessionData.xp_earned, score: sessionData.score });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
