import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/supabase/query";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId");

    if (!courseId) {
      return NextResponse.json({ error: "Missing courseId" }, { status: 400 });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await executeQuery<any[]>(async (supabase) => {
      return await supabase
        .from("lessons")
        .select("*, questions(count)")
        .eq("course_id", courseId)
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
    const { course_id, title, chapter, topic, source_pdf_id, youtube_url_mn, youtube_url_en } = body;

    if (!course_id || !title) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }

    // Verify user owns the course or is a supervisor
    const { data: courseData } = await supabase.from("courses").select("teacher_id").eq("id", course_id).single();
    const { data: userData } = await supabase.from("users").select("role").eq("id", user.id).single();

    if (!courseData || !userData || (userData.role !== "supervisor" && courseData.teacher_id !== user.id)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { data, error } = await supabase.from("lessons").insert({
      course_id,
      title,
      chapter: chapter || null,
      topic: topic || null,
      source_pdf_id: source_pdf_id || null,
      youtube_url_mn: youtube_url_mn || null,
      youtube_url_en: youtube_url_en || null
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
