import type { AboutPageContent } from "@/sanity/lib/queries";
import About from "./About";

type AboutSectionProps = {
  aboutInfo?: AboutPageContent | null;
};

const AboutSection = ({ aboutInfo }: AboutSectionProps) => {
  return (
    <section className="min-h-dvh w-full bg-black">
      <About aboutInfo={aboutInfo} />
    </section>
  );
};

export default AboutSection;
