import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export async function createSupabaseServerClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // The `set` method was called from a Server Component.
          // This can be ignored if you have middleware refreshing
          // user sessions.
        }
      },
    },
  });
}

/** Admin client — service_role түлхүүр ашиглаж RLS тойрч гарна */
let adminClientInstance: ReturnType<typeof createClient> | null = null;

export function getAdminSupabaseClient() {
  if (adminClientInstance) return adminClientInstance;

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;

  if (serviceRoleKey && serviceRoleKey !== "") {
    adminClientInstance = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false },
    });
  }

  return adminClientInstance;
}

/** Schema cache алдааг илрүүлэх (PostgREST "Could not find the table") */
export function isSchemaCacheError(error: unknown): boolean {
  if (typeof error === "object" && error !== null) {
    const msg = String((error as Record<string, unknown>).message || "");
    return msg.includes("Could not find the table");
  }
  return false;
}
