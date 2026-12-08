"use client";

import Image from "next/image";
import { memo, useMemo } from "react";
import TransitionLink from "@/components/layout/TransitionLink";
import { type CategoryProject } from "@/sanity/lib/queries";

const CARD_IMAGE_SIZES =
  "(min-width: 1280px) 560px, (min-width: 1024px) 320px, 240px";
const CHAR_STAGGER_MS = 30;

type CategoryProjectCardProps = {
  photo: CategoryProject;
  priority: boolean;
};

type IndexedWord = {
  word: string;
  chars: { char: string; index: number }[];
};

const CategoryProjectCard = memo(
  ({ photo, priority }: CategoryProjectCardProps) => {
    const projectTitle = photo.title?.trim() || photo.altText;

    const indexedWords = useMemo<IndexedWord[]>(() => {
      if (!projectTitle) return [];

      let globalIndex = 0;
      return projectTitle
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => ({
          word,
          chars: Array.from(word).map((char) => ({
            char,
            index: globalIndex++,
          })),
        }));
    }, [projectTitle]);

    return (
      <TransitionLink
        href={`/project/${photo.projectId}`}
        className="group relative block h-80 w-60 overflow-hidden bg-black [contain:layout_style_paint] hover:cursor-grab md:hover:cursor-pointer lg:h-100 lg:w-80 xl:h-160 xl:w-140"
      >
        {photo.imageUrl ? (
          <Image
            src={photo.imageUrl}
            alt={photo.altText}
            fill
            sizes={CARD_IMAGE_SIZES}
            draggable={false}
            className="object-cover opacity-80 grayscale-100 select-none group-hover:grayscale-0"
            priority={priority}
          />
        ) : (
          <div className="h-full w-full bg-zinc-800" />
        )}
        {projectTitle && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-4 text-center">
            <span
              className="inline-flex flex-wrap items-center justify-center gap-x-[0.35em] gap-y-1 text-xs leading-tight font-medium tracking-[0.18em] text-white uppercase select-none [text-shadow:0_2px_10px_rgba(0,0,0,0.85)] md:text-base"
              aria-label={projectTitle}
            >
              {indexedWords.map(({ word, chars }, wordIndex) => (
                <span
                  key={`${word}-${wordIndex}`}
                  className="inline-flex whitespace-nowrap"
                  aria-hidden="true"
                >
                  {chars.map(({ char, index }) => (
                    <span
                      key={`${wordIndex}-${char}-${index}`}
                      className="relative inline-block overflow-hidden align-top"
                    >
                      <span
                        className="block translate-y-full transition-transform duration-[450ms] ease-[cubic-bezier(0.33,0.67,0.67,1)] group-hover:translate-y-0"
                        style={{
                          transitionDelay: `${index * CHAR_STAGGER_MS}ms`,
                        }}
                      >
                        {char}
                      </span>
                    </span>
                  ))}
                </span>
              ))}
            </span>
          </div>
        )}
      </TransitionLink>
    );
  },
);

CategoryProjectCard.displayName = "CategoryProjectCard";

export default CategoryProjectCard;
