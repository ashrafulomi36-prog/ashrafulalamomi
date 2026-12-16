import Link from "next/link";
import { getSettings } from "@/lib/data";
import { safeUrl, whatsappLink } from "@/lib/utils/site";
import { GithubIcon, LinkedinIcon, WhatsappIcon } from "@/components/ui/icons";

export async function Footer() {
  const { contact, footer, general } = await getSettings();
  const social = [
    { href: safeUrl(contact.github), label: "GitHub", Icon: GithubIcon },
    { href: safeUrl(contact.linkedin), label: "LinkedIn", Icon: LinkedinIcon },
    { href: whatsappLink(contact.whatsapp), label: "WhatsApp", Icon: WhatsappIcon },
  ].filter((s) => s.href);
  return (
    <footer className="border-t border-line">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl">{general.short_name || "Omi"}<span className="text-accent">.</span></p>
          {footer.text && <p className="mt-3 max-w-sm text-sm text-muted">{footer.text}</p>}
          {footer.show_social && social.length > 0 && (
            <ul className="mt-5 flex gap-2">
              {social.map(({ href, label, Icon }) => (
                <li key={label}><a href={href!} target="_blank" rel="noopener noreferrer" aria-label={label} className="btn btn-sm !px-2.5"><Icon width={16} height={16} /></a></li>
              ))}
            </ul>
          )}
        </div>
        <nav aria-label="Footer" className="grid content-start gap-2 text-sm">
          <p className="eyebrow mb-2">Explore</p>
          {[["/work", "Selected work"], ["/services", "Services"], ["/pricing", "Pricing"], ["/quote", "Quotation builder"], ["/about", "About"], ["/contact", "Contact"]].map(([h, l]) => (
            <Link key={h} href={h} className="text-muted hover:text-fg">{l}</Link>
          ))}
        </nav>
        <div className="grid content-start gap-2 text-sm">
          <p className="eyebrow mb-2">Get in touch</p>
          {contact.email && <a className="text-muted hover:text-fg" href={`mailto:${contact.email}`}>{contact.email}</a>}
          {contact.phone && <a className="text-muted hover:text-fg" href={`tel:${contact.phone.replace(/\s/g, "")}`}>{contact.phone}</a>}
          {contact.location && <p className="text-muted">{contact.location}</p>}
        </div>
      </div>
      <div className="border-t border-line">
        <p className="container-x py-5 text-xs text-muted">© {new Date().getFullYear()} Ashraful Alam Omi. All rights reserved.</p>
      </div>
    </footer>
  );
}
