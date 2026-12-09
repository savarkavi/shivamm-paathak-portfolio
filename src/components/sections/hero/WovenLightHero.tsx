"use client";

import { useRef, useEffect, useState, type RefObject } from "react";
import { HeroBio } from "./HeroFooter";
import { useHeroScene } from "./HeroSceneContext";
import WarpText from "./WarpText";

const GRID_SIZE = 10;
const RIPPLE_RGB = "255, 191, 69"; // #ffbf45
const RIPPLE_DURATION_MS = 1600;
const AUTO_RIPPLE_INTERVAL_MS = 4000;
const MAX_ACTIVE_RIPPLES = 24;
const INTERACTIVE_SELECTOR =
  "a, button, input, textarea, select, [role='button'], [data-no-ripple]";

type GridRipple = {
  x: number;
  y: number;
  startTime: number;
  maxRadius: number;
};

// --- Main Hero Component ---
export const WovenLightHero = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { isGlyphScene } = useHeroScene();
  const [isSingleLine, setIsSingleLine] = useState(true);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 640px)");
    const syncLayout = () => setIsSingleLine(mediaQuery.matches);

    syncLayout();
    mediaQuery.addEventListener("change", syncLayout);
    return () => mediaQuery.removeEventListener("change", syncLayout);
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative flex h-dvh w-full flex-col items-center justify-center overflow-hidden pt-14 pb-36 lg:py-0"
    >
      <div
        aria-hidden="true"
        className="hero-grid pointer-events-none absolute inset-0 z-0"
      />
      <GridRippleCanvas containerRef={containerRef} />
      <div className="pointer-events-none relative z-10 flex w-full flex-col items-center text-center select-none">
        <h1 className="sr-only">Shivamm Paathak</h1>
        <p className="sr-only">Studio — Photographer / Filmmaker</p>

        <div className="pointer-events-auto relative h-[clamp(15rem,76vw,24rem)] w-screen text-[#FFCA69] sm:h-[24vw] lg:h-160">
          <WarpText
            text={isSingleLine ? "SHIVAMM PAATHAK" : "SHIVAMM\nPAATHAK"}
            subtextLeft="STUDIO — EST. 2015"
            subtextRight="INDEPENDENT — INDIA"
            subtextPosition={isSingleLine ? "bottom" : "top"}
            subtextFontFamily="var(--font-anton)"
            subtextFontSize={isSingleLine ? "3rem" : "2.8rem"}
            subtextFontWeight={800}
            subtextLetterSpacing="0.06em"
            subtextGap={0.14}
            subtextMarquee={!isSingleLine}
            color="#FFCA69"
            fontFamily="var(--font-anton)"
            fontSize="16rem"
            fontWeight={800}
            letterSpacing={isSingleLine ? "0em" : "0.03em"}
            lineHeight={isSingleLine ? "12rem" : "16rem"}
            scaleY={1.1}
            curve={isSingleLine ? 0.8 : 0.65}
            warpStrength={isSingleLine ? 0.08 : 0.05}
            refraction={0}
            warpScale={1.1}
            pointerStrength={0.7}
            pointerInfluence={0.5}
            chromatic={0.3}
            className="font-anton h-full w-full"
            style={{ minHeight: 0 }}
          />
        </div>

        <div className="relative z-10 -mt-12 max-w-sm px-6 text-center text-white sm:-mt-4 sm:max-w-md lg:hidden">
          <HeroBio className="text-center text-[0.8125rem] leading-relaxed tracking-wide sm:text-sm" />
        </div>
      </div>
    </div>
  );
};

