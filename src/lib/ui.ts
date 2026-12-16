/** Trim long copy for the public site. Prefers the first sentence; otherwise cuts at a word boundary. */
export function brief(text: string | null | undefined, max = 80, on = true): string {
  if (!text) return "";
  const s = text.trim().replace(/\s+/g, " ");
  if (!on || s.length <= max) return s;
  const first = s.match(/^.+?[.!?](\s|$)/)?.[0].trim();
  if (first && first.length <= max) return first;
  const cut = s.slice(0, max);
  return cut.slice(0, Math.max(20, cut.lastIndexOf(" "))).replace(/[,;:\-–—\s]+$/, "") + "…";
}

const HEX = /^#[0-9a-f]{6}$/i;
export function validAccent(c: string | undefined): string | null { return c && HEX.test(c) ? c.toLowerCase() : null; }
export function hexToRgb(c: string): [number, number, number] { return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255) as [number, number, number]; }
export function accentCss(c: string | null): string {
  if (!c) return "";
  const [r, g, b] = hexToRgb(c);
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return `:root,:root[data-theme]{--accent:${c};--accent-soft:color-mix(in srgb,${c} 16%,transparent);--accent-fg:${lum > 0.55 ? "#0b0c10" : "#ffffff"}}`;
}
