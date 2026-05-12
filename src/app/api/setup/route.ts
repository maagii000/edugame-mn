import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const MIGRATIONS = [
  { name: "001_initial_schema", path: "001_initial_schema.sql" },
  { name: "002_user_triggers", path: "002_user_triggers.sql" },
  { name: "003_storage", path: "003_storage.sql" },
];

export async function GET() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!serviceRoleKey || !supabaseUrl) {
    return NextResponse.json({
      status: "error",
      message: "Supabase тохиргоо дутуу байна.",
      solution: ".env.local файлд NEXT_PUBLIC_SUPABASE_URL болон SUPABASE_SERVICE_ROLE_KEY-г оруулна уу."
    }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);

  // Check if tables exist
  let tablesMissing = false;
  const tables = ["users", "schools", "courses", "lessons", "questions", "game_sessions", "leaderboard_entries", "friendships", "user_history"];

  for (const table of tables) {
    try {
      const { error } = await supabase.from(table).select("count", { count: "exact", head: true });
      if (error) {
        tablesMissing = true;
        break;
      }
    } catch {
      tablesMissing = true;
      break;
    }
  }

  if (!tablesMissing) {
    return NextResponse.json({
      status: "ok",
      message: "Бүх хүснэгтүүд үүссэн байна.",
      tables
    });
  }

  return NextResponse.json({
    status: "setup_required",
    message: "Хүснэгтүүд үүсээгүй байна.",
    instructions: [
      "1. Supabase Dashboard-д нэвтрэх: https://supabase.com/dashboard",
      `2. Проект сонгох: ${new URL(supabaseUrl).hostname.split('.')[0]}`,
      "3. SQL Editor хэсэг рүү орох",
      "4. supabase/migrations/001_initial_schema.sql файлыг хуулаад Run хийх",
      "5. supabase/migrations/002_user_triggers.sql файлыг хуулаад Run хийх",
      "6. supabase/migrations/003_storage.sql файлыг хуулаад Run хийх"
    ],
    migrationFiles: MIGRATIONS.map(m => `supabase/migrations/${m.path}`)
  });
}
