import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/supabase/query";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await executeQuery<any[]>(async (supabase) => {
      return await supabase.from("courses").select("*, users!inner(first_name, last_name, role)").order("created_at", { ascending: false });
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

    const { data: userData } = await supabase.from("users").select("role").eq("id", user.id).single();

    if (!userData || (userData.role !== "teacher" && userData.role !== "supervisor")) {
      return NextResponse.json({ error: "Forbidden: Only teachers can create courses." }, { status: 403 });
    }

    const body = await req.json();
    const { subject, grade, title, description, is_public } = body;

    if (!subject || !grade || !title) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }

    const { data, error } = await supabase.from("courses").insert({
      teacher_id: user.id,
      subject,
      grade,
      title,
      description: description || "",
      is_public: is_public ?? true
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
