"use client";

import { useEffect, useState, type FocusEvent, type PointerEvent } from "react";
import Image from "next/image";
import { IoChevronUp } from "react-icons/io5";
import TransitionLink from "@/components/layout/TransitionLink";
import type { LatestProject } from "@/sanity/lib/queries";

interface LatestProjectsProps {
  projects: LatestProject[];
  onExpandedChange?: (expanded: boolean) => void;
}

const CARD_HEIGHT = 80;
const CARD_GAP = 10;
const STACK_OFFSET = 8;
const STACK_SCALE_STEP = 0.045;
const STACK_OPACITIES = [1, 0.65, 0.4, 0.22, 0.1];
const DESKTOP_HOVER_MEDIA_QUERY =
  "(min-width: 1024px) and (hover: hover) and (pointer: fine)";

const LatestProjects = ({
  projects,
  onExpandedChange,
}: LatestProjectsProps) => {
  const [isDesktopHover, setIsDesktopHover] = useState(false);
  const [isToggledOpen, setIsToggledOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isHoverSuppressed, setIsHoverSuppressed] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia(DESKTOP_HOVER_MEDIA_QUERY);
    const syncHoverCapability = () => {
      const canHover = mediaQuery.matches;
      setIsDesktopHover(canHover);
      if (!canHover) {
        setIsHovered(false);
        setIsHoverSuppressed(false);
        setIsFocused(false);
      }
    };

    syncHoverCapability();
    mediaQuery.addEventListener("change", syncHoverCapability);
    return () => mediaQuery.removeEventListener("change", syncHoverCapability);
  }, []);

  const total = projects.length;
  const isExpanded =
    total > 0 &&
    (isToggledOpen ||
      (isDesktopHover && ((isHovered && !isHoverSuppressed) || isFocused)));

  useEffect(() => {
    onExpandedChange?.(isExpanded);
  }, [isExpanded, onExpandedChange]);

  useEffect(() => {
    return () => {
      onExpandedChange?.(false);
    };
  }, [onExpandedChange]);

  if (total === 0) return null;
  const collapsedHeight = CARD_HEIGHT + (total - 1) * STACK_OFFSET;
  const expandedHeight = total * CARD_HEIGHT + (total - 1) * CARD_GAP;

  const handleCardsPointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (!isDesktopHover || event.pointerType !== "mouse") return;
    setIsHovered(true);
  };

  const handleSectionPointerLeave = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") return;
    setIsHovered(false);
    setIsHoverSuppressed(false);
  };

  const handleCardsFocus = (event: FocusEvent<HTMLDivElement>) => {
    if (!isDesktopHover) return;
    try {
      if (!event.target.matches(":focus-visible")) return;
    } catch {
      return;
    }
    setIsFocused(true);
  };

  const handleSectionBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsFocused(false);
    }
  };

  const handleToggleExpand = () => {
    if (isExpanded) {
      setIsToggledOpen(false);
      setIsFocused(false);
      if (isHovered) {
        setIsHoverSuppressed(true);
      }
    } else {
      setIsToggledOpen(true);
      setIsHoverSuppressed(false);
    }
  };

  return (
    <section
      aria-label="Latest projects"
      data-no-ripple
      onPointerLeave={handleSectionPointerLeave}
      onBlur={handleSectionBlur}
      className="w-full"
    >
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <p className="text-[10px] font-medium tracking-[0.22em] uppercase select-none">
          Latest projects
        </p>

        {total > 1 && (
          <button
            type="button"
            onClick={handleToggleExpand}
            aria-expanded={isExpanded}
            className="inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-1 text-[10px] font-medium tracking-[0.18em] text-neutral-300/85 uppercase"
          >
            <span>{isExpanded ? "Collapse" : "Expand"}</span>
            <IoChevronUp
              aria-hidden="true"
              className={`h-3 w-3 transition-transform duration-300 ${
                isExpanded ? "rotate-180" : ""
              }`}
            />
          </button>
        )}
      </div>

      <div
        onPointerEnter={handleCardsPointerEnter}
        onFocus={handleCardsFocus}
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
