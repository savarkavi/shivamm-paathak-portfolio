"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { ProjectMedia } from "./ProjectImageSequence";

gsap.registerPlugin(useGSAP);

const VISIBLE_THUMBNAILS = 6;
const THUMBNAIL_WIDTH = 48;
const THUMBNAIL_HEIGHT = 64;
const THUMBNAIL_GAP = 14;
const THUMBNAIL_STEP = THUMBNAIL_HEIGHT + THUMBNAIL_GAP;
const CONTAINER_PADDING_Y = 8;
const CONTAINER_PADDING_X = 10;

type ProjectThumbnailStripProps = {
  media: ProjectMedia[];
  activeIndex: number;
  onSelect: (index: number) => void;
};

const ProjectThumbnailStrip = ({
  media,
  activeIndex,
  onSelect,
}: ProjectThumbnailStripProps) => {
  const containerRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const windowStartRef = useRef(0);

  const visibleCount = Math.min(VISIBLE_THUMBNAILS, media.length);
  const viewportHeight =
    visibleCount * THUMBNAIL_HEIGHT +
    Math.max(0, visibleCount - 1) * THUMBNAIL_GAP +
    CONTAINER_PADDING_Y * 2;
  const viewportWidth = THUMBNAIL_WIDTH + CONTAINER_PADDING_X * 2;

  useGSAP(
    () => {
      if (!trackRef.current || media.length === 0) return;

      const maxStart = Math.max(0, media.length - VISIBLE_THUMBNAILS);
      let nextStart = windowStartRef.current;

      if (activeIndex >= nextStart + VISIBLE_THUMBNAILS) {
        nextStart = activeIndex - VISIBLE_THUMBNAILS + 1;
      } else if (activeIndex < nextStart) {
        nextStart = activeIndex;
      }

      nextStart = Math.min(Math.max(0, nextStart), maxStart);
      windowStartRef.current = nextStart;

      gsap.to(trackRef.current, {
        y: -nextStart * THUMBNAIL_STEP,
        duration: 0.65,
        ease: "power3.out",
        overwrite: "auto",
      });
    },
    { dependencies: [activeIndex, media.length], scope: containerRef },
  );

  if (media.length === 0) return null;

  return (
    <aside
      ref={containerRef}
      aria-label="Project thumbnails"
      className="absolute top-1/2 right-3 z-10 origin-right -translate-y-1/2 scale-75 select-none lg:right-6 lg:scale-100"
    >
      <div
        className="overflow-hidden"
        style={{
          width: `${viewportWidth}px`,
          height: `${viewportHeight}px`,
          padding: `${CONTAINER_PADDING_Y}px ${CONTAINER_PADDING_X}px`,
        }}
      >
        <div
          ref={trackRef}
          className="flex flex-col will-change-transform"
          style={{ gap: `${THUMBNAIL_GAP}px` }}
        >
          {media.map((item, index) => {
            const isActive = index === activeIndex;

            return (
              <button
                key={`${item.src}-${index}`}
                type="button"
                aria-label={`View media ${index + 1} of ${media.length}`}
                aria-current={isActive ? "true" : undefined}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  onSelect(index);
                }}
                style={{
                  width: `${THUMBNAIL_WIDTH}px`,
                  height: `${THUMBNAIL_HEIGHT}px`,
                }}
                className={`relative shrink-0 cursor-pointer overflow-hidden border bg-zinc-900 transition-all duration-500 ease-out ${
                  isActive
                    ? "z-10 scale-[1.18] border-white/80 opacity-100"
                    : "scale-100 border-white/15 opacity-45 hover:opacity-80"
                }`}
              >
                {item.type === "image" ? (
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="64px"
                    placeholder={item.blurDataURL ? "blur" : "empty"}
                    blurDataURL={item.blurDataURL ?? undefined}
                    className="object-cover"
                    draggable={false}
                  />
                ) : (
                  <video
                    src={item.src}
                    aria-hidden="true"
                    muted
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-cover"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
};

export default ProjectThumbnailStrip;
