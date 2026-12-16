"use client";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";

declare global { interface Window { turnstile?: { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id?: string) => void } } }

export function ContactForm({ turnstileSiteKey }: { turnstileSiteKey?: string }) {
  const [f, setF] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [hp, setHp] = useState("");
  const [token, setToken] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState("");
  const ts = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!turnstileSiteKey || !ts.current) return;
    const render = () => window.turnstile && ts.current && !ts.current.hasChildNodes() && window.turnstile.render(ts.current, { sitekey: turnstileSiteKey, callback: (t: string) => setToken(t) });
    if (window.turnstile) render();
    else { const s = document.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.async = true; s.onload = render; document.head.appendChild(s); }
  }, [turnstileSiteKey]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setState("busy");
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, website: hp, turnstileToken: token }) });
      const j = await r.json();
      if (!r.ok) { setErr(j.error ?? "Could not send your message."); setState("idle"); window.turnstile?.reset(); setToken(""); return; }
      setState("done");
    } catch { setErr("Network error. Please try again."); setState("idle"); }
  }

  if (state === "done") {
    return (
      <div className="card p-8 text-center" role="status">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[var(--accent-soft)] text-accent"><Check aria-hidden /></span>
        <h3 className="h3 font-display mt-4">Message sent</h3>
        <p className="mt-2 text-muted">Thanks — I’ll get back to you soon.</p>
      </div>
    );
  }
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate={false}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="field"><label className="label" htmlFor="c-name">Name <span className="text-accent">*</span></label><input id="c-name" className="input" required minLength={2} maxLength={100} autoComplete="name" value={f.name} onChange={set("name")} /></div>
        <div className="field"><label className="label" htmlFor="c-email">Email <span className="text-accent">*</span></label><input id="c-email" type="email" className="input" required maxLength={200} autoComplete="email" value={f.email} onChange={set("email")} /></div>
        <div className="field"><label className="label" htmlFor="c-phone">Phone / WhatsApp</label><input id="c-phone" type="tel" className="input" maxLength={40} autoComplete="tel" value={f.phone} onChange={set("phone")} /></div>
        <div className="field"><label className="label" htmlFor="c-subject">Subject</label><input id="c-subject" className="input" maxLength={150} value={f.subject} onChange={set("subject")} /></div>
      </div>
      <div className="field"><label className="label" htmlFor="c-msg">Message <span className="text-accent">*</span></label><textarea id="c-msg" className="textarea !min-h-40" required minLength={10} maxLength={5000} value={f.message} onChange={set("message")} /></div>
      <div className="honeypot" aria-hidden><label>Website<input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} /></label></div>
      {turnstileSiteKey && <div ref={ts} />}
      {err && <p role="alert" className="error-text">{err}</p>}
      <div><button className="btn btn-primary" disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Send message"}</button></div>
    </form>
  );
}
