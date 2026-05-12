import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { target_public_id, action } = await req.json();

    if (!target_public_id || !action) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // Find target user
    const { data: targetUser } = await supabase
      .from("users")
      .select("id")
      .eq("public_id", target_public_id)
      .single();

    if (!targetUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (targetUser.id === user.id) {
      return NextResponse.json({ error: "Cannot add yourself" }, { status: 400 });
    }

    if (action === "request") {
      const { error } = await supabase.from("friendships").insert({
        user_id: user.id,
        friend_id: targetUser.id,
        status: "pending"
      });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true });
    } 
    
    if (action === "accept") {
      const { error } = await supabase.from("friendships")
        .update({ status: "accepted" })
        .match({ user_id: targetUser.id, friend_id: user.id });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
