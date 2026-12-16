import { Header } from "@/components/layout/Header";
import { SceneRoot } from "@/components/three/SceneRoot";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { Cursor } from "@/components/ui/Cursor";
import { Loader } from "@/components/ui/Loader";
import { UiProvider } from "@/components/ui/UiContext";
import { Footer } from "@/components/layout/Footer";
import { getSettings } from "@/lib/data";
import { accentCss, hexToRgb, validAccent } from "@/lib/ui";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const { appearance: a } = await getSettings();
  const accent = validAccent(a.accent);
  const off = a.motion === "off";
  const css = accentCss(accent) + (off ? "*,*::before,*::after{animation:none!important;transition:none!important}" : "");
  return (
    <UiProvider motion={a.motion} short={a.short_copy !== false}>
      {css && <style dangerouslySetInnerHTML={{ __html: css }} />}
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-[var(--accent-fg)]">Skip to content</a>
      {a.intro !== false && !off && <Loader />}
      {a.scene_enabled !== false && !off && <SceneRoot text={a.scene_text || "OMI"} density={a.scene_density} accent={accent ? hexToRgb(accent) : undefined} />}
      {a.smooth_scroll !== false && !off && <SmoothScroll />}
      {a.cursor !== false && !off && <Cursor />}
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </UiProvider>
  );
}
