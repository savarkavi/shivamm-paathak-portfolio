"use client";

import Image from "next/image";
import TransitionLink from "@/components/layout/TransitionLink";
import { type CategoryProject } from "@/sanity/lib/queries";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import { Draggable } from "gsap/all";

gsap.registerPlugin(useGSAP, Draggable);

const TEST_IMAGE_COUNT = 20;
const MAX_COLUMNS = 4;
const MIN_PHOTOS_PER_STRIP = 5;

type GalleryPhoto = CategoryProject;

const normalizeStripPhotos = (photos: GalleryPhoto[]) => {
  if (photos.length === 0) return [];

  return Array.from(
    { length: Math.max(MIN_PHOTOS_PER_STRIP, photos.length) },
    (_, index) => photos[index % photos.length],
  );
};

type CategoryProjectCardProps = {
  photo: GalleryPhoto;
  priority: boolean;
};

const CategoryProjectCard = ({ photo, priority }: CategoryProjectCardProps) => {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const projectTitle = photo.title?.trim() || photo.altText;
  const words = projectTitle ? projectTitle.split(/\s+/).filter(Boolean) : [];

  useGSAP(
    () => {
      const card = cardRef.current;
      const title = titleRef.current;
      if (!card || !title) return;

      const chars = card.querySelectorAll<HTMLElement>("[data-char]");
      if (!chars.length) return;

      gsap.set(chars, { y: 0, yPercent: 100 });
      gsap.set(title, { opacity: 1 });

      const animateIn = () => {
        gsap.killTweensOf(chars);
        gsap.to(chars, {
          yPercent: 0,
          duration: 0.45,
          stagger: 0.03,
          ease: "power2.out",
        });
      };

      const animateOut = () => {
        gsap.killTweensOf(chars);
        gsap.to(chars, {
          yPercent: 100,
          duration: 0.45,
          stagger: 0.03,
          ease: "power2.out",
        });
      };

      card.addEventListener("mouseenter", animateIn);
      card.addEventListener("mouseleave", animateOut);

      return () => {
        card.removeEventListener("mouseenter", animateIn);
        card.removeEventListener("mouseleave", animateOut);
        gsap.killTweensOf(chars);
      };
    },
    { scope: cardRef, dependencies: [projectTitle] },
  );

  return (
    <TransitionLink
      ref={cardRef}
      href={`/project/${photo.projectId}`}
      className="group relative h-80 w-60 overflow-hidden bg-black hover:cursor-grab md:hover:cursor-pointer lg:h-100 lg:w-80 xl:h-160 xl:w-140"
    >
      {photo.imageUrl ? (
        <Image
          src={photo.imageUrl}
          alt={photo.altText}
          fill
          className="object-cover opacity-80 grayscale-100 group-hover:grayscale-0"
          priority={priority}
        />
      ) : (
        <div className="h-full w-full bg-zinc-800" />
      )}
      {projectTitle && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-4 text-center">
          <span
            ref={titleRef}
            className="inline-flex flex-wrap items-center justify-center gap-x-[0.35em] gap-y-1 text-xs leading-tight font-medium tracking-[0.18em] text-white uppercase opacity-0 select-none [text-shadow:0_2px_10px_rgba(0,0,0,0.85)] md:text-base"
            aria-label={projectTitle}
          >
            {words.map((word, wordIndex) => (
              <span
                key={`${word}-${wordIndex}`}
                className="inline-flex whitespace-nowrap"
                aria-hidden="true"
              >
                {Array.from(word).map((char, charIndex) => (
                  <span
                    key={`${wordIndex}-${char}-${charIndex}`}
                    className="relative inline-block overflow-hidden align-top"
                  >
                    <span data-char className="block">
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
};

type CategoryGalleryProps = {
  projects: CategoryProject[];
};

const CategoryGallery = ({ projects }: CategoryGalleryProps) => {
  const horizontalRepeats = 3;

  const displayPhotos =
    projects.length >= TEST_IMAGE_COUNT
      ? projects
      : Array.from(
          { length: TEST_IMAGE_COUNT },
          (_, index) => projects[index % projects.length],
        );

  const columns = Math.min(MAX_COLUMNS, Math.max(1, displayPhotos.length));
  const columnPhotos = Array.from({ length: columns }, (_, colIndex) =>
    normalizeStripPhotos(
      displayPhotos.filter(
        (_, photoIndex) => photoIndex % columns === colIndex,
      ),
    ),
  );

  const gallery = useRef<HTMLDivElement>(null);
  const galleryTrack = useRef<HTMLDivElement>(null);
  const firstStripSet = useRef<HTMLDivElement>(null);
  const dragProxy = useRef<HTMLDivElement>(null);

  const renderColumnImages = (photos: GalleryPhoto[], setKey: string) => (
    <div className="flex flex-col gap-2">
      {photos.map((photo, photoIndex) => (
        <CategoryProjectCard
          key={`${setKey}-${photo._id}-${photoIndex}`}
          photo={photo}
          priority={setKey === "repeat-0-col-0-set-1" && photoIndex < 2}
        />
      ))}
    </div>
  );

  useGSAP(
    () => {
      const track = galleryTrack.current;
      const firstSet = firstStripSet.current;
      const proxy = dragProxy.current;

      if (!track || !firstSet || !proxy) return;

      const strips = gsap.utils.toArray<HTMLDivElement>(".col-strip", track);
      const stripSetWidth = firstSet.offsetWidth;
      const centeredX = (window.innerWidth - stripSetWidth) / 2;
      const minX = centeredX - stripSetWidth;
      const maxX = centeredX;
      const wrapX = gsap.utils.wrap(minX, maxX);

      gsap.set(track, {
        x: wrapX(centeredX - stripSetWidth),
        force3D: true,
      });

      const stripTweens = strips.map((strip) => {
        const stripIndex = Number(strip.dataset.stripIndex);
        const isGoingUp = stripIndex % 2 === 0;

        return gsap.fromTo(
          strip,
          { yPercent: isGoingUp ? 0 : -50, force3D: true },
          {
            yPercent: isGoingUp ? -50 : 0,
            duration: 120,
            ease: "none",
            repeat: -1,
            force3D: true,
          },
        );
      });

      let lastDragY = 0;
      let hoverDirection = 0;

      const updateDraggedGallery = () => {
        const wrappedX = wrapX(gsap.getProperty(proxy, "x") as number);
        const currentY = gsap.getProperty(proxy, "y") as number;
        const dragYChange = currentY - lastDragY;

        gsap.set(proxy, {
          x: wrappedX,
        });

        gsap.set(track, {
          x: wrappedX,
          force3D: true,
        });

        if (dragYChange !== 0) {
          stripTweens.forEach((tween) => {
            tween.totalTime(tween.totalTime() + dragYChange * 0.05);
          });

          lastDragY = currentY;
        }
      };

      const updateHoveredGallery = (_time: number, deltaTime: number) => {
        if (hoverDirection === 0) return;

        const currentX = gsap.getProperty(track, "x") as number;
        const nextX = wrapX(currentX - hoverDirection * deltaTime * 0.9);

        gsap.set(track, { x: nextX, force3D: true });
      };

      const handlePointerMove = (e: PointerEvent) => {
        const rect = gallery.current?.getBoundingClientRect();
        if (!rect) return;

        const hoverX = gsap.utils.mapRange(
          rect.left,
          rect.right,
          -1,
          1,
          e.clientX,
        );

        hoverDirection = Math.abs(hoverX) < 0.08 ? 0 : hoverX;
      };

      const stopHoveredGallery = () => {
        hoverDirection = 0;
      };

      const createMobileDraggable = () =>
        Draggable.create(proxy, {
          type: "x,y",
          trigger: gallery.current,
          cursor: "grab",
          activeCursor: "grabbing",
          minimumMovement: 5,
          onPressInit: () => {
            lastDragY = 0;

            gsap.set(proxy, {
              x: gsap.getProperty(track, "x") as number,
              y: 0,
            });
          },
          onDrag: updateDraggedGallery,
          onRelease: updateDraggedGallery,
          onClick: function (e: PointerEvent) {
            const target = e.target as HTMLElement;
            const anchor = target.closest("a");
            if (anchor?.href) {
              const wrapper = document.getElementById("page-transition");
              const white = document.getElementById("transition-white");
              const black = document.getElementById("transition-black");

              if (wrapper && white && black) {
                gsap.set(wrapper, { pointerEvents: "all" });
                gsap.set(white, { clipPath: "inset(100% 0% 0% 0%)" });
                gsap.set(black, { clipPath: "inset(100% 0% 0% 0%)" });

                const tl = gsap.timeline({
                  onComplete: () => {
                    window.location.href = anchor.href;
                  },
                });

                tl.to(white, {
                  clipPath: "inset(0% 0% 0% 0%)",
                  duration: 1,
                  ease: "power4.inOut",
                }).to(
                  black,
                  {
                    clipPath: "inset(0% 0% 0% 0%)",
                    duration: 1,
                    ease: "power4.inOut",
                  },
                  "-=0.8",
                );
              } else {
                window.location.href = anchor.href;
              }
            }
          },
        })[0];

      const media = gsap.matchMedia();

      media.add("(max-width: 767px)", () => {
        const draggable = createMobileDraggable();

        return () => draggable.kill();
      });

      media.add("(min-width: 768px)", () => {
        const galleryElement = gallery.current;
        if (!galleryElement) return;

        galleryElement.addEventListener("pointermove", handlePointerMove);
        galleryElement.addEventListener("pointerleave", stopHoveredGallery);
        gsap.ticker.add(updateHoveredGallery);

        return () => {
          galleryElement.removeEventListener("pointermove", handlePointerMove);
          galleryElement.removeEventListener(
            "pointerleave",
            stopHoveredGallery,
          );
          gsap.ticker.remove(updateHoveredGallery);
        };
      });

      let scrollTimeout: number;

      const handleWheel = (e: WheelEvent) => {
        const scrollSpeed = 0.05;
        const timeChange = e.deltaY * scrollSpeed;

        stripTweens.forEach((tween) => {
          tween.pause();

          gsap.to(tween, {
            totalTime: `+=${timeChange}`,
            duration: 1,
            ease: "power2.out",
            overwrite: "auto",
          });
        });

        clearTimeout(scrollTimeout);
        scrollTimeout = window.setTimeout(() => {
          stripTweens.forEach((tween) => tween.play());
        }, 150);
      };

      window.addEventListener("wheel", handleWheel);

      return () => {
        media.revert();
        window.removeEventListener("wheel", handleWheel);
        clearTimeout(scrollTimeout);
      };
    },
    { scope: gallery },
  );

  return (
    <div
      ref={gallery}
      className="relative z-0 h-screen overflow-hidden bg-white"
    >
      <div ref={dragProxy} className="hidden" />
      <div
        ref={galleryTrack}
        className="absolute top-0 left-0 z-0 flex h-max w-max touch-pan-y p-2 will-change-transform"
      >
        {Array.from({ length: horizontalRepeats }).map((_, repeatIndex) => (
          <div
            key={repeatIndex}
            ref={repeatIndex === 0 ? firstStripSet : undefined}
            className="flex gap-2 pr-2"
          >
            {columnPhotos.map((photos, colIndex) => (
              <div
                key={`${repeatIndex}-${colIndex}`}
                data-strip-index={colIndex}
                className="col-strip flex flex-col gap-2 will-change-transform"
              >
                {renderColumnImages(
                  photos,
                  `repeat-${repeatIndex}-col-${colIndex}-set-1`,
                )}
                {renderColumnImages(
                  photos,
                  `repeat-${repeatIndex}-col-${colIndex}-set-2`,
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CategoryGallery;
