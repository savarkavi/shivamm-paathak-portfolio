"use client";

import Image from "next/image";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Observer } from "gsap/all";
import { FaCamera, FaVolumeMute, FaVolumeUp } from "react-icons/fa";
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

  const firstMedia = media[0];
  const containerAspectRatio =
    firstMedia?.width && firstMedia?.height
      ? `${firstMedia.width} / ${firstMedia.height}`
      : "1356 / 1800";

  useEffect(() => {
    const firstVideo = videoRefs.current[0];
    if (firstVideo) {
      void firstVideo.play().catch(() => {});
    }
  }, []);

  const toggleVideoMute = (src: string) => {
    setMutedVideos((currentMutedVideos) => ({
      ...currentMutedVideos,
      [src]: !(currentMutedVideos[src] ?? true),
    }));
  };

  const handleImageClick = (event: MouseEvent<HTMLDivElement>) => {
    const { top, height } = event.currentTarget.getBoundingClientRect();

    if (event.clientY < top + height / 2) {
      handlePrevRef.current?.();
    } else {
      handleNextRef.current?.();
    }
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
        type: "wheel,touch,pointer",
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
      <div
        className="absolute top-1/2 left-0 h-auto w-screen -translate-y-1/2 overflow-hidden bg-zinc-950 lg:inset-y-0 lg:top-0 lg:left-1/2 lg:h-dvh lg:w-auto lg:-translate-x-1/2 lg:translate-y-0"
        style={{ aspectRatio: containerAspectRatio }}
        onClick={handleImageClick}
      >
        {media.map((item, index) => (
          <div
            key={index}
            ref={(el) => {
              imageRefs.current[index] = el;
            }}
            className="absolute inset-0 flex items-center justify-center overflow-hidden bg-zinc-950 will-change-[clip-path]"
          >
            {item.type === "image" ? (
              <Image
                src={item.src}
                alt={item.alt}
                width={item.width || 1356}
                height={item.height || 1800}
                className="h-auto w-full object-cover object-center lg:h-dvh lg:w-auto"
                priority={index === 0}
                sizes="(max-width: 1024px) 100vw, 100vh"
              />
            ) : (
              <>
                <video
                  ref={(element) => {
                    videoRefs.current[index] = element;
                  }}
                  src={item.src}
                  aria-label={item.alt}
                  className="h-auto w-full object-cover object-center lg:h-dvh lg:w-auto"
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
                  className="absolute right-4 bottom-4 z-10 flex size-10 items-center justify-center border border-white/30 bg-black/40 text-white backdrop-blur-md transition-colors hover:bg-black/70"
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
        ))}
      </div>

      <ProjectThumbnailStrip
        media={media}
        activeIndex={activeIndex}
        onSelect={(index) => handleSelectRef.current(index)}
      />

      {btsHref && (
        <div className="absolute right-4 bottom-4 z-10 hidden flex-col items-center gap-3 lg:flex">
          <Link
            href={btsHref}
            className="flex items-center gap-3 border border-white/30 bg-black/25 px-8 py-2 text-sm font-semibold tracking-widest text-white uppercase backdrop-blur-md transition-all hover:border-white hover:bg-white hover:text-black active:scale-95"
          >
            <span>BTS</span>
            <FaCamera size={16} />
          </Link>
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
