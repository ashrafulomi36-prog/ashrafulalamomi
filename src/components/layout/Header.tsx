import { getSettings } from "@/lib/data";
import { NavClient, type NavItem } from "./NavClient";

const ALL: { key: string; href: string; label: string }[] = [
  { key: "work", href: "/work", label: "Work" },
  { key: "services", href: "/services", label: "Services" },
  { key: "pricing", href: "/pricing", label: "Pricing" },
  { key: "quote", href: "/quote", label: "Quote" },
  { key: "about", href: "/about", label: "About" },
  { key: "contact", href: "/contact", label: "Contact" },
];

export async function Header() {
  const { nav, general, labels } = await getSettings();
  const items: NavItem[] = ALL.filter((i) => nav[i.key] !== false).map(({ key, href, label }) => ({ href, label: labels[key] || label }));
  const cta = nav.quote !== false ? { href: "/quote", label: labels.cta || "Get a quote" } : null;
  return <NavClient items={items} brand={general.short_name || "Omi"} cta={cta} />;
}
