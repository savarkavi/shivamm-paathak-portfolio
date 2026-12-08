import type { AboutPageContent } from "@/sanity/lib/queries";
import Image from "next/image";
import HalftoneWordmarkFooter from "./HalftoneText";

type AboutProps = {
  aboutInfo?: AboutPageContent | null;
};

const fallbackAboutInfo: AboutPageContent = {
  landingIntro:
    "Shivamm Paathak is a photographer driven by a deep curiosity for people, culture, and the emotions that live between moments. His work sits at the intersection of fashion and Indian Mythology.",
  aboutBio:
    "Shivamm Paathak is a Delhi-based fashion and fine-art photographer known for blending mythology, emotion, and contemporary visual storytelling into a distinct cinematic style.",
  collaborationNote:
    "Over the years, Shivamm Paathak has collaborated with some of India's most respected designers, luxury labels, and publications. His portfolio includes work with brands and designers such as House of Kotwara by Meera and Muzaffar Ali, JJ Valaya, Amit Aggarwal, Abraham & Thakore, Rohit Gandhi + Rahul Khanna, Kharakapas, Libas India, Hazoorilal Jewellers, and Amazon India. His editorial and commercial work has appeared in publications including Grazia India, Cosmopolitan India, Elle India, L'Officiel, and Hindustan Times Brunch. Shivamm has also photographed notable public figures and creatives including Bhuvan Bam, Kartik Aaryan, Shikhar Dhawan, Sunil Chhetri, Taapsee Pannu, and Rahul Mishra.",
  aboutImage: {
    url: "/about-photo.jpg",
  },
  aboutImageAlt: "Shivamm Paathak portrait",
  instagramUrl: "https://instagram.com",
  twitterUrl: "https://twitter.com",
  linkedinUrl: "https://linkedin.com",
  email: "shivammpaathakstudios@gmail.com",
};

const About = ({ aboutInfo }: AboutProps) => {
  const content = aboutInfo ?? fallbackAboutInfo;
  const imageUrl = content.aboutImage?.url || fallbackAboutInfo.aboutImage?.url;
  const imageAlt = content.aboutImageAlt || fallbackAboutInfo.aboutImageAlt;
  const instagramUrl = content.instagramUrl || fallbackAboutInfo.instagramUrl;
  const twitterUrl = content.twitterUrl || fallbackAboutInfo.twitterUrl;
  const linkedinUrl = content.linkedinUrl || fallbackAboutInfo.linkedinUrl;
  const email = content.email || fallbackAboutInfo.email;

  return (
    <div className="flex min-h-dvh w-full flex-col justify-between bg-black text-white">
      <div className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-6 pt-24 pb-8 md:px-10 lg:px-12 lg:pt-28">
        <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-14 lg:items-stretch lg:gap-28">
          <div className="relative mx-auto aspect-4/5 w-full max-w-md overflow-hidden lg:col-span-4 lg:mx-0 lg:aspect-auto lg:h-full lg:max-w-none">
            {imageUrl && (
              <Image
                src={imageUrl}
                alt={imageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 42vw"
                placeholder={content.aboutImage?.blurDataURL ? "blur" : "empty"}
                blurDataURL={content.aboutImage?.blurDataURL ?? undefined}
                className="object-cover"
              />
            )}
          </div>
          <div className="space-y-6 text-base leading-relaxed text-white/90 lg:col-span-6">
            <p>{content.aboutBio}</p>
            <p>{content.collaborationNote}</p>
            <div className="flex flex-col gap-6 pt-4 sm:flex-row sm:items-start sm:justify-between sm:gap-10">
              <div>
                <h2 className="text-xs tracking-widest text-white/50 uppercase">
                  Socials
                </h2>
                <div className="mt-2.5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-white/90">
                  {instagramUrl && (
                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="transition-colors hover:text-white"
                    >
                      Instagram
                    </a>
                  )}
                  {twitterUrl && (
                    <a
                      href={twitterUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="transition-colors hover:text-white"
                    >
                      X
                    </a>
                  )}
                  {linkedinUrl && (
                    <a
                      href={linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="transition-colors hover:text-white"
                    >
                      LinkedIn
                    </a>
                  )}
                </div>
              </div>
              {email && (
                <div>
                  <h2 className="text-xs tracking-widest text-white/50 uppercase">
                    Email
                  </h2>
                  <a
                    href={`mailto:${email}`}
                    className="mt-2.5 inline-block text-sm font-medium text-white/90 transition-colors hover:text-white"
                  >
                    {email}
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <HalftoneWordmarkFooter
        wordmark="Shivamm Paathak"
        mobileWordmark={"Shivamm\nPaathak"}
        label=""
        meta=""
        columns={[]}
        backToTop={false}
        palette={{ background: "#000000" }}
        scaleY={1.2}
        mobileScaleY={1.15}
        mobileDotGap={4}
        height=""
        className="h-[clamp(190px,48vw,290px)] w-full shrink-0 sm:h-[clamp(130px,18vw,280px)]"
      />
    </div>
  );
};

export default About;
