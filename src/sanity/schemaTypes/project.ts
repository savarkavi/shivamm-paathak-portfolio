import { defineArrayMember, defineField, defineType } from "sanity";

export const projectType = defineType({
  name: "project",
  title: "Project",
  type: "document",
  fields: [
    defineField({
      name: "client",
      title: "Client / Shot For",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "shootTitle",
      title: "Shoot Title",
      type: "string",
      description:
        "Optional. Used to distinguish multiple shoots for the same client.",
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      description:
        "Generated from client name, or client name + shoot title if a shoot title is provided.",
      options: {
        source: (doc) => {
          const clientName = (doc.client as string | undefined)?.trim();
          const shootTitle = (doc.shootTitle as string | undefined)?.trim();

          return [clientName, shootTitle].filter(Boolean).join(" ") || "project";
        },
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "reference",
      to: [{ type: "workCategory" }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "gallery",
      title: "Project Gallery",
      description:
        "The first image in the gallery is used as the project cover image.",
      type: "array",
      of: [
        defineArrayMember({
          name: "galleryImage",
          title: "Image",
          type: "image",
          options: {
            hotspot: true,
          },
          fields: [
            defineField({
              name: "alt",
              title: "Alt Text",
              type: "string",
              description:
                "Optional. Describe the image for accessibility when needed.",
            }),
          ],
          validation: (Rule) => Rule.required().assetRequired(),
        }),
        defineArrayMember({
          name: "galleryVideo",
          title: "Video",
          type: "file",
          options: {
            accept: "video/*",
          },
          fields: [
            defineField({
              name: "alt",
              title: "Alt Text",
              type: "string",
              description:
                "Optional. Add accessible fallback text for this video.",
            }),
          ],
          validation: (Rule) => Rule.required().assetRequired(),
        }),
      ],
      options: {
        layout: "grid",
      },
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({
      name: "behindTheScenes",
      title: "Behind the scenes",
      type: "array",
      of: [
        defineArrayMember({
          name: "btsImage",
          title: "Image",
          type: "image",
          options: {
            hotspot: true,
          },
          fields: [
            defineField({
              name: "alt",
              title: "Alt Text",
              type: "string",
              description:
                "Optional. Describe the image for accessibility when needed.",
            }),
          ],
          validation: (Rule) => Rule.required().assetRequired(),
        }),
        defineArrayMember({
          name: "btsVideo",
          title: "Video",
          type: "file",
          options: {
            accept: "video/*",
          },
          fields: [
            defineField({
              name: "alt",
              title: "Alt Text",
              type: "string",
              description:
                "Optional. Add accessible fallback text for this video.",
            }),
          ],
          validation: (Rule) => Rule.required().assetRequired(),
        }),
      ],
      options: {
        layout: "grid",
      },
    }),
  ],
  preview: {
    select: {
      clientName: "client",
      shootTitle: "shootTitle",
      categoryTitle: "category.title",
      gallery: "gallery",
    },
    prepare({ clientName, shootTitle, categoryTitle, gallery }) {
      const firstGalleryImage = Array.isArray(gallery)
        ? gallery.find(
            (item: { _type?: string; asset?: unknown }) =>
              item?._type === "galleryImage" && Boolean(item?.asset),
          )
        : undefined;

      const title =
        [clientName?.trim(), shootTitle?.trim()].filter(Boolean).join(" ") ||
        "Project";

      return {
        title,
        subtitle: categoryTitle,
        media: firstGalleryImage,
      };
    },
  },
});
