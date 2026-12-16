"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { ThemeToggle } from "./ThemeToggle";

export interface NavItem { href: string; label: string }

export function NavClient({ items, brand, cta }: { items: NavItem[]; brand: string; cta: NavItem | null }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);
  const active = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/" className="font-display text-xl tracking-tight" aria-label={`${brand} — home`}>
          {brand}<span className="text-accent">.</span>
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {items.map((i) => (
            <Link key={i.href} href={i.href} aria-current={active(i.href) ? "page" : undefined}
              className={`rounded-full px-3.5 py-2 text-sm transition-colors ${active(i.href) ? "bg-surface2 text-fg" : "text-muted hover:text-fg"}`}>
              {i.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {cta && <Link href={cta.href} className="btn btn-primary btn-sm hidden sm:inline-flex">{cta.label}</Link>}
          <button type="button" className="btn btn-sm !px-2.5 lg:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((v) => !v)}>
            {open ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
          </button>
        </div>
      </div>
    </header>
      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-16 z-30 overflow-y-auto bg-bg/80 backdrop-blur-xl lg:hidden">
          <nav aria-label="Mobile" className="container-x flex flex-col py-6">
            {items.map((i, idx) => (
              <Link key={i.href} href={i.href} aria-current={active(i.href) ? "page" : undefined}
                style={{ animationDelay: `${0.05 + idx * 0.06}s` }} className={`menu-link flex items-baseline justify-between border-b border-line py-4 font-display text-5xl ${active(i.href) ? "text-accent" : ""}`}>
                {i.label}<span className="font-sans text-xs text-muted">0{idx + 1}</span>
              </Link>
            ))}
            {cta && <Link href={cta.href} className="btn btn-primary mt-8">{cta.label}</Link>}
          </nav>
        </div>
      )}
    </>
  );
}
