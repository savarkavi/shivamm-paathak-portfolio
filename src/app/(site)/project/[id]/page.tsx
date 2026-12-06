import { notFound } from "next/navigation";
import { sanityFetch } from "@/sanity/lib/live";
import {
  PROJECT_BY_SLUG_QUERY,
  formatProjectTitle,
} from "@/sanity/lib/queries";
import ProjectImageSequence from "@/components/sections/project/ProjectImageSequence";
import type { ProjectMedia } from "@/components/sections/project/ProjectImageSequence";
import type { Metadata } from "next";

type ProjectPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { id } = await params;
  const { data: project } = await sanityFetch({
    query: PROJECT_BY_SLUG_QUERY,
    params: { slug: id },
  });

  if (!project) {
    return {
      title: "Project Not Found | Shivamm Paathak",
    };
  }

  const projectTitle = formatProjectTitle(
    project.client,
    project.shootTitle,
    "Client Work",
  );
  return {
    title: `${projectTitle} | Shivamm Paathak`,
    description: `Photography project for ${projectTitle} by Shivamm Paathak.`,
  };
}

const Page = async ({ params }: ProjectPageProps) => {
  const { id } = await params;

  const { data: project } = await sanityFetch({
    query: PROJECT_BY_SLUG_QUERY,
    params: { slug: id },
  });

  if (!project) {
    notFound();
  }

  const media = (project.gallery || []).flatMap<ProjectMedia>((item, index) => {
    if (item.mediaType === "image" && item.image?.url) {
      return [
        {
          type: "image" as const,
          src: item.image.url,
          alt: item.alt || `Project image ${index + 1}`,
          width: item.image.width || undefined,
          height: item.image.height || undefined,
          blurDataURL: item.image.blurDataURL ?? undefined,
        },
      ];
    }

    if (item.mediaType === "video" && item.video) {
      return [
        {
          type: "video" as const,
          src: item.video,
          alt: item.alt || `Project video ${index + 1}`,
        },
      ];
    }

    return [];
  });

  const btsHref = project.behindTheScenes?.length ? `/project/${id}/bts` : null;

  return <ProjectImageSequence media={media} btsHref={btsHref} />;
};

export default Page;
