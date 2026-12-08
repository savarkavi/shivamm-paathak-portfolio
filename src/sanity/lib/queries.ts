import { defineQuery } from "next-sanity";

export type WorkCategoryPreviewImage = {
  alt: string;
  url: string | null;
  width?: number | null;
  height?: number | null;
  blurDataURL?: string | null;
};

export type WorkCategory = {
  _id: string;
  title: string;
  slug: string;
  order?: number;
  previewImages: WorkCategoryPreviewImage[];
};

type WorkCategoryProjectImage = {
  alt?: string | null;
  assetId?: string | null;
  url: string | null;
  width?: number | null;
  height?: number | null;
  blurDataURL?: string | null;
};

type WorkCategoryQueryProject = {
  _id: string;
  fallbackAlt?: string | null;
  galleryImages?: WorkCategoryProjectImage[] | null;
};

const MAX_CATEGORY_PREVIEW_IMAGES = 4;

export function formatProjectTitle(
  client?: string | null,
  shootTitle?: string | null,
  fallback = "",
): string {
  const formatted = [client?.trim(), shootTitle?.trim()]
    .filter(Boolean)
    .join(" ");

  return formatted || fallback;
}

export function buildCategoryPreviewImages(
  projects: WorkCategoryQueryProject[],
): WorkCategoryPreviewImage[] {
  const projectImageLists: WorkCategoryPreviewImage[][] = projects
    .map((project) => {
      const seenKeys = new Set<string>();
      const images: WorkCategoryPreviewImage[] = [];
      const fallbackAlt = project.fallbackAlt || "Project preview";

      for (const item of project.galleryImages || []) {
        if (!item?.url) continue;
        const key = item.assetId || item.url;
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);
        images.push({
          alt: item.alt || fallbackAlt,
          url: item.url,
          width: item.width,
          height: item.height,
          blurDataURL: item.blurDataURL,
        });
      }

      return images;
    })
    .filter((images) => images.length > 0);

  if (projectImageLists.length === 0) {
    return [];
  }

  const previewImages: WorkCategoryPreviewImage[] = [];
  const maxImagesInAnyProject = Math.max(
    ...projectImageLists.map((images) => images.length),
  );

  for (
    let imageIndex = 0;
    imageIndex < maxImagesInAnyProject &&
    previewImages.length < MAX_CATEGORY_PREVIEW_IMAGES;
    imageIndex++
  ) {
    for (const images of projectImageLists) {
      if (previewImages.length >= MAX_CATEGORY_PREVIEW_IMAGES) break;
      const image = images[imageIndex];
      if (image) {
        previewImages.push(image);
      }
    }
  }

  return previewImages;
}

export const WORK_CATEGORIES_QUERY = defineQuery(`
  *[_type == "workCategory"]
    | order(order asc, title asc) {
      _id,
      title,
      "slug": slug.current,
      order,
      "projects": *[_type == "project" && category._ref == ^._id]
        | order(_createdAt desc)[0...4] {
          _id,
          "fallbackAlt": select(
            defined(client) && client != "" && defined(shootTitle) && shootTitle != "" => client + " " + shootTitle,
            coalesce(client, shootTitle, "Project preview")
          ),
          "galleryImages": gallery[_type == "galleryImage"][0...4] {
            alt,
            "assetId": asset->_id,
            "url": asset->url,
            "width": asset->metadata.dimensions.width,
            "height": asset->metadata.dimensions.height,
            "blurDataURL": asset->metadata.lqip
          }
        }
    }
`);

export const PROJECT_BY_SLUG_QUERY = defineQuery(`
  *[_type == "project" && slug.current == $slug][0] {
    _id,
    "slug": slug.current,
    "category": category->title,
    client,
    shootTitle,
    gallery[] {
      "mediaType": select(
        _type == "galleryImage" => "image",
        _type == "galleryVideo" => "video"
      ),
      "image": select(
        _type == "galleryImage" => asset-> {
          url,
          "width": metadata.dimensions.width,
          "height": metadata.dimensions.height,
          "blurDataURL": metadata.lqip
        }
      ),
      "video": select(
        _type == "galleryVideo" => asset->url
      ),
      alt
    },
    behindTheScenes[] {
      "mediaType": select(
        _type == "btsImage" => "image",
        _type == "btsVideo" => "video"
      ),
      "image": select(
        _type == "btsImage" => asset-> {
          url,
          "width": metadata.dimensions.width,
          "height": metadata.dimensions.height,
          "blurDataURL": metadata.lqip
        }
      ),
      "video": select(
        _type == "btsVideo" => asset->url
      ),
      alt
    }
  }
`);

export type CategoryProject = {
  _id: string;
  projectId: string;
  title: string | null;
  imageUrl: string | null;
  altText: string;
};

export const PROJECTS_BY_CATEGORY_QUERY = defineQuery(`
  *[_type == "project" && category->slug.current == $category] | order(_createdAt desc) {
    _id,
    "projectId": slug.current,
    "title": select(
      defined(client) && client != "" && defined(shootTitle) && shootTitle != "" => client + " " + shootTitle,
      coalesce(client, shootTitle)
    ),
    "imageUrl": gallery[_type == "galleryImage"][0].asset->url,
    "altText": coalesce(
      gallery[_type == "galleryImage"][0].alt,
      select(
        defined(client) && client != "" && defined(shootTitle) && shootTitle != "" => client + " " + shootTitle,
        coalesce(client, shootTitle)
      ),
      "Project cover"
    )
  }
`);

export type LatestProject = {
  _id: string;
  slug: string;
  title: string;
  category: string;
  image: {
    url: string;
    width?: number | null;
    height?: number | null;
    blurDataURL?: string | null;
  } | null;
  alt: string;
};

export const LATEST_PROJECTS_QUERY = defineQuery(`
  *[_type == "project"] | order(_createdAt desc)[0...5] {
    _id,
    "slug": slug.current,
    "title": select(
      defined(client) && client != "" && defined(shootTitle) && shootTitle != "" => client + " " + shootTitle,
      coalesce(client, shootTitle)
    ),
    "category": category->title,
    "image": gallery[_type == "galleryImage"][0].asset-> {
      url,
      "width": metadata.dimensions.width,
      "height": metadata.dimensions.height,
      "blurDataURL": metadata.lqip
    },
    "alt": coalesce(
      gallery[_type == "galleryImage"][0].alt,
      select(
        defined(client) && client != "" && defined(shootTitle) && shootTitle != "" => client + " " + shootTitle,
        coalesce(client, shootTitle)
      ),
      "Project cover"
    )
  }
`);

export type AboutPageContent = {
  landingIntro: string;
  aboutBio: string;
  collaborationNote: string;
  aboutImage: {
    url: string;
    width?: number | null;
    height?: number | null;
    blurDataURL?: string | null;
  } | null;
  aboutImageAlt: string;
  instagramUrl?: string | null;
  twitterUrl?: string | null;
  linkedinUrl?: string | null;
  email?: string | null;
};

export const ABOUT_PAGE_QUERY = defineQuery(`
  *[_type == "aboutPage"][0] {
    landingIntro,
    aboutBio,
    collaborationNote,
    "aboutImage": aboutImage.asset-> {
      url,
      "width": metadata.dimensions.width,
      "height": metadata.dimensions.height,
      "blurDataURL": metadata.lqip
    },
    aboutImageAlt,
    instagramUrl,
    twitterUrl,
    linkedinUrl,
    email
  }
`);
