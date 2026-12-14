/** Decorative, zero-JS SVG: an idea → build → automate → ship pipeline. Animated with CSS only. */
export function HeroGraphic() {
  const nodes = [
    { x: 60, y: 70, t: "Problem" }, { x: 250, y: 40, t: "Design" }, { x: 250, y: 190, t: "Build" },
    { x: 440, y: 115, t: "Automate" }, { x: 600, y: 230, t: "Ship" },
  ];
  const links = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]];
  return (
    <svg viewBox="0 0 680 300" className="h-auto w-full" role="img" aria-label="Diagram: a problem becomes a design, is built, automated and shipped">
      <defs>
        <linearGradient id="hg" x1="0" x2="1"><stop offset="0" stopColor="var(--line-strong)" /><stop offset="1" stopColor="var(--accent)" /></linearGradient>
      </defs>
      {links.map(([a, b], i) => (
        <path key={i} className="flow-line" d={`M${nodes[a].x + 44} ${nodes[a].y + 16} C ${nodes[a].x + 120} ${nodes[a].y + 16}, ${nodes[b].x - 70} ${nodes[b].y + 16}, ${nodes[b].x} ${nodes[b].y + 16}`} fill="none" stroke="url(#hg)" strokeWidth="1.5" />
      ))}
      {nodes.map((n, i) => (
        <g key={n.t} transform={`translate(${n.x - 44} ${n.y - 6})`}>
          <rect width="104" height="44" rx="22" fill="var(--surface)" stroke={i === nodes.length - 1 ? "var(--accent)" : "var(--line-strong)"} />
          <circle cx="22" cy="22" r="5" fill="var(--accent)" className={i === nodes.length - 1 ? "live-dot" : ""} />
          <text x="38" y="26.5" fontSize="13" fill="var(--fg)" fontFamily="var(--font-sans), sans-serif">{n.t}</text>
        </g>
      ))}
    </svg>
  );
}
