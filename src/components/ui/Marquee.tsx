/** CSS-only infinite marquee. Pauses on hover; static for reduced motion. */
export function Marquee({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  if (items.length === 0) return null;
  const row = (hidden: boolean) => (
    <ul className="marquee-row" aria-hidden={hidden || undefined}>
      {items.map((t, i) => <li key={`${t}-${i}`} className="marquee-item"><span className="marquee-dot" aria-hidden />{t}</li>)}
    </ul>
  );
  return (
    <div className={`marquee ${reverse ? "marquee-rev" : ""}`} role="presentation">
      <div className="marquee-track">{row(false)}{row(true)}</div>
    </div>
  );
}
