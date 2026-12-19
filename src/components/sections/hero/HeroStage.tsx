"use client";

import { useEffect, useState } from "react";
import DotGrid from "./DotGrid";
import { HeroBio } from "./HeroFooter";
import WarpText from "./WarpText";

export const HeroStage = () => {
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 640px)");
    const syncLayout = () => setIsDesktop(mediaQuery.matches);

    syncLayout();
    mediaQuery.addEventListener("change", syncLayout);
    return () => mediaQuery.removeEventListener("change", syncLayout);
  }, []);

  return (
    <div className="relative flex h-dvh w-full flex-col items-center justify-center overflow-hidden pt-14 pb-36 lg:py-0">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        <DotGrid
          baseColor="#2d2f2f"
          activeColor="#eab308"
          shape="circle"
          dotSize={1}
          gap={5}
          proximity={70}
          strength={1}
          bounce={0.6}
          tension={0.4}
          returnDuration={0.8}
          shockRadius={320}
          shockStrength={5}
          swell={0.8}
          stretch={0.5}
          glow={0.5}
          fade={0}
          intro
          opacity={1}
          mouseInteraction
          clickShock
        />
      </div>

      <div className="pointer-events-none relative z-10 flex w-full flex-col items-center text-center select-none">
        <h1 className="sr-only">Shivamm Paathak</h1>
        <p className="sr-only">Studio — Photographer / Filmmaker</p>

        <div className="pointer-events-auto relative h-[clamp(7.5rem,30vw,11rem)] w-screen text-[#FFCA69] sm:h-[24vw] lg:h-160">
          <WarpText
            text="SHIVAMM PAATHAK"
            subtextLeft="EST. 2015"
            subtextLeftPosition="top"
            subtextLeftAlign="center"
            // subtextRight="STUDIO"
            // subtextRightPosition="bottom"
            // subtextRightAlign="center"
            subtextFontFamily="var(--font-anton)"
            subtextFontSize={isDesktop ? "6rem" : "7.25rem"}
            subtextFontWeight={800}
            subtextLetterSpacing="0.06em"
            subtextGap={0.14}
            subtextMarquee={false}
            color="#FFCA69"
            fontFamily="var(--font-anton)"
            fontSize="16rem"
            fontWeight={800}
            letterSpacing="0em"
            lineHeight="12rem"
            scaleY={1.1}
            curve={0}
            warpStrength={isDesktop ? 0.08 : 0.05}
            refraction={0}
            warpScale={1.1}
            pointerStrength={0.7}
            pointerInfluence={0.5}
            chromatic={0.3}
            className="font-anton h-full w-full"
            style={{ minHeight: 0 }}
          />
        </div>

        <div className="relative z-10 mt-1 max-w-sm px-6 text-center text-neutral-300 sm:-mt-4 sm:max-w-md lg:hidden">
          <HeroBio className="text-center text-[0.8125rem] leading-relaxed tracking-wide sm:text-sm" />
        </div>
      </div>
    </div>
  );
};