// --- Grid Ripple Canvas Component ---
const GridRippleCanvas = ({
  containerRef,
}: {
  containerRef: RefObject<HTMLDivElement | null>;
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const ripples: GridRipple[] = [];
    let rafId: number | null = null;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = ripples.length - 1; i >= 0; i--) {
        if (now - ripples[i].startTime >= RIPPLE_DURATION_MS) {
          ripples.splice(i, 1);
        }
      }

      if (ripples.length === 0) {
        rafId = null;
        return;
      }

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      for (const ripple of ripples) {
        const t = Math.min(1, (now - ripple.startTime) / RIPPLE_DURATION_MS);
        const eased = 1 - Math.pow(1 - t, 2.6);
        const radius = eased * ripple.maxRadius;

        const trailWidth = 36 + eased * 84;
        const leadWidth = 14 + eased * 24;
        const innerR = Math.max(0, radius - trailWidth);
        const outerR = radius + leadWidth;
        const span = outerR - innerR;
        if (span <= 0) continue;

        const peakAlpha = Math.pow(1 - t, 1.45) * 0.92;
        if (peakAlpha < 0.004) continue;

        const gradient = ctx.createRadialGradient(
          ripple.x,
          ripple.y,
          innerR,
          ripple.x,
          ripple.y,
          outerR,
        );
        const crestStop = Math.min(
          0.92,
          Math.max(0.05, (radius - innerR) / span),
        );

        if (innerR > 0) {
          gradient.addColorStop(0, `rgba(${RIPPLE_RGB}, 0)`);
          gradient.addColorStop(
            crestStop * 0.45,
            `rgba(${RIPPLE_RGB}, ${(peakAlpha * 0.24).toFixed(4)})`,
          );
        } else {
          const centerFactor = Math.max(0, 1 - radius / trailWidth);
          gradient.addColorStop(
            0,
            `rgba(${RIPPLE_RGB}, ${(peakAlpha * 0.55 * centerFactor).toFixed(4)})`,
          );
        }

        gradient.addColorStop(
          crestStop,
          `rgba(${RIPPLE_RGB}, ${peakAlpha.toFixed(4)})`,
        );
        gradient.addColorStop(
          Math.min(1, crestStop + (1 - crestStop) * 0.5),
          `rgba(${RIPPLE_RGB}, ${(peakAlpha * 0.42).toFixed(4)})`,
        );
        gradient.addColorStop(1, `rgba(${RIPPLE_RGB}, 0)`);

        ctx.fillStyle = gradient;
        ctx.beginPath();

        const startX = Math.max(
          0,
          Math.floor((ripple.x - outerR) / GRID_SIZE) * GRID_SIZE,
        );
        const endX = Math.min(
          width,
          Math.ceil((ripple.x + outerR) / GRID_SIZE) * GRID_SIZE,
        );

        for (let x = startX; x <= endX; x += GRID_SIZE) {
          const dx = x + 0.5 - ripple.x;
          const chordSq = outerR * outerR - dx * dx;
          if (chordSq <= 0) continue;
          const halfChord = Math.sqrt(chordSq);
          const yTop = Math.max(0, ripple.y - halfChord);
          const yBottom = Math.min(height, ripple.y + halfChord);
          if (yBottom > yTop) {
            ctx.rect(x, yTop, 1, yBottom - yTop);
          }
        }

        const startY = Math.max(
          0,
          Math.floor((ripple.y - outerR) / GRID_SIZE) * GRID_SIZE,
        );
        const endY = Math.min(
          height,
          Math.ceil((ripple.y + outerR) / GRID_SIZE) * GRID_SIZE,
        );

        for (let y = startY; y <= endY; y += GRID_SIZE) {
          const dy = y + 0.5 - ripple.y;
          const chordSq = outerR * outerR - dy * dy;
          if (chordSq <= 0) continue;
          const halfChord = Math.sqrt(chordSq);
          const xLeft = Math.max(0, ripple.x - halfChord);
          const xRight = Math.min(width, ripple.x + halfChord);
          if (xRight > xLeft) {
            ctx.rect(xLeft, y, xRight - xLeft, 1);
          }
        }

        ctx.fill();
      }

      ctx.restore();
      rafId = requestAnimationFrame(draw);
    };

    const getRippleMaxRadius = (w: number, h: number) =>
      Math.max(260, Math.min(Math.hypot(w, h) * 0.36, 520));

    const spawnRipple = (x: number, y: number, maxRadius: number) => {
      if (ripples.length >= MAX_ACTIVE_RIPPLES) {
        ripples.shift();
      }

      ripples.push({
        x,
        y,
        startTime: performance.now(),
        maxRadius,
      });

      if (rafId === null) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const spawnCenterWave = () => {
      if (document.hidden || width <= 0 || height <= 0) return;
      if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
        return;
      }
      spawnRipple(width / 2, height / 2, getRippleMaxRadius(width, height));
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      if (
        event.target instanceof Element &&
        event.target.closest(INTERACTIVE_SELECTOR)
      ) {
        return;
      }

      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

      spawnRipple(x, y, getRippleMaxRadius(rect.width, rect.height));
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", handlePointerDown);
    const autoWaveInterval = window.setInterval(
      spawnCenterWave,
      AUTO_RIPPLE_INTERVAL_MS,
    );

    return () => {
      window.clearInterval(autoWaveInterval);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      resizeObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
};
