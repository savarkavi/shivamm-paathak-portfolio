"use client";

import type { AboutPageContent, LatestProject } from "@/sanity/lib/queries";
import { useState } from "react";
import UnicornScene from "unicornstudio-react/next";
import HeroFooter from "./HeroFooter";
import { useHeroScene } from "./HeroSceneContext";
import LoadingScreen from "./LoadingScreen";
import { UNICORN_STUDIO_SDK_URL } from "@/lib/unicorn";
import { WovenLightHero } from "./WovenLightHero";

type HeroProps = {
  aboutInfo?: AboutPageContent | null;
  latestProjects: LatestProject[];
};

const Hero = ({ aboutInfo, latestProjects }: HeroProps) => {
  const [isSceneLoaded, setIsSceneLoaded] = useState(false);
  const [isIntroComplete, setIsIntroComplete] = useState(false);
  const [isProjectsExpanded, setIsProjectsExpanded] = useState(false);
  const { isGlyphScene, scenePath } = useHeroScene();
  const isLandingReady = isIntroComplete && isSceneLoaded;

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-black text-white">
      <LoadingScreen
        isLoaded={isLandingReady}
        onIntroComplete={() => setIsIntroComplete(true)}
      />
      <div
        className={`relative h-full w-full transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isProjectsExpanded ? "opacity-20 lg:opacity-100" : "opacity-100"
        }`}
      >
        <WovenLightHero />
        <UnicornScene
          key={scenePath}
          jsonFilePath={scenePath}
          scale={1}
          dpi={0.8}
          sdkUrl={UNICORN_STUDIO_SDK_URL}
          onLoad={() => setIsSceneLoaded(true)}
        />
      </div>
      <HeroFooter
        isGlyphScene={isGlyphScene}
        aboutInfo={aboutInfo}
        latestProjects={latestProjects}
        onProjectsExpandedChange={setIsProjectsExpanded}
      />
    </div>
  );
};

export default Hero;
