"use client";

import { useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { usePathname } from "next/navigation";

gsap.registerPlugin(useGSAP);

const HIDDEN_WRAPPER_STYLE: CSSProperties = {
  display: "none",
  visibility: "hidden",
  opacity: 0,
};

const PageTransition = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const whiteRef = useRef<HTMLDivElement>(null);
  const blackRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const pathname = usePathname();
  const isHome = !pathname || pathname === "/";

  useGSAP(
    () => {
      const white = whiteRef.current;
      const black = blackRef.current;
      const wrapper = wrapperRef.current;

      if (!white || !black || !wrapper) return;

      tlRef.current?.kill();
      tlRef.current = null;
      gsap.killTweensOf([wrapper, white, black]);

      // Skip transition on home page
      if (isHome) {
        gsap.set(white, { clipPath: "inset(0% 0% 100% 0%)" });
        gsap.set(black, { clipPath: "inset(0% 0% 100% 0%)" });
        gsap.set(wrapper, {
          display: "none",
          visibility: "hidden",
          opacity: 0,
          pointerEvents: "none",
        });
        return;
      }

      // Both layers start fully visible (covering the screen)
      gsap.set(wrapper, {
        display: "block",
        visibility: "visible",
        opacity: 1,
        pointerEvents: "all",
      });
      gsap.set(white, { clipPath: "inset(0% 0% 0% 0%)" });
      gsap.set(black, { clipPath: "inset(0% 0% 0% 0%)" });

      // Exit timeline — after 2s delay:
      // 1. Black slides out upward
      // 2. White slides out upward (staggered)
      const tl = gsap.timeline({
        delay: 2,
        onComplete: () => {
          gsap.set(wrapper, {
            display: "none",
            visibility: "hidden",
            opacity: 0,
            pointerEvents: "none",
          });
        },
      });
      tlRef.current = tl;

      tl.to(black, {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 1,
        ease: "power4.inOut",
      }).to(
        white,
        {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 1,
          ease: "power4.inOut",
        },
        "-=0.8",
      );
    },
    { dependencies: [isHome, pathname] },
  );

  const initialClip = isHome ? "inset(0% 0% 100% 0%)" : "inset(0% 0% 0% 0%)";

  return (
    <div
      id="page-transition"
      ref={wrapperRef}
      className="pointer-events-none fixed inset-0 z-9999"
      style={isHome ? HIDDEN_WRAPPER_STYLE : undefined}
    >
      {/* White layer — behind black */}
      <div
        id="transition-white"
        ref={whiteRef}
        className="absolute inset-0 bg-[#ffbf45]"
        style={{ clipPath: initialClip }}
      />

      {/* Black layer — on top with logo */}
      <div
        id="transition-black"
        ref={blackRef}
        className="absolute inset-0 flex items-center justify-center bg-black"
        style={{ clipPath: initialClip }}
      >
        {/* Logo + Text at center */}
        <div className="flex flex-col items-center justify-center">
          {/* <div className="relative mb-2 h-20 w-20">
            <Image
              src="/shivamm-logo.svg"
              alt="Shivamm Paathak Logo"
              fill
              className="object-contain"
              priority
            />
          </div> */}
          <p
            className={`text-center text-xl font-bold tracking-[0.35em] text-white uppercase`}
          >
            Shivamm Paathak{" "}
            <span className="font-light text-white/80">Studio</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PageTransition;
