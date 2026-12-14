import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getOwner } from "@/lib/auth/owner";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getOwner()) redirect("/control-room");
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <div className="card w-full max-w-md p-8">
        <p className="font-display text-2xl">Control room<span className="text-accent">.</span></p>
        <p className="mt-1 text-sm text-muted">Owner sign-in. Access is restricted.</p>
        {configured ? <LoginForm /> : <p className="error-text mt-6">Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.</p>}
      </div>
    </main>
  );
}
