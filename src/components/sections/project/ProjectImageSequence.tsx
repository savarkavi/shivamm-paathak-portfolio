"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Observer } from "gsap/all";
import { FaCamera, FaVolumeMute, FaVolumeUp } from "react-icons/fa";
import { LuArrowDown, LuArrowUp, LuMouse } from "react-icons/lu";
import Link from "next/link";
import ProjectThumbnailStrip from "./ProjectThumbnailStrip";

gsap.registerPlugin(useGSAP, Observer);

const expandedClipPath = "inset(0% 0% 0% 0%)";
const collapsedClipPath = "inset(100% 0% 0% 0%)";
const formatImageNumber = (index: number) => String(index + 1).padStart(2, "0");

export type ProjectMedia = {
  type: "image" | "video";
  src: string;
  alt: string;
  width?: number;
  height?: number;
  blurDataURL?: string | null;
};

type ProjectImageSequenceProps = {
  media: ProjectMedia[];
  btsHref?: string | null;
};

const ProjectImageSequence = ({
  media,
  btsHref,
}: ProjectImageSequenceProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const activeIndexRef = useRef(0);
  const isAnimatingRef = useRef(false);
  const handleNextRef = useRef<() => void>(() => {});
  const handlePrevRef = useRef<() => void>(() => {});
  const handleSelectRef = useRef<(index: number) => void>(() => {});
  const [activeIndex, setActiveIndex] = useState(0);
  const [mutedVideos, setMutedVideos] = useState<Record<string, boolean>>({});
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});

  const markImageLoaded = (key: string) => {
    setLoadedImages((current) =>
      current[key] ? current : { ...current, [key]: true },
    );
  };

  useEffect(() => {
    const firstVideo = videoRefs.current[0];
    if (firstVideo) {
      void firstVideo.play().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        handlePrevRef.current?.();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        handleNextRef.current?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const toggleVideoMute = (src: string) => {
    setMutedVideos((currentMutedVideos) => ({
      ...currentMutedVideos,
      [src]: !(currentMutedVideos[src] ?? true),
    }));
  };

  useGSAP(
    () => {
      const mediaElements = imageRefs.current.filter(
        Boolean,
      ) as HTMLDivElement[];

      if (!containerRef.current || mediaElements.length === 0) return;

      gsap.set(mediaElements, {
        clipPath: collapsedClipPath,
        zIndex: 0,
      });

      gsap.set(mediaElements[0], {
        clipPath: expandedClipPath,
        zIndex: 1,
      });

      if (mediaElements.length === 1) return;

      const transitionToIndex = (
        targetIndex: number,
        direction: "next" | "prev",
      ) => {
        if (isAnimatingRef.current) return;

        const currentIndex = activeIndexRef.current;
        if (
          targetIndex === currentIndex ||
          targetIndex < 0 ||
          targetIndex >= mediaElements.length
        ) {
          return;
        }

        const currentImage = mediaElements[currentIndex];
        const targetImage = mediaElements[targetIndex];
        const outgoingVideo = videoRefs.current[currentIndex];
        const incomingVideo = videoRefs.current[targetIndex];

        isAnimatingRef.current = true;
        activeIndexRef.current = targetIndex;
        setActiveIndex(targetIndex);

        if (incomingVideo) {
          void incomingVideo.play().catch(() => {});
        }

        if (direction === "next") {
          gsap.set(targetImage, {
            clipPath: collapsedClipPath,
            zIndex: 2,
          });

          const timeline = gsap.timeline({
            onComplete: () => {
              gsap.set(currentImage, {
                clipPath: expandedClipPath,
                zIndex: 0,
              });
              gsap.set(targetImage, { zIndex: 1 });

              if (outgoingVideo) {
                outgoingVideo.pause();
                outgoingVideo.currentTime = 0;
              }

              isAnimatingRef.current = false;
            },
          });

          timeline.to(
            targetImage,
            {
              clipPath: expandedClipPath,
              duration: 1,
              ease: "power3.inOut",
            },
            0,
          );
          return;
        }

        gsap.set(targetImage, {
          clipPath: expandedClipPath,
          zIndex: 1,
        });
        gsap.set(currentImage, { zIndex: 2 });

        const timeline = gsap.timeline({
          onComplete: () => {
            gsap.set(currentImage, { zIndex: 0 });

            if (outgoingVideo) {
              outgoingVideo.pause();
              outgoingVideo.currentTime = 0;
            }

            isAnimatingRef.current = false;
          },
        });

        timeline.to(
          currentImage,
          {
            clipPath: collapsedClipPath,
            duration: 1,
            ease: "power3.inOut",
          },
          0,
        );
      };

      const goToNextImage = () => {
        const nextIndex = (activeIndexRef.current + 1) % mediaElements.length;
        transitionToIndex(nextIndex, "next");
      };

      const goToPreviousImage = () => {
        const previousIndex =
          (activeIndexRef.current - 1 + mediaElements.length) %
          mediaElements.length;
        transitionToIndex(previousIndex, "prev");
      };

      const selectImage = (targetIndex: number) => {
        const direction =
          targetIndex > activeIndexRef.current ? "next" : "prev";
        transitionToIndex(targetIndex, direction);
      };

      handleNextRef.current = goToNextImage;
      handlePrevRef.current = goToPreviousImage;
      handleSelectRef.current = selectImage;

      const observer = Observer.create({
        target: containerRef.current,
        type: "wheel,touch",
        preventDefault: true,
        tolerance: 12,
        onUp: () =>
          window.innerWidth >= 1024 ? goToPreviousImage() : goToNextImage(),
        onDown: () =>
          window.innerWidth >= 1024 ? goToNextImage() : goToPreviousImage(),
      });

      return () => {
        observer.kill();
      };
    },
    { scope: containerRef },
  );

  return (
    <main
      ref={containerRef}
      className="relative h-dvh w-screen touch-none overflow-hidden bg-zinc-950"
    >
      <div className="absolute bottom-4 left-4 z-10 hidden flex-col items-end text-8xl leading-none text-white select-none lg:flex xl:text-8xl">
        <p>FL. {formatImageNumber(activeIndex)}</p>
        <p>/ {String(media.length).padStart(2, "0")}</p>
      </div>
      <div className="absolute inset-0 overflow-hidden bg-zinc-950">
        {media.map((item, index) => {
          const mediaKey = `${item.src}-${index}`;
          const aspectRatio =
            item.width && item.height ? item.width / item.height : null;
          const isImageLoaded = Boolean(loadedImages[mediaKey]);
          const showFullImage = !item.blurDataURL || isImageLoaded;

          return (
            <div
              key={mediaKey}
              ref={(el) => {
                imageRefs.current[index] = el;
              }}
              className="absolute inset-0 flex items-center justify-center overflow-hidden bg-zinc-950 will-change-[clip-path]"
            >
              {item.type === "image" ? (
                <div
                  className="relative overflow-hidden"
                  style={
                    aspectRatio
                      ? {
                          width: `min(100vw, calc(100dvh * ${aspectRatio}))`,
                          height: `min(100dvh, calc(100vw / ${aspectRatio}))`,
                        }
                      : { width: "100%", height: "100%" }
                  }
                >
                  {item.blurDataURL && (
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 scale-110 bg-cover bg-center bg-no-repeat blur-xl transition-opacity duration-300 delay-300 ${
                        isImageLoaded ? "opacity-0" : "opacity-100"
                      }`}
                      style={{
                        backgroundImage: `url("${item.blurDataURL}")`,
                      }}
                    />
                  )}
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    className={`object-contain object-center transition-opacity duration-500 ${
                      showFullImage ? "opacity-100" : "opacity-0"
                    }`}
                    priority={index === 0}
                    sizes={
                      aspectRatio && aspectRatio < 1
                        ? `(max-width: 1024px) 100vw, ${Math.round(aspectRatio * 100)}vh`
                        : "100vw"
                    }
                    draggable={false}
                    onLoad={() => markImageLoaded(mediaKey)}
                    onError={() => markImageLoaded(mediaKey)}
                  />
                </div>
              ) : (
                <>
                  <video
                    ref={(element) => {
                      videoRefs.current[index] = element;
                    }}
                    src={item.src}
                    aria-label={item.alt}
                    className="h-full w-full object-contain object-center"
                    loop
                    muted={mutedVideos[item.src] ?? true}
                    playsInline
                    autoPlay={index === 0}
                  >
                    {item.alt}
                  </video>
                  <button
                    type="button"
                    aria-label={
                      (mutedVideos[item.src] ?? true)
                        ? "Unmute video"
                        : "Mute video"
                    }
                    className={`absolute right-5 bottom-16 z-10 flex size-10 items-center justify-center border border-white/30 bg-black/40 text-white backdrop-blur-md transition-colors hover:bg-black/70 lg:right-4 ${
                      btsHref && media.length > 1
                        ? "lg:bottom-28"
                        : btsHref || media.length > 1
                          ? "lg:bottom-16"
                          : "lg:bottom-4"
                    }`}
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleVideoMute(item.src);
                    }}
                    onPointerDown={(event) => event.stopPropagation()}
                  >
                    {(mutedVideos[item.src] ?? true) ? (
                      <FaVolumeMute size={16} />
                    ) : (
                      <FaVolumeUp size={16} />
                    )}
                  </button>
                </>
              )}
            </div>
          );
        })}
      </div>

      <ProjectThumbnailStrip
        media={media}
        activeIndex={activeIndex}
        onSelect={(index) => handleSelectRef.current(index)}
      />

      {(btsHref || media.length > 1) && (
        <div className="absolute right-4 bottom-4 z-10 hidden flex-col items-end gap-3 lg:flex">
          {btsHref && (
            <Link
              href={btsHref}
              className="flex items-center gap-3 border border-white/30 bg-black/25 px-8 py-2 text-sm font-semibold tracking-widest text-white uppercase backdrop-blur-md transition-all hover:border-white hover:bg-white hover:text-black active:scale-95"
            >
              <span>BTS</span>
              <FaCamera size={16} />
            </Link>
          )}
          {media.length > 1 && (
            <div className="flex items-center gap-2.5 border border-white/20 bg-black/30 px-3 py-1.5 text-[11px] tracking-[0.14em] text-white/75 uppercase backdrop-blur-md select-none">
              <span className="inline-flex items-center gap-1.5">
                <LuMouse
                  size={14}
                  aria-hidden="true"
                  className="text-white/85"
                />
                <span>Scroll</span>
              </span>
              <span className="text-white/35">or</span>
              <span className="inline-flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() => handlePrevRef.current?.()}
                  className="flex size-5 cursor-pointer items-center justify-center border border-white/25 bg-white/10 text-white transition-colors hover:border-white hover:bg-white hover:text-black"
                >
                  <LuArrowUp size={11} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() => handleNextRef.current?.()}
                  className="flex size-5 cursor-pointer items-center justify-center border border-white/25 bg-white/10 text-white transition-colors hover:border-white hover:bg-white hover:text-black"
                >
                  <LuArrowDown size={11} aria-hidden="true" />
                </button>
                <span className="ml-0.5">Arrow keys</span>
              </span>
            </div>
          )}
        </div>
      )}

      <div className="absolute right-5 bottom-4 left-5 z-10 flex items-center justify-between text-white lg:hidden">
        <div className="flex items-center text-3xl font-bold">
          <p>FL. {formatImageNumber(activeIndex)}</p>
          <p>/ {String(media.length).padStart(2, "0")}</p>
        </div>

        {btsHref && (
          <Link
            href={btsHref}
            aria-label="Open project behind the scenes"
            className="flex size-8 items-center justify-center text-white transition-opacity hover:opacity-70"
          >
            <FaCamera size={16} />
          </Link>
        )}
      </div>
    </main>
  );
};

export default ProjectImageSequence;
