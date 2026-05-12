import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q")?.trim() || "";
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = 20;
    const offset = (page - 1) * limit;

    if (!query || query.length === 0) {
      return NextResponse.json({ users: [], total: 0 });
    }

    const supabase = await createSupabaseServerClient();

    const isNumeric = /^\d+$/.test(query);

    let dbQuery;
    if (isNumeric && query.length === 7) {
      // Search by 7-digit ID exactly
      dbQuery = supabase
        .from("users")
        .select("public_id, first_name, last_name, level, xp, avatar_url, role")
        .eq("public_id", query);
    } else {
      // Search by name
      dbQuery = supabase
        .from("users")
        .select("public_id, first_name, last_name, level, xp, avatar_url, role")
        .or(`first_name.ilike.%${query}%,last_name.ilike.%${query}%`);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await dbQuery.order("xp", { ascending: false }).range(offset, offset + limit - 1) as any;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const users = (data || []).map((u: any) => ({
      id: u.public_id,
      name: `${u.last_name ? u.last_name.charAt(0) + '.' : ''} ${u.first_name}`.trim(),
      level: u.level || 1,
      xp: u.xp || 0,
      avatar: u.first_name?.charAt(0)?.toUpperCase() || "?",
      role: u.role || "student",
    }));

    return NextResponse.json({ users, total: users.length });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
