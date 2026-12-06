import { ReactLenis } from "lenis/react";
import PageTransition from "../../components/layout/PageTransition";
import SiteChrome from "../../components/layout/SiteChrome";
import { HeroSceneProvider } from "@/components/sections/hero/HeroSceneContext";
import { SanityLive } from "@/sanity/lib/live";

export const revalidate = 60;

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="site-text antialiased">
      <HeroSceneProvider>
        <ReactLenis root />
        <PageTransition />
        <SiteChrome />
        {children}
        <SanityLive />
      </HeroSceneProvider>
    </div>
  );
}
