"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { BarChart3, FileText, Home, Image as ImageIcon, Inbox, LogOut, Menu, MessageSquareQuote, Settings, SlidersHorizontal, Tag, User, Briefcase, Wrench, X } from "lucide-react";
import { createBrowserSupabase } from "@/lib/supabase/browser";

const ITEMS = [
  { href: "/control-room", label: "Overview", Icon: BarChart3, exact: true },
  { href: "/control-room/projects", label: "Projects", Icon: Briefcase },
  { href: "/control-room/homepage", label: "Homepage", Icon: Home },
  { href: "/control-room/about", label: "About page", Icon: User },
  { href: "/control-room/services", label: "Services", Icon: Wrench },
  { href: "/control-room/pricing", label: "Pricing", Icon: Tag },
  { href: "/control-room/quotations", label: "Quotations", Icon: FileText },
  { href: "/control-room/enquiries", label: "Enquiries", Icon: Inbox },
  { href: "/control-room/testimonials", label: "Testimonials", Icon: MessageSquareQuote },
  { href: "/control-room/media", label: "Media", Icon: ImageIcon },
  { href: "/control-room/settings", label: "Settings", Icon: Settings },
  { href: "/control-room/features", label: "Features", Icon: SlidersHorizontal },
];

export function AdminNav({ email, unread, newQuotes }: { email: string; unread: number; newQuotes: number }) {
  const path = usePathname(); const router = useRouter(); const [open, setOpen] = useState(false);
  async function out() { await createBrowserSupabase().auth.signOut(); router.replace("/control-room/login"); router.refresh(); }
  const badge = (href: string) => (href.endsWith("enquiries") && unread ? unread : href.endsWith("quotations") && newQuotes ? newQuotes : 0);
  const nav = (
    <nav aria-label="Admin" className="grid gap-1">
      {ITEMS.map(({ href, label, Icon, exact }) => {
        const active = exact ? path === href : path.startsWith(href);
        const b = badge(href);
        return (
          <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${active ? "bg-surface2 text-fg" : "text-muted hover:bg-surface2 hover:text-fg"}`}>
            <Icon size={16} aria-hidden />{label}{b > 0 && <span className="badge badge-warn ml-auto">{b}</span>}
          </Link>);
      })}
    </nav>
  );
  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-bg/90 px-4 py-3 backdrop-blur lg:hidden">
        <span className="font-display text-lg">Control room<span className="text-accent">.</span></span>
        <button className="btn btn-sm !px-2.5" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((v) => !v)}>{open ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}</button>
      </header>
      {open && <div className="fixed inset-x-0 bottom-0 top-[3.4rem] z-20 overflow-y-auto bg-bg p-4 lg:hidden">{nav}<AdminFooter email={email} out={out} /></div>}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col justify-between overflow-y-auto border-r border-line p-4 lg:flex">
        <div><p className="mb-6 px-3 font-display text-xl">Control room<span className="text-accent">.</span></p>{nav}</div>
        <AdminFooter email={email} out={out} />
      </aside>
    </>
  );
}

function AdminFooter({ email, out }: { email: string; out: () => void }) {
  return (
    <div className="mt-6 grid gap-2 border-t border-line pt-4 text-xs text-muted">
      <Link href="/" target="_blank" className="hover:text-fg">View public site ↗</Link>
      <p className="truncate" title={email}>{email}</p>
      <button className="btn btn-sm" onClick={out}><LogOut size={14} aria-hidden />Sign out</button>
    </div>
  );
}
