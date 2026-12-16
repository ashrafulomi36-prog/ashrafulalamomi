/** Three decorative, CSS/SVG-animated 3D visuals used on capability cards. */
export function CubeVisual() {
  const faces = ["</>", "{ }", "API", "SQL", "TS", "UI"];
  const t = ["rotateY(0deg)", "rotateY(90deg)", "rotateY(180deg)", "rotateY(-90deg)", "rotateX(90deg)", "rotateX(-90deg)"];
  return (
    <div className="scene3d" aria-hidden>
      <div className="cube-wrap">
        <div className="cube">
          {faces.map((f, i) => <div key={f} className="cube-face" style={{ transform: `${t[i]} translateZ(var(--half))` }}>{f}</div>)}
          <div className="cube-core" />
        </div>
        <div className="ring ring-1" /><div className="ring ring-2" />
      </div>
    </div>
  );
}

export function NeuralVisual() {
  const nodes: [number, number][] = [[40, 110], [40, 200], [40, 290], [160, 70], [160, 160], [160, 250], [160, 340], [280, 110], [280, 200], [280, 290], [380, 200]];
  const links: [number, number][] = [];
  [0, 1, 2].forEach((a) => [3, 4, 5, 6].forEach((b) => links.push([a, b])));
  [3, 4, 5, 6].forEach((a) => [7, 8, 9].forEach((b) => links.push([a, b])));
  [7, 8, 9].forEach((a) => links.push([a, 10]));
  return (
    <div className="scene3d" aria-hidden>
      <svg viewBox="0 0 420 400" className="neural h-full w-full">
        {links.map(([a, b], i) => (
          <line key={i} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke="var(--line-strong)" strokeWidth="1" className="neural-link" style={{ animationDelay: `${(i % 9) * 0.25}s` }} />
        ))}
        {nodes.map(([x, y], i) => (
          <g key={i}><circle cx={x} cy={y} r="14" fill="var(--accent-soft)" className="neural-halo" style={{ animationDelay: `${(i % 6) * 0.3}s` }} /><circle cx={x} cy={y} r="5.5" fill="var(--accent)" /></g>
        ))}
      </svg>
    </div>
  );
}

export function FlowVisual() {
  const pts: [number, number, string][] = [[50, 80, "Trigger"], [190, 200, "Logic"], [330, 80, "API"], [330, 320, "Sheet"], [60, 320, "Notify"]];
  const path = "M50 80 C 120 80, 120 200, 190 200 S 260 80, 330 80 M190 200 C 260 200, 260 320, 330 320 M190 200 C 120 200, 120 320, 60 320";
  return (
    <div className="scene3d" aria-hidden>
      <svg viewBox="0 0 400 400" className="h-full w-full">
        <path d={path} fill="none" stroke="var(--line-strong)" strokeWidth="1.5" strokeDasharray="4 7" className="flow-line" />
        <circle r="5" fill="var(--accent)"><animateMotion dur="4s" repeatCount="indefinite" path="M50 80 C 120 80, 120 200, 190 200 S 260 80, 330 80" /></circle>
        <circle r="5" fill="var(--accent)"><animateMotion dur="4.6s" begin="1s" repeatCount="indefinite" path="M190 200 C 260 200, 260 320, 330 320" /></circle>
        <circle r="5" fill="var(--accent)"><animateMotion dur="3.8s" begin="2s" repeatCount="indefinite" path="M190 200 C 120 200, 120 320, 60 320" /></circle>
        {pts.map(([x, y, t]) => (
          <g key={t} transform={`translate(${x - 44} ${y - 18})`}><rect width="88" height="36" rx="18" fill="var(--surface)" stroke="var(--line-strong)" /><circle cx="18" cy="18" r="4.5" fill="var(--accent)" className="live-dot" /><text x="32" y="22.5" fontSize="12" fill="var(--fg)">{t}</text></g>
        ))}
      </svg>
    </div>
  );
}

export const VISUALS = [CubeVisual, NeuralVisual, FlowVisual];
