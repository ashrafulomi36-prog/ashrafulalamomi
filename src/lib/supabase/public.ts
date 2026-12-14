import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function isConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

/** Anonymous, cookie-free client for cacheable public reads. RLS limits it to published content. */
export function createPublicClient(): SupabaseClient | null {
  if (!isConfigured()) return null;
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
