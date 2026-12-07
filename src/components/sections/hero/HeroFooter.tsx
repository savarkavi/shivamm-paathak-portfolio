import type { AboutPageContent, LatestProject } from "@/sanity/lib/queries";
import LatestProjects from "./LatestProjects";

interface HeroFooterProps {
  isGlyphScene: boolean;
  aboutInfo?: AboutPageContent | null;
  latestProjects: LatestProject[];
}

const fallbackLandingIntro =
  "Shivamm Paathak is a photographer driven by a deep curiosity for people, culture, and the emotions that live between moments. His work sits at the intersection of fashion and Indian Mythology.";

const BrushCircle = ({ children }: { children: string }) => (
  <span className="relative inline-block px-[0.52em] whitespace-nowrap">
    {children}
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute -top-[0.45em] -left-[0.1em] h-[2em] w-[calc(100%+0.6em)] overflow-visible"
      viewBox="0 0 120 34"
      preserveAspectRatio="none"
    >
      <path
        d="M4 23C4 8 28 3 62 4c32 0 53 5 54 18 2 13-19 19-53 19C28 41 5 36 4 23Z"
        fill="none"
        stroke="#ffbf45"
        strokeLinecap="round"
        strokeWidth="2.6"
      />
      <path
        d="M6 21C9 9 32 5 63 6c28 0 47 5 50 16"
        fill="none"
        stroke="#ffbf45"
        strokeLinecap="round"
        strokeWidth="1.15"
      />
    </svg>
  </span>
);

const BrushUnderline = ({ children }: { children: string }) => (
  <span className="relative inline-block pb-[0.13em] whitespace-nowrap">
    {children}
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-[0.18em] left-0 h-[0.42em] w-full"
      viewBox="0 0 120 18"
      preserveAspectRatio="none"
    >
      <path
        d="M3 8c18-4 38-5 59-4 22 0 39 2 55 6-29-2-62-2-111 3"
        fill="none"
        stroke="#ffbf45"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <path
        d="M7 12c27-2 62-2 106 1"
        fill="none"
        stroke="#ffbf45"
        strokeLinecap="round"
        strokeWidth="1"
      />
    </svg>
  </span>
);

export const HeroBio = ({ className = "" }: { className?: string }) => (
  <div className={`intro-text ${className}`.trim()}>
    <p aria-label={fallbackLandingIntro}>
      Shivamm Paathak is a <BrushCircle>photographer</BrushCircle> driven by a
      deep <span className="text-[#ffbf45]">curiosity</span> for people,
      culture, and the emotions that live between moments. His work sits at the
      intersection of <BrushUnderline>fashion</BrushUnderline> and Indian{" "}
      <BrushUnderline>Mythology</BrushUnderline>.
    </p>
  </div>
);

const getInstagramHandle = (url: string) => {
  try {
    const username = new URL(url).pathname.split("/").filter(Boolean)[0];
    return username ? `@${username}` : null;
  } catch {
    return null;
  }
};

const HeroFooter = ({
  isGlyphScene,
  aboutInfo,
  latestProjects,
}: HeroFooterProps) => {
  const instagramHandle = aboutInfo?.instagramUrl
    ? getInstagramHandle(aboutInfo.instagramUrl)
    : null;

  return (
    <div
      className={`pointer-events-none absolute bottom-0 left-0 z-30 flex w-full flex-col items-center justify-between gap-6 p-6 ${
        isGlyphScene ? "glyph-mode" : ""
      } lg:flex-row lg:items-end`}
    >
      <div className="pointer-events-auto hidden w-full items-center gap-4 lg:flex lg:w-fit">
        <HeroBio className="min-w-0 flex-1 text-[0.6rem] leading-tight tracking-wide lg:max-w-2xs xl:max-w-lg xl:text-lg" />
        {/* <nav
            aria-label="Social and contact links"
            className="mt-6 flex gap-8 text-left"
          >
            {aboutInfo?.instagramUrl && (
              <a
                href={aboutInfo.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="border-t border-white/30 py-3 transition-opacity hover:opacity-70"
              >
                <span className="block font-serif text-3xl leading-none">
                  Instagram
                </span>
                {instagramHandle && (
                  <span className="mt-1 block text-xs text-white/60">
                    {instagramHandle}
                  </span>
                )}
              </a>
            )}
            {aboutInfo?.email && (
              <a
                href={`mailto:${aboutInfo.email}`}
                className="border-t border-white/30 py-3 transition-opacity hover:opacity-70"
              >
                <span className="block font-serif text-3xl leading-none">
                  Email
                </span>
                <span className="mt-1 block text-xs text-white/60">
                  {aboutInfo.email}
                </span>
              </a>
            )}
          </nav> */}
      </div>
      <div className="pointer-events-auto flex w-full max-w-sm flex-col gap-6">
        <LatestProjects projects={latestProjects} />
      </div>
    </div>
  );
};

export default HeroFooter;
