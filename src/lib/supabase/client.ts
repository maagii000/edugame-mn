"use client";

import { createBrowserClient } from "@supabase/ssr";

function isValidSupabaseUrl(value: string | undefined) {
  if (!value) return false;

  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.endsWith(".supabase.co");
  } catch {
    return false;
  }
}

function getStoredProjectUrl() {
  if (typeof window === "undefined") return "";

  const authTokenKey = Object.keys(window.localStorage).find((key) =>
    /^sb-[a-z0-9]+-auth-token$/i.test(key),
  );
  const projectRef = authTokenKey?.match(/^sb-([a-z0-9]+)-auth-token$/i)?.[1];

  return projectRef ? `https://${projectRef}.supabase.co` : "";
}

export function createSupabaseBrowserClient() {
  const configuredSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseUrl = (isValidSupabaseUrl(configuredSupabaseUrl)
    ? configuredSupabaseUrl
    : getStoredProjectUrl()) ?? "";
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!isValidSupabaseUrl(supabaseUrl) || !supabaseAnonKey || supabaseAnonKey === "YOUR_SUPABASE_ANON_KEY") {
    throw new Error("Supabase URL is missing or invalid. Set NEXT_PUBLIC_SUPABASE_URL to https://<project-ref>.supabase.co.");
  }

  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
