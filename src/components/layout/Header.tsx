"use client";

import { usePathname } from "next/navigation";
import { MdLocationPin } from "react-icons/md";
import ISTClock from "./ISTClock";
import TransitionLink from "./TransitionLink";
import ScrambleHoverText from "@/components/ui/ScrambleHoverText";
import { useHeroScene } from "@/components/sections/hero/HeroSceneContext";

const Header = () => {
  const { isGlyphScene } = useHeroScene();
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <div
      className={`relative z-60 hidden w-full flex-wrap items-center justify-between gap-3 px-4 py-6 leading-4 ${
        isHome ? "text-neutral-300" : "text-white"
      } ${
        isGlyphScene && isHome ? "glyph-mode" : ""
      } uppercase lg:fixed lg:flex lg:px-6`}
    >
      <div className="-ml-2 flex items-center gap-8 select-none">
        <p>
          Based in{" "}
          <span className="inline-flex items-center gap-1">
            Delhi <MdLocationPin className="inline" />
          </span>
        </p>
        <ISTClock />
      </div>
      <div className="flex items-center gap-8">
        <TransitionLink href="/" className="text-base">
          <ScrambleHoverText label="Home" />
        </TransitionLink>
        <TransitionLink href="/archive" className="text-base">
          <ScrambleHoverText label="Works" />
        </TransitionLink>
        <TransitionLink href="/about" className="text-base">
          <ScrambleHoverText label="About" />
        </TransitionLink>
      </div>
      {/* <TransitionLink href="#" className="text-base">
        <AnimatedHeaderLabel label="[Store]" />
      </TransitionLink> */}
      {/* {isHome && (
        <button
          type="button"
          onClick={toggleScene}
          className="group flex cursor-pointer items-center gap-2 text-base"
          aria-pressed={isGlyphScene}
          aria-label="Toggle hero glyph effect"
        >
          <span>[Glyph]</span>
          <span className="relative h-4 w-8 rounded-full border border-current transition-colors duration-300 group-hover:bg-current/10">
            <span
              className={`absolute top-1/2 left-0 h-2 w-2 -translate-y-1/2 rounded-full bg-current transition-transform duration-300 ${
                isGlyphScene ? "translate-x-5" : "translate-x-1"
              }`}
            />
          </span>
        </button>
      )} */}
    </div>
  );
};

export default Header;
