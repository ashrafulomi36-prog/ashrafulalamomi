"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { LazyMotion, domAnimation, m, useMotionTemplate, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useEffect, useRef, useState, type MouseEvent } from "react";

export type ReelProject = { slug: string; title: string; description: string; category?: string; status: string; tech: string[]; cover: string | null; alt: string };
const HUES = [28, 215, 150, 330, 260, 190];
const CARD = 54, GAP = 5, PAD = 9; // vw (desktop pinned reel)

export function ReelCardLink({ p, i }: { p: ReelProject; i: number }) {
  const hue = HUES[i % HUES.length];
  const onMove = (e: MouseEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <Link href={`/work/${p.slug}`} onMouseMove={onMove} data-cursor-label="VIEW" className="reel-card group" aria-label={`${p.title} — view case study`}>
      <div className="absolute inset-0">
        {p.cover ? <Image src={p.cover} alt="" fill sizes="(min-width:768px) 54vw, 78vw" className="object-cover" /> : (
          <div className="absolute inset-0" style={{ background: `radial-gradient(120% 90% at 15% 10%, hsl(${hue} 75% 55% / .6), transparent 60%), radial-gradient(90% 90% at 95% 95%, hsl(${(hue + 70) % 360} 75% 50% / .4), transparent 60%), var(--surface-2)` }}>
            <div className="grid-bg absolute inset-0" />
          </div>
        )}
      </div>
      <span className="outline-num pointer-events-none absolute -right-2 -top-4 text-[11rem] opacity-60 md:text-[15rem]" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
      <div className="reel-glare" aria-hidden />
      <div className="reel-shade" />
      <div className="absolute inset-x-0 bottom-0 p-6 md:p-9" style={{ transform: "translateZ(60px)" }}>
        <div className="mb-3 flex flex-wrap gap-2">
          {p.category && <span className="chip bg-bg/60 backdrop-blur">{p.category}</span>}
          <span className="chip chip-accent bg-bg/60 backdrop-blur">{p.status}</span>
        </div>
        <div className="flex items-end justify-between gap-5">
          <div className="min-w-0">
            <h3 className="font-display break-words text-3xl leading-none md:text-6xl">{p.title}</h3>
            {p.description && <p className="mt-3 line-clamp-1 max-w-xl text-sm text-fg/80 md:text-base">{p.description}</p>}
          </div>
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-line-strong bg-bg/60 backdrop-blur transition-all duration-300 group-hover:rotate-45 group-hover:bg-accent group-hover:text-[var(--accent-fg)] md:h-20 md:w-20"><ArrowUpRight size={26} aria-hidden /></span>
        </div>
      </div>
    </Link>
  );
}

function Card({ p, i, n, prog, card }: { p: ReelProject; i: number; n: number; prog: MotionValue<number>; card: number }) {
  const d = useTransform(prog, (v) => i - v * (n - 1));
  const rotY = useTransform(d, (x) => Math.max(-32, Math.min(32, x * -20)));
  const z = useTransform(d, (x) => -Math.min(2, Math.abs(x)) * 160);
  const sc = useTransform(d, (x) => 1 - Math.min(1.5, Math.abs(x)) * 0.07);
  const op = useTransform(d, (x) => 1 - Math.min(1.5, Math.abs(x)) * 0.32);
  return (
    <m.div style={{ rotateY: rotY, z, scale: sc, opacity: op, width: `${card}vw`, flex: "none" }} className="reel-card-wrap">
      <ReelCardLink p={p} i={i} />
    </m.div>
  );
}

/** Phones: native horizontal swipe carousel (vertical scroll stays normal page scroll). Cards tilt in 3D by position. */
export function MobileReel({ projects }: { projects: ReelProject[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    let raf = 0;
    const update = () => {
      const c = el.scrollLeft + el.clientWidth / 2; let best = 0, bd = 1e9;
      (Array.from(el.children) as HTMLElement[]).forEach((li, i) => {
        const d = (li.offsetLeft + li.offsetWidth / 2 - c) / el.clientWidth;
        const k = Math.max(-1, Math.min(1, d)), inner = li.firstElementChild as HTMLElement;
        inner.style.transform = `perspective(900px) rotateY(${k * -26}deg) scale(${1 - Math.abs(k) * 0.1})`;
        inner.style.opacity = String(1 - Math.abs(k) * 0.45);
        if (Math.abs(d) < bd) { bd = Math.abs(d); best = i; }
      });
      setActive(best);
    };
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    el.addEventListener("scroll", on, { passive: true }); update();
    return () => { el.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [projects.length]);
  return (
    <div>
      <ul ref={ref} className="no-sb flex snap-x snap-mandatory gap-4 overflow-x-auto px-[11vw] py-6" aria-label="Projects — swipe sideways">
        {projects.map((p, i) => <li key={p.slug} className="w-[78vw] shrink-0 snap-center"><div className="will-change-transform"><ReelCardLink p={p} i={i} /></div></li>)}
      </ul>
      <div className="flex items-center justify-center gap-2 pb-2" aria-hidden>
        {projects.map((p, i) => <span key={p.slug} className={`h-1.5 rounded-full transition-all ${i === active ? "w-6 bg-accent" : "w-1.5 bg-[var(--line-strong)]"}`} />)}
        <span className="ml-3 text-[10px] uppercase tracking-[0.2em] text-muted">Swipe</span>
      </div>
    </div>
  );
}

/** Pinned section: vertical scroll drives a horizontal 3D carousel of projects. */
export function WorkReel({ projects }: { projects: ReelProject[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const n = projects.length;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const prog = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  const shift = PAD * 2 + n * CARD + (n - 1) * GAP - 100;
  const x = useTransform(prog, [0, 1], ["0vw", `-${Math.max(0, shift)}vw`]);
  const bar = useMotionTemplate`${useTransform(prog, [0, 1], [0, 100])}%`;
  const counter = useTransform(prog, (v) => String(Math.min(n, Math.round(v * (n - 1)) + 1)).padStart(2, "0"));
  return (
    <LazyMotion features={domAnimation} strict>
      <div ref={ref} style={{ height: `${n * 80 + 40}vh` }} className="relative">
        <div className="reel-stage sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
          <m.div style={{ x, paddingLeft: `${PAD}vw`, paddingRight: `${PAD}vw`, transformStyle: "preserve-3d", gap: `${GAP}vw` }} className="flex items-center">
            {projects.map((p, i) => <Card key={p.slug} p={p} i={i} n={n} prog={prog} card={CARD} />)}
          </m.div>
          <div className="container-x pointer-events-none absolute inset-x-0 bottom-8 flex items-center gap-6">
            <m.span className="font-display text-2xl tabular-nums">{counter}</m.span>
            <div className="h-px flex-1 bg-[var(--line)]"><m.div style={{ width: bar }} className="h-px bg-accent" /></div>
            <span className="font-display text-2xl tabular-nums text-muted">{String(n).padStart(2, "0")}</span>
          </div>
        </div>
      </div>
    </LazyMotion>
  );
}
