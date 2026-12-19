import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import TransitionLink from "@/components/layout/TransitionLink";
import ScrambleHoverText from "@/components/ui/ScrambleHoverText";
import type { WorkCategory } from "@/sanity/lib/queries";

interface CategoryIndicatorProps {
  categories: WorkCategory[];
  activeCategory: string;
  className?: string;
}

const CategoryIndicator = ({
  categories,
  activeCategory,
  className = "",
}: CategoryIndicatorProps) => {
  useGSAP(() => {
    gsap.to(".category-item", {
      y: 20,
      opacity: 0,
      duration: 0.3,
      ease: "power2.inOut",
    });

    gsap.to(`.category-item-${activeCategory}`, {
      y: 0,
      opacity: 1,
      duration: 0.3,
      delay: 0.1,
      ease: "power2.out",
    });
  }, [activeCategory]);

  return (
    <div
      className={`pointer-events-none relative h-8 w-full tracking-[0.2em] text-white transition-all ${className}`}
    >
      <div className="pointer-events-auto relative h-full w-full text-base transition-all">
        {categories.map((cat) => (
          <TransitionLink
            href={`/archive/${cat.slug}`}
            key={cat._id}
            className={`category-item category-item-${cat.slug} absolute inset-x-0 top-0 mx-auto flex h-full w-fit items-center justify-center px-2 text-center whitespace-nowrap opacity-0 hover:text-white/70 ${activeCategory === cat.slug ? "pointer-events-auto" : "pointer-events-none"}`}
          >
            <ScrambleHoverText
              label={cat.title}
              className="text-center text-sm uppercase lg:text-lg"
            />
          </TransitionLink>
        ))}
      </div>
    </div>
  );
};

export default CategoryIndicator;
