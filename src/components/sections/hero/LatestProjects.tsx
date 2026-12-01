"use client";

import { useState } from "react";
import Image from "next/image";
import TransitionLink from "@/components/layout/TransitionLink";
import type { LatestProject } from "@/sanity/lib/queries";

interface LatestProjectsProps {
  projects: LatestProject[];
}

const CARD_HEIGHT = 80;
const CARD_GAP = 10;
const STACK_OFFSET = 8;
const STACK_SCALE_STEP = 0.045;
const STACK_OPACITIES = [1, 0.65, 0.4, 0.22, 0.1];

const LatestProjects = ({ projects }: LatestProjectsProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const total = projects.length;
  if (total === 0) return null;

  const isExpanded = isHovered || isFocused;
  const collapsedHeight = CARD_HEIGHT + (total - 1) * STACK_OFFSET;
  const expandedHeight = total * CARD_HEIGHT + (total - 1) * CARD_GAP;

  return (
    <section
      aria-label="Latest projects"
      data-no-ripple
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsFocused(false);
        }
      }}
      className="w-full"
    >
      <p className="mb-2.5 text-right text-[11px] font-medium tracking-[0.22em] uppercase select-none">
        Latest projects
      </p>

      <div
        className="relative w-full transition-[height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ height: isExpanded ? expandedHeight : collapsedHeight }}
      >
        {projects.map((project, index) => {
          const reverseIndex = total - 1 - index;
          const translateY = isExpanded
            ? -(reverseIndex * (CARD_HEIGHT + CARD_GAP))
            : -(reverseIndex * STACK_OFFSET);
          const scale = isExpanded
            ? 1
            : Math.max(0.8, 1 - index * STACK_SCALE_STEP);
          const opacity = isExpanded
            ? 1
            : (STACK_OPACITIES[index] ?? Math.max(0.1, 1 - index * 0.25));

          return (
            <div
              key={project._id}
              style={{
                height: CARD_HEIGHT,
                zIndex: total - index,
                opacity,
                transform: `translate3d(0, ${translateY}px, 0) scale(${scale})`,
                transformOrigin: "bottom center",
              }}
              className={`absolute right-0 bottom-0 left-0 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                !isExpanded && index > 0 ? "pointer-events-none" : ""
              }`}
            >
              <TransitionLink
                href={`/project/${project.slug}`}
                className="group/card flex h-full w-full overflow-hidden rounded-xl border border-white/15 bg-neutral-950/95 shadow-[0_10px_30px_rgba(0,0,0,0.65)] backdrop-blur-md transition-[border-color,background-color] duration-300 hover:border-[#ffbf45]/50 hover:bg-neutral-900/95 focus-visible:border-[#ffbf45] focus-visible:outline-none"
              >
                <div className="relative h-full w-24 shrink-0 overflow-hidden bg-zinc-900">
                  {project.image?.url ? (
                    <Image
                      src={project.image.url}
                      alt={project.alt || project.title || "Project cover"}
                      fill
                      sizes="96px"
                      placeholder={project.image.blurDataURL ? "blur" : "empty"}
                      blurDataURL={project.image.blurDataURL ?? undefined}
                      priority={index === 0}
                      className="object-cover transition-transform duration-500 ease-out group-hover/card:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full bg-zinc-900" />
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 px-4 py-2.5 text-left">
                  <h3 className="line-clamp-2 text-xs leading-snug font-medium tracking-[0.14em] text-[#ffbf45] uppercase">
                    {project.title || "Untitled"}
                  </h3>
                  {project.category && (
                    <p className="truncate text-[10px] tracking-[0.18em] text-[#ffbf45]/65 uppercase">
                      {project.category}
                    </p>
                  )}
                </div>
              </TransitionLink>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default LatestProjects;
