"use client";

import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Observer } from "gsap/all";
import { useRef } from "react";
import type { WorkCategory } from "@/sanity/lib/queries";

gsap.registerPlugin(useGSAP, Observer);

const ArchiveContent = ({
  categories,
  setActiveCategory,
}: {
  categories: WorkCategory[];
  setActiveCategory: (cat: string) => void;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const lastActiveCatRef = useRef<string | null>(null);

  useGSAP(() => {
    const layers = gsap.utils.toArray<HTMLElement>(".category-layer");
    if (!layers.length) return;

    const perspective = 1000;
    const spacing = 1300;
    const maxBound = spacing;
    const minBound = -spacing * (categories.length - 1);
    const wrapFn = gsap.utils.wrap(minBound, maxBound);
    const focusPoint = -200;
    const rearFadeStart = focusPoint - spacing;
    const minRearOpacity = 0.01;

    const getExitZ = () => {
      const container = containerRef.current;
      const width = container?.clientWidth || window.innerWidth;
      const height = container?.clientHeight || window.innerHeight;
      const layerScale = window.matchMedia("(min-width: 768px)").matches
        ? 1
        : 0.5;

      // Inner edges of the 4 images relative to the layer center:
      // top/bottom: top-[-450px] h-[300px] => 150px
      // left/right: left-[-450px] w-[250px] => 200px
      const innerOffsetY = 150 * layerScale;
      const innerOffsetX = 200 * layerScale;

      const exitZTopBottom = perspective * (1 - (2 * innerOffsetY) / height);
      const exitZLeftRight = perspective * (1 - (2 * innerOffsetX) / width);

      return gsap.utils.clamp(
        100,
        perspective,
        Math.max(exitZTopBottom, exitZLeftRight),
      );
    };

    let exitZ = getExitZ();
    const handleResize = () => {
      exitZ = getExitZ();
    };
    window.addEventListener("resize", handleResize);

    let targetScroll = 0;
    let currentScroll = 0;
    const easeFactor = 0.12;

    const observer = Observer.create({
      target: window,
      type: "wheel,touch,pointer",
      preventDefault: true,
      onChange: (self) => {
        const isWheel = self.event.type === "wheel";
        const multiplier = isWheel ? 2 : 8; // Much faster for touch drag
        targetScroll += self.deltaY * multiplier;
      },
    });

    const smoothScroll = () => {
      currentScroll += (targetScroll - currentScroll) * easeFactor;

      let activeCat = categories[0]?.slug ?? "";
      let frontmostVisibleZ = -Infinity;

      layers.forEach((layer, i) => {
        const initialZ = -i * spacing;
        const rawZ = initialZ + currentScroll;
        const wrappedZ = wrapFn(rawZ);

        let opacity = 1;
        if (wrappedZ > 500) {
          opacity = gsap.utils.clamp(
            0,
            1,
            gsap.utils.mapRange(500, 1000, 1, 0, wrappedZ),
          );
        } else if (wrappedZ < -3000) {
          opacity = gsap.utils.clamp(
            0,
            minRearOpacity,
            gsap.utils.mapRange(-3000, -4000, minRearOpacity, 0, wrappedZ),
          );
        } else if (wrappedZ < focusPoint) {
          opacity = gsap.utils.clamp(
            minRearOpacity,
            1,
            gsap.utils.mapRange(
              rearFadeStart,
              focusPoint,
              minRearOpacity,
              1,
              wrappedZ,
            ),
          );
        }

        gsap.set(layer, { z: wrappedZ, opacity });

        if (wrappedZ < exitZ && wrappedZ > frontmostVisibleZ) {
          frontmostVisibleZ = wrappedZ;
          activeCat = categories[i]?.slug ?? "";
        }
      });

      if (lastActiveCatRef.current !== activeCat) {
        lastActiveCatRef.current = activeCat;
        setActiveCategory(activeCat);
      }
    };

    gsap.ticker.add(smoothScroll);

    return () => {
      window.removeEventListener("resize", handleResize);
      observer.kill();
      gsap.ticker.remove(smoothScroll);
    };
  }, [categories]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 flex h-screen w-full items-center justify-center overflow-hidden perspective-[1000px]"
    >
      <div className="relative flex h-full w-full items-center justify-center transform-3d">
        {categories.map((cat, i) => {
          const catImages = cat.previewImages.slice(0, 4);
          return (
            <div
              key={cat._id}
              className="category-layer absolute flex scale-[0.50] items-center justify-center md:scale-100"
              style={{
                transform: `translateZ(${-i * 1300}px)`,
              }}
            >
              {catImages[0]?.url && (
                <div className="absolute top-[-450px] left-1/2 h-[300px] w-[250px] -translate-x-1/2 overflow-hidden bg-black">
                  <Image
                    src={catImages[0].url}
                    fill
                    alt={catImages[0].alt}
                    className="object-cover"
                  />
                </div>
              )}
              {catImages[1]?.url && (
                <div className="absolute bottom-[-450px] left-1/2 h-[300px] w-[250px] -translate-x-1/2 overflow-hidden bg-black">
                  <Image
                    src={catImages[1].url}
                    fill
                    alt={catImages[1].alt}
                    className="object-cover"
                  />
                </div>
              )}
              {catImages[2]?.url && (
                <div className="absolute top-1/2 left-[-450px] h-[300px] w-[250px] -translate-y-1/2 overflow-hidden bg-black">
                  <Image
                    src={catImages[2].url}
                    fill
                    alt={catImages[2].alt}
                    className="object-cover"
                  />
                </div>
              )}
              {catImages[3]?.url && (
                <div className="absolute top-1/2 right-[-450px] h-[300px] w-[250px] -translate-y-1/2 overflow-hidden bg-black">
                  <Image
                    src={catImages[3].url}
                    fill
                    alt={catImages[3].alt}
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ArchiveContent;
