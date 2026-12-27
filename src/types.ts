import type { z } from "zod";
import type {
  profileSchema,
  projectSchema,
  skillSchema,
  demoSchema,
  siteSchema,
} from "../content/schema.mjs";
import type siteData from "./content/site.json";
export interface Profile extends z.infer<typeof profileSchema> {}
export interface Project extends z.infer<typeof projectSchema> {
  slug: string;
  html: string;
}
export interface Skill extends z.infer<typeof skillSchema> {}
export type Demo = z.infer<typeof demoSchema>;
type Lists = typeof siteData.lists;
export interface PortfolioContent {
  preview: boolean;
  site: Omit<z.infer<typeof siteSchema>, "lists" | "sections"> & {
    sections: typeof siteData.sections;
    lists: {
      [K in keyof Lists]: K extends "resources"
        ? { label: string; file: string }[]
        : { heading?: string; text: string }[];
    };
  };
  profile: Profile | null;
  projects: Project[];
  skills: Skill[];
  demos: Demo[];
}
