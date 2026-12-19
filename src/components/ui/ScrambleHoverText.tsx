"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrambleTextPlugin);

const SCRAMBLE_CHARS = "0123456789!@#$%^*+-=?/~|[]{}§×÷¤";
const TOTAL_SCRAMBLE_DURATION = 0.5;
const CHAR_OVERLAP = 0.35;

type ScrambleHoverTextProps = {
  label: string;
  className?: string;
};

const ScrambleHoverText = ({ label, className }: ScrambleHoverTextProps) => {
  const rootRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = rootRef.current;
      if (!root || !contextSafe) return;

      const charEls = Array.from(
        root.querySelectorAll<HTMLElement>("[data-scramble-char]"),
      );
      if (charEls.length === 0) return;

      let activeTl: gsap.core.Timeline | null = null;

      const resetChars = () => {
        charEls.forEach((el) => {
          el.textContent = el.dataset.char ?? "";
        });
      };

      resetChars();

      const handleMouseEnter = contextSafe(() => {
        activeTl?.kill();
        resetChars();

        const stepRatio = 1 - CHAR_OVERLAP;
        const perCharDuration =
          TOTAL_SCRAMBLE_DURATION / ((charEls.length - 1) * stepRatio + 1);
        const staggerStep = perCharDuration * stepRatio;
        const tl = gsap.timeline();

        charEls.forEach((el, index) => {
          const originalChar = el.dataset.char ?? "";
          tl.to(
            el,
            {
              duration: perCharDuration,
              ease: "none",
              scrambleText: {
                text: originalChar,
                chars: SCRAMBLE_CHARS,
                speed: 3,
                revealDelay: perCharDuration * 0.8,
                tweenLength: false,
              },
            },
            index * staggerStep,
          );
        });

        activeTl = tl;
      });

      root.addEventListener("mouseenter", handleMouseEnter);

      return () => {
        activeTl?.kill();
        root.removeEventListener("mouseenter", handleMouseEnter);
      };
    },
    { scope: rootRef, dependencies: [label] },
  );

  return (
    <span
      ref={rootRef}
      className={`inline-flex items-center ${className ?? ""}`.trim()}
      aria-label={label}
    >
      {Array.from(label).map((char, index) => {
        const isSpace = char === " ";
        const value = isSpace ? "\u00A0" : char;

        if (isSpace) {
          return (
            <span key={`space-${index}`} aria-hidden="true">
              {value}
            </span>
          );
        }

        return (
          <span
            key={`${char}-${index}`}
            className="relative inline-block"
            aria-hidden="true"
          >
            <span className="invisible">{value}</span>
            <span
              data-scramble-char
              data-char={value}
              className="absolute inset-0 inline-flex items-center justify-center"
            >
              {value}
            </span>
          </span>
        );
      })}
    </span>
  );
};

export default ScrambleHoverText;
