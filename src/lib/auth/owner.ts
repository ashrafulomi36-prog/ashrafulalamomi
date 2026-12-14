import "server-only";
import { redirect } from "next/navigation";
import { createUserClient } from "@/lib/supabase/server";

export interface OwnerSession { email: string; id: string }

/**
 * Server-verified owner check. Never trusts client state or user metadata:
 *  1. supabase.auth.getUser() validates the JWT with the Auth server.
 *  2. public.is_owner() checks the email against the private owner_allowlist table.
 * RLS independently enforces the same rule on every table, so a bug here cannot expose data.
 */
export async function getOwner(): Promise<OwnerSession | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return null;
  const supabase = await createUserClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user?.email) return null;
  const { data: ok, error: rpcErr } = await supabase.rpc("is_owner");
  if (rpcErr || ok !== true) return null;
  return { email: data.user.email, id: data.user.id };
}

export async function requireOwner(): Promise<OwnerSession> {
  const owner = await getOwner();
  if (!owner) redirect("/control-room/login");
  return owner;
}
