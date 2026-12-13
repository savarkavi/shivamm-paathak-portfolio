"use client";

import { useRef, useState, type FC } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useMediaQuery } from "usehooks-ts";
import CrystalizedBall from "./CrystalizedBall";

gsap.registerPlugin(useGSAP);

interface LoadingScreenProps {
  isLoaded?: boolean;
  onIntroComplete?: () => void;
}

const LoadingScreen: FC<LoadingScreenProps> = ({ onIntroComplete }) => {
  const [show, setShow] = useState(true);
  const [isBallLoaded, setIsBallLoaded] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isMobile = useMediaQuery("(max-width: 639px)", {
    initializeWithValue: false,
  });

  useGSAP(
    () => {
      if (!isBallLoaded || !buttonRef.current) return;
      gsap.fromTo(
        buttonRef.current,
        { opacity: 0, scale: 0.94 },
        { opacity: 1, scale: 1, duration: 0.6, ease: "power2.out" },
      );
    },
    { scope: containerRef, dependencies: [isBallLoaded] },
  );

  useGSAP(
    () => {
      if (!isExiting || !containerRef.current) return;
      gsap.to(containerRef.current, {
        opacity: 0,
        duration: 0.85,
        ease: "power2.inOut",
        onComplete: () => {
          setShow(false);
          onIntroComplete?.();
        },
      });
    },
    { scope: containerRef, dependencies: [isExiting] },
  );

  const handleEnter = () => {
    if (isExiting) return;
    setIsExiting(true);
  };

  if (!show) return null;

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 z-100 flex h-dvh w-full items-center justify-center bg-black ${
        isExiting ? "pointer-events-none" : ""
      }`}
    >
      <CrystalizedBall
        preset="plasma"
        color="#eab308"
        size={isMobile ? 0.7 : 0.5}
        crackle={0.85}
        fill={0.5}
        interactive
        hoverStrength={0.5}
        strands={3}
        flares={0.5}
        glow={0.9}
        sparks={0.5}
        particleCount={10000}
        motion="rise"
        particleShape="round"
        depth={0.6}
        sway={0.5}
        twinkle={0.5}
        haze={0.7}
        dustSpeed={1}
        speed={1}
        intro
        onIntroComplete={() => setIsBallLoaded(true)}
        paused={false}
      />

      {isBallLoaded && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <button
            ref={buttonRef}
            type="button"
            onClick={handleEnter}
            disabled={isExiting}
            className="pointer-events-auto cursor-pointer rounded-full border border-amber-400/35 px-7 py-2.5 indent-[0.35em] text-xs font-medium tracking-[0.35em] text-amber-100/90 uppercase opacity-0 backdrop-blur-[2px] transition-[color,background-color,border-color,box-shadow] duration-300 hover:border-amber-300/80 hover:bg-amber-400/15 hover:text-white hover:shadow-[0_0_24px_rgba(234,179,8,0.35)] focus-visible:ring-2 focus-visible:ring-amber-400/70 focus-visible:outline-none sm:text-sm"
          >
            ENTER
          </button>
        </div>
      )}
    </div>
  );
};

export default LoadingScreen;
