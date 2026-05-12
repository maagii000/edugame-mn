import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/supabase/query";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const lessonId = searchParams.get("lessonId");

    if (!lessonId) {
      return NextResponse.json({ error: "Missing lessonId" }, { status: 400 });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await executeQuery<any[]>(async (supabase) => {
      return await supabase
        .from("questions")
        .select("*")
        .eq("lesson_id", lessonId)
        .order("created_at", { ascending: true });
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data || []);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { lesson_id, type, question_text, options, correct_answer, difficulty, time_limit_seconds, explanation } = body;

    if (!lesson_id || !question_text || !correct_answer) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }

    // Insert question
    const { data, error } = await supabase.from("questions").insert({
      lesson_id,
      type: type || 'multiple_choice',
      question_text,
      options: options || [],
      correct_answer,
      difficulty: difficulty || 'medium',
      time_limit_seconds: time_limit_seconds || 30,
      explanation: explanation || null
    }).select().single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
