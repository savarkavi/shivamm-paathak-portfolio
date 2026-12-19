"use client";

import { useCallback, useEffect, useRef, useState, type FC } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import ParticleRays from "./ParticleRays";

gsap.registerPlugin(useGSAP);

interface LoadingScreenProps {
  isLoaded?: boolean;
  onIntroComplete?: () => void;
}

const LoadingScreen: FC<LoadingScreenProps> = ({ onIntroComplete }) => {
  const [show, setShow] = useState(true);
  const [isRaysReady, setIsRaysReady] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!isRaysReady || !contentRef.current) return;
      gsap.fromTo(
        contentRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" },
      );
    },
    { scope: containerRef, dependencies: [isRaysReady] },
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

  const handleEnter = useCallback(() => {
    setIsExiting((prev) => (prev ? prev : true));
  }, []);

  useEffect(() => {
    if (!show || !isRaysReady || isExiting) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== "Enter" ||
        event.repeat ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }
      event.preventDefault();
      handleEnter();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [show, isRaysReady, isExiting, handleEnter]);

  if (!show) return null;

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 z-110 flex h-dvh w-full items-center justify-center bg-black ${
        isExiting ? "pointer-events-none" : ""
      }`}
    >
      <ParticleRays
        color="#94a3b8"
        particleColor="#eab308"
        angle={0}
        spread={1.1}
        particleCount={9000}
        sparkle={1.25}
        rippleStrength={1}
        intro
        intensity={1}
        length={0.95}
        originX={0.5}
        rayCount={12}
        particleSize={0.55}
        speed={1}
        hoverRadius={0.16}
        rippleSpeed={1}
        introDuration={1.6}
        lightMode={false}
        onIntroComplete={() => setIsRaysReady(true)}
      />

      {isRaysReady && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-6">
          <div
            ref={contentRef}
            className="pointer-events-auto flex flex-col items-center justify-center gap-6 opacity-0"
          >
            <p className="text-center text-xl font-bold tracking-[0.35em] text-neutral-300 uppercase select-none">
              Shivamm Paathak{" "}
              <span className="font-light text-neutral-300/80">Studio</span>
            </p>
            <button
              type="button"
              onClick={handleEnter}
              disabled={isExiting}
              className="cursor-pointer bg-transparent px-2 py-1 indent-[0.35em] text-xs font-medium tracking-[0.35em] text-neutral-300/70 uppercase transition-colors duration-300 hover:text-neutral-200 focus-visible:text-neutral-200 focus-visible:underline focus-visible:underline-offset-4 focus-visible:outline-none"
            >
              ENTER
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoadingScreen;
