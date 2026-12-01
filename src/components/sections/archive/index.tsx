"use client";

import gsap from "gsap/all";
import ArchiveFooter from "./ArchiveFooter";
import ArchiveContent from "./ArchiveContent";
import CategoryIndicator from "./CategoryIndicator";
import { useGSAP } from "@gsap/react";
import { useState } from "react";
import type { WorkCategory } from "@/sanity/lib/queries";

gsap.registerPlugin(useGSAP);

type ArchiveProps = {
  categories: WorkCategory[];
};

const Archive = ({ categories }: ArchiveProps) => {
  const [activeCategory, setActiveCategory] = useState<string>(
    categories[0]?.slug ?? "",
  );

  useGSAP(() => {
    gsap.to(".middle-line", { height: "100%", duration: 0.7 });
  });

  if (!categories || categories.length === 0) {
    return (
      <div className="relative flex min-h-screen w-full items-center justify-center bg-black text-white">
        <p className="text-xl uppercase tracking-wider">No categories found</p>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen w-full justify-center overflow-hidden bg-black py-8 text-4xl text-white">
      <ArchiveContent
        categories={categories}
        setActiveCategory={setActiveCategory}
      />
      <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center">
        <CategoryIndicator
          categories={categories}
          activeCategory={activeCategory}
          className="pointer-events-auto gap-6 text-xl mix-blend-difference lg:gap-10"
        />
      </div>
      <ArchiveFooter />
    </div>
  );
};

export default Archive;
