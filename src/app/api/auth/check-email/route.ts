import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

type CheckEmailBody = {
  email?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CheckEmailBody;
    const email = body.email?.trim().toLowerCase();

    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey || supabaseUrl === "YOUR_SUPABASE_URL" || serviceRoleKey === "YOUR_SUPABASE_SERVICE_ROLE_KEY") {
      return NextResponse.json({ error: "Server auth configuration is missing." }, { status: 500 });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    let page = 1;
    const perPage = 200;
    let exists = false;
    let providers: string[] = [];

    while (true) {
      const { data, error } = await adminClient.auth.admin.listUsers({
        page,
        perPage,
      });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      const users = data.users ?? [];
      const matchedUser = users.find((user) => (user.email ?? "").toLowerCase() === email);
      exists = !!matchedUser;

      if (matchedUser) {
        const identityProviders = (matchedUser.identities ?? [])
          .map((identity) => identity.provider)
          .filter((provider): provider is string => typeof provider === "string" && provider.length > 0);
        const appProvider = matchedUser.app_metadata?.provider;
        const mergedProviders = [...identityProviders, ...(typeof appProvider === "string" && appProvider.length > 0 ? [appProvider] : [])];
        providers = Array.from(new Set(mergedProviders));
      }

      if (exists || users.length < perPage) {
        break;
      }

      page += 1;
    }

    return NextResponse.json({ exists, providers });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
