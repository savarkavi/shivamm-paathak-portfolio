import Archive from "@/components/sections/archive";
import { sanityFetch } from "@/sanity/lib/live";
import {
  WORK_CATEGORIES_QUERY,
  buildCategoryPreviewImages,
  type WorkCategory,
} from "@/sanity/lib/queries";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Archive | Shivamm Paathak",
  description: "Explore the complete archive of past works and visual explorations by Shivamm Paathak.",
};

const Page = async () => {
  const { data } = await sanityFetch({
    query: WORK_CATEGORIES_QUERY,
  });

  const categories: WorkCategory[] = (data || []).map((category) => ({
    _id: category._id,
    title: category.title,
    slug: category.slug,
    order: category.order,
    previewImages: buildCategoryPreviewImages(category.projects || []),
  }));

  return (
    <div className="min-h-screen bg-black">
      <Archive categories={categories} />
    </div>
  );
};

export default Page;
