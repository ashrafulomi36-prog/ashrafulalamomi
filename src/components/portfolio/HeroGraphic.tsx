import { Code2, Bot, Workflow, Rocket } from "lucide-react";

/** Decorative orbit visual, CSS-animated (no JS). Labels stay upright via counter-rotation. */
export function HeroGraphic() {
  const nodes = [
    { Icon: Code2, t: "Web", a: 0 }, { Icon: Bot, t: "AI", a: 90 }, { Icon: Workflow, t: "Automation", a: 180 }, { Icon: Rocket, t: "Product", a: 270 },
  ];
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[26rem]" role="img" aria-label="Decorative orbit: web, AI, automation and product around the letters AO">
      <div className="orb orb-a left-[10%] top-[10%] h-48 w-48" aria-hidden />
      <div className="orb orb-b bottom-[8%] right-[8%] h-44 w-44" aria-hidden />
      <div className="absolute inset-[6%] rounded-full border border-line" aria-hidden />
      <div className="absolute inset-[26%] rounded-full border border-dashed border-line-strong/60 orbit-rev" style={{ borderColor: "var(--line-strong)" }} aria-hidden />
      <div className="orbit absolute inset-[6%]" aria-hidden>
        {nodes.map(({ Icon, t, a }) => (
          <div key={t} className="absolute left-1/2 top-1/2 h-0 w-0" style={{ transform: `rotate(${a}deg) translateY(calc(-1 * var(--r, 11.4rem)))` }}>
            <div style={{ transform: `rotate(${-a}deg)` }}>
              <div className="orbit-rev" style={{ animationDuration: "26s", animationDirection: "reverse" }}>
                <span className="-ml-6 -mt-6 grid h-12 w-12 place-items-center rounded-2xl border border-line-strong bg-surface text-accent shadow-lg" title={t}><Icon size={20} /></span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="absolute inset-0 grid place-items-center" aria-hidden>
        <div className="grid h-28 w-28 place-items-center rounded-full border border-line-strong bg-surface font-display text-4xl shadow-2xl"><span className="shimmer-text">AO</span></div>
      </div>
      <style>{`@media (max-width:1100px){.orbit>div{--r:9.2rem}}`}</style>
    </div>
  );
}
