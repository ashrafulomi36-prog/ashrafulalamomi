import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { getSettings } from "@/lib/data";
import { brief } from "@/lib/ui";
import { safeUrl, whatsappLink } from "@/lib/utils/site";
import { PageHeader } from "@/components/ui/PageHeader";
import { ContactForm } from "@/components/portfolio/ContactForm";
import { GithubIcon, LinkedinIcon, WhatsappIcon } from "@/components/ui/icons";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Ashraful Alam Omi to discuss a website, AI system or automation project.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const { contact, pages } = await getSettings();
  const links = [
    { href: safeUrl(contact.linkedin), label: "LinkedIn", Icon: LinkedinIcon },
    { href: safeUrl(contact.github), label: "GitHub", Icon: GithubIcon },
    { href: whatsappLink(contact.whatsapp), label: "WhatsApp", Icon: WhatsappIcon },
  ].filter((l) => l.href);
  return (
    <>
      <PageHeader index="07" label="Contact" title={pages.contact_title || "Let’s talk."} intro={pages.contact_intro_short || brief(contact.intro, 80) || undefined} />
      <section className="section container-x grid gap-12 lg:grid-cols-[1.3fr_1fr]">
        <ContactForm turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined} />
        <aside className="grid content-start gap-8">
          <div className="card grid gap-4 p-6 text-sm">
            {contact.email && <a href={`mailto:${contact.email}`} className="flex items-center gap-3 hover:text-accent"><Mail size={18} className="text-accent" aria-hidden />{contact.email}</a>}
            {contact.phone && <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="flex items-center gap-3 hover:text-accent"><Phone size={18} className="text-accent" aria-hidden />{contact.phone}</a>}
            {contact.location && <p className="flex items-center gap-3"><MapPin size={18} className="text-accent" aria-hidden />{contact.location}</p>}
            {links.map(({ href, label, Icon }) => <a key={label} href={href!} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-accent"><Icon width={18} height={18} className="text-accent" />{label}</a>)}
          </div>
          <div className="card p-6">
            <h2 className="font-display text-xl">Have a defined project?</h2>
            <p className="mt-2 text-sm text-muted">Skip the back-and-forth: build an itemised estimate in a few minutes.</p>
            <Link href="/quote" className="btn btn-primary mt-5">Start a project enquiry<ArrowRight size={16} aria-hidden /></Link>
          </div>
        </aside>
      </section>
    </>
  );
}
