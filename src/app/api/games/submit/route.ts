import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { session_id, question_id, selected_answer } = await req.json();

    if (!session_id || !question_id || !selected_answer) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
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

    // Get question to verify answer
    const { data: questionData, error: qErr } = await supabase
      .from("questions")
      .select("correct_answer, difficulty")
      .eq("id", question_id)
      .single();

    if (qErr || !questionData) {
      return NextResponse.json({ error: "Invalid question" }, { status: 400 });
    }

    const isCorrect = questionData.correct_answer === selected_answer;
    
    // Calculate XP
    let xpGain = 0;
    if (isCorrect) {
      if (questionData.difficulty === 'easy') xpGain = 10;
      else if (questionData.difficulty === 'medium') xpGain = 20;
      else if (questionData.difficulty === 'hard') xpGain = 30;
    }

    // Update session
    const newAnswers = [...(sessionData.answers || []), { question_id, selected_answer, is_correct: isCorrect }];
    const newScore = sessionData.score + (isCorrect ? 1 : 0);
    const newXpEarned = sessionData.xp_earned + xpGain;

    await supabase
      .from("game_sessions")
      .update({
        answers: newAnswers,
        score: newScore,
        xp_earned: newXpEarned,
        current_question_idx: sessionData.current_question_idx + 1
      })
      .eq("id", session_id);

    // If correct, update user XP and Level
    if (isCorrect) {
      const { data: userData } = await supabase
        .from("users")
        .select("xp, level")
        .eq("id", user.id)
        .single();
        
      if (userData) {
        const newTotalXp = userData.xp + xpGain;
        const newLevel = Math.floor(newTotalXp / 100) + 1; // 100 XP per level

        await supabase
          .from("users")
          .update({ xp: newTotalXp, level: newLevel })
          .eq("id", user.id);
      }
    }

    return NextResponse.json({ isCorrect, xpGain, explanation: isCorrect ? null : questionData.correct_answer }); // Sending correct answer or explanation back
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
