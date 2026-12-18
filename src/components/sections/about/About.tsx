"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { AboutPageContent } from "@/sanity/lib/queries";

type AboutProps = {
  aboutInfo?: AboutPageContent | null;
};

const fallbackAboutInfo: AboutPageContent = {
  landingIntro:
    "Shivamm Paathak is a photographer driven by a deep curiosity for people, culture, and the emotions that live between moments. His work sits at the intersection of fashion and Indian Mythology.",
  aboutBio:
    "Shivamm Paathak is a Delhi-based fashion and fine-art photographer known for blending mythology, emotion, and contemporary visual storytelling into a distinct cinematic style.",
  collaborationNote: "",
  aboutImage: null,
  aboutImageAlt: "Shivamm Paathak",
  instagramUrl: "https://www.instagram.com/shivamm_paathak/",
  twitterUrl: null,
  linkedinUrl: null,
  email: "shivammpaathakstudio@gmail.com",
};

const delhiTimeFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

const StarburstIcon = ({ className = "" }: { className?: string }) => {
  const gradientId = useId();

  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <defs>
        <radialGradient id={gradientId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="45%" stopColor="#d4d4d8" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#71717a" stopOpacity="0.15" />
        </radialGradient>
      </defs>
      <path
        d="M16 1L17.4 12.6L26.6 5.4L19.4 14.6L31 16L19.4 17.4L26.6 26.6L17.4 19.4L16 31L14.6 19.4L5.4 26.6L12.6 17.4L1 16L12.6 14.6L5.4 5.4L14.6 12.6L16 1Z"
        fill={`url(#${gradientId})`}
      />
    </svg>
  );
};

const buildEditorialBio = (bio?: string | null, intro?: string | null) => {
  const rawBio = (bio || fallbackAboutInfo.aboutBio).trim();
  const strippedBio = rawBio.replace(/^shivamm\s+paathak\s+/i, "");

  const rawIntro = (intro || "").trim();
  const extraSentenceMatch = rawIntro.match(/his work sits[\s\S]+$/i);
  const extraSentence = extraSentenceMatch?.[0]?.trim();

  if (
    extraSentence &&
    !strippedBio.toLowerCase().includes(extraSentence.toLowerCase())
  ) {
    return `${strippedBio} ${extraSentence}`;
  }

  return strippedBio;
};

const SECOND_BIO_PARAGRAPH =
  "Drawn to quiet rituals, shadow, and raw human presence, his frames bridge timeless Indian heritage with modern couture. Across editorial campaigns, portraits, and personal series, he crafts atmospheric worlds where light, texture, and silence carry the narrative.";

const About = ({ aboutInfo }: AboutProps) => {
  const content = aboutInfo ?? fallbackAboutInfo;
  const instagramUrl = content.instagramUrl || fallbackAboutInfo.instagramUrl;
  const email = content.email || fallbackAboutInfo.email;
  const editorialBio = buildEditorialBio(
    content.aboutBio,
    content.landingIntro,
  );

  const videoRef = useRef<HTMLVideoElement>(null);
  const [delhiTime, setDelhiTime] = useState("--:-- --");
  const [year, setYear] = useState("2026");

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Ignore autoplay rejection on restricted environments
      });
    }
  }, []);

  useEffect(() => {
    const syncClock = () => {
      const now = new Date();
      setDelhiTime(delhiTimeFormatter.format(now));
      setYear(String(now.getFullYear()));
    };

    syncClock();
    const intervalId = window.setInterval(syncClock, 15000);
    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <div className="flex min-h-dvh w-full items-center justify-center bg-black px-6 pt-24 pb-12 text-white sm:pt-28 sm:pb-16">
      <div className="flex w-full max-w-[495px] flex-col">
        {/* Top metadata header */}
        <div className="text-[13px] leading-[1.3] tracking-[-0.01em] text-white/95 sm:text-[13.5px]">
          <p>shivamm paathak</p>
          <p>fashion &amp; fine-art photographer</p>
        </div>

        {/* Center looping video */}
        <div className="mt-6 aspect-[4/3] w-full overflow-hidden bg-zinc-950">
          <video
            ref={videoRef}
            src="/vhs-C07.mp4"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            className="h-full w-full object-cover"
          />
        </div>

        {/* Handwritten signature */}
        <h1 className="font-handwriting mt-6 text-[42px] leading-none tracking-[0.01em] text-white select-none sm:text-[46px]">
          shivamm paathak
        </h1>

        {/* Uppercase editorial bio */}
        <div className="mt-4 space-y-3.5 text-[13px] leading-[1.38] tracking-[0.01em] text-white/90 uppercase sm:text-[13.5px]">
          <p>{editorialBio}</p>
          <p>{SECOND_BIO_PARAGRAPH}</p>
        </div>

        {/* Contact links row */}
        <div
          id="about-contacts"
          className="mt-7 flex items-center justify-between gap-4 text-[13px] tracking-[0.02em] text-white/95 uppercase sm:text-[13.5px]"
        >
          {instagramUrl ? (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-2 transition-opacity duration-200 hover:opacity-80"
            >
              <span>INSTAGRAM</span>
              <StarburstIcon className="h-6 w-6 transition-transform duration-500 ease-out group-hover:rotate-45" />
            </a>
          ) : (
            <span />
          )}

          {email && (
            <a
              href={`mailto:${email}`}
              className="group inline-flex items-center gap-2 transition-opacity duration-200 hover:opacity-80"
            >
              <span>EMAIL</span>
              <StarburstIcon className="h-6 w-6 transition-transform duration-500 ease-out group-hover:rotate-45" />
            </a>
          )}
        </div>

        {/* Bottom city/time and copyright row */}
        <div className="mt-5 flex items-center justify-between gap-4 text-[13px] tracking-[-0.01em] text-white/90 sm:text-[13.5px]">
          <span className="tabular-nums">delhi, {delhiTime}</span>
          <span>&copy;{year}</span>
        </div>
      </div>
    </div>
  );
};

export default About;
