import { type SchemaTypeDefinition } from "sanity";
import { aboutPageType } from "./aboutPage";
import { projectType } from "./project";
import { workCategoryType } from "./workCategory";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    workCategoryType,
    projectType,
    aboutPageType,
  ],
};
