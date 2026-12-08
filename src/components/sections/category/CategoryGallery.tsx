"use client";

import { useMemo } from "react";
import { type CategoryProject } from "@/sanity/lib/queries";
import CategoryProjectCard from "./CategoryProjectCard";
import { buildColumnPhotos } from "./galleryLayout";
import { useCategoryGalleryMotion } from "./useCategoryGalleryMotion";

type CategoryGalleryProps = {
  projects: CategoryProject[];
};

const VERTICAL_SETS = [0, 1] as const;

const CategoryGallery = ({ projects }: CategoryGalleryProps) => {
  const columnPhotos = useMemo(() => buildColumnPhotos(projects), [projects]);

  const { galleryRef, trackRef, firstStripSetRef, horizontalRepeats } =
    useCategoryGalleryMotion(columnPhotos.length);

  return (
    <div
      ref={galleryRef}
      data-lenis-prevent
      className="relative z-0 h-dvh w-full touch-none overscroll-none overflow-hidden bg-white select-none data-[dragging=true]:cursor-grabbing [&[data-dragging=true]_a]:cursor-grabbing"
    >
      <div
        ref={trackRef}
        className="absolute top-0 left-0 z-0 flex h-max w-max will-change-transform"
      >
        {Array.from({ length: horizontalRepeats }).map((_, repeatIndex) => (
          <div
            key={repeatIndex}
            ref={repeatIndex === 0 ? firstStripSetRef : undefined}
            className="flex gap-2 pr-2"
          >
            {columnPhotos.map((photos, colIndex) => {
              const isEven = colIndex % 2 === 0;

              return (
                <div
                  key={`${repeatIndex}-${colIndex}`}
                  data-strip-index={colIndex}
                  className="col-strip flex flex-col [contain:layout_style] will-change-transform"
                  style={{
                    transform: isEven
                      ? "translate3d(0, 0, 0)"
                      : "translate3d(0, -50%, 0)",
                  }}
                >
                  {VERTICAL_SETS.map((setIndex) => (
                    <div key={setIndex} className="flex flex-col gap-2 pb-2">
                      {photos.map((photo, photoIndex) => (
                        <CategoryProjectCard
                          key={`repeat-${repeatIndex}-col-${colIndex}-set-${setIndex}-${photo._id}-${photoIndex}`}
                          photo={photo}
                          priority={
                            repeatIndex === 0 &&
                            setIndex === 0 &&
                            photoIndex < 2
                          }
                        />
                      ))}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CategoryGallery;
