import { z } from "zod";
const str = z.string().trim(),
  required = str.min(1),
  strings = z.array(required).default([]);
const publication = z.enum(["sample", "placeholder", "published"]);
const local = /^\/(?!\/)[^\\\s?#]*$/;
export function safeUrl(value) {
  return (
    !/[\\\s\x00-\x1f]/.test(value) &&
    (local.test(value) ||
      (/^https:\/\//i.test(value) &&
        URL.canParse(value) &&
        !new URL(value).username &&
        !new URL(value).password))
  );
}
const url = str
  .refine((v) => !v || safeUrl(v), "Use a root-relative path or HTTPS URL")
  .optional();
const link = z.strictObject({ label: required, url: required.refine(safeUrl) });
const media = z.strictObject({ src: required.refine(safeUrl), alt: required });
const cover = media.extend({ label: required.optional() });
const links = z.array(link).default([]),
  images = z.array(media).default([]);
export const profileSchema = z.strictObject({
  publication,
  fullName: str.optional(),
  image: url,
  professionalTitle: str.optional(),
  tagline: str.optional(),
  biography: str.optional(),
  location: str.optional(),
  availability: str.optional(),
  resume: url,
  email: z.union([z.email(), z.literal("")]).optional(),
  linkedin: url,
  github: url,
  links,
});
export const projectSchema = z.strictObject({
  publication,
  title: required,
  summary: str.optional(),
  stages: z.array(z.tuple([required, required])).min(1).optional(),
  category: str.optional(),
  classification: str.optional(),
  status: str.optional(),
  complexity: str.optional(),
  technologies: strings,
  integrations: strings,
  cover: cover.optional(),
  previewVideo: url,
  screenshots: images,
  diagrams: images,
  videos: links,
  github: url,
  demo: url,
  documentation: url,
  workflows: links,
  order: z.number().default(0),
  featured: z.boolean().default(false),
  figure: z.enum(["wave", "orbit", "grid"]).optional(),
});
export const skillSchema = z.strictObject({
  publication,
  name: required,
  category: str.optional(),
  icon: url,
  highlight: z.boolean().optional(),
  description: str.optional(),
  proficiency: str.optional(),
  relatedProjects: strings,
});
const base = { publication, name: required },
  steps = z.array(z.tuple([required, required])).min(1);
export const demoSchema = z.discriminatedUnion("kind", [
  z.strictObject({ ...base, kind: z.literal("simulation"), steps,
    scenarios: z.array(z.strictObject({ label: required, steps, note: required })).min(1).optional(),
    card: z.strictObject({ title: required, summary: required, cover: media, previewVideo: url }).optional() }),
  z.strictObject({ ...base, kind: z.literal("workflow"), steps }),
  z.strictObject({
    ...base,
    kind: z.literal("form"),
    prompt: required,
    choices: z
      .array(z.strictObject({ label: required, result: required }))
      .min(1),
  }),
  z.strictObject({
    ...base,
    kind: z.literal("chat"),
    prompt: required,
    replies: z.array(z.strictObject({ keyword: required, reply: required })),
    fallback: required,
  }),
  z.strictObject({ ...base, kind: z.literal("document") }),
  z.strictObject({
    ...base,
    kind: z.literal("webhook"),
    endpoint: z
      .string()
      .regex(/^\/api\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+$/)
      .optional(),
    enabled: z.boolean().default(false),
    prompt: required,
  }),
]);
const row = z.strictObject({ publication, heading: required.optional(), text: required });
const resource = z.strictObject({
  publication,
  label: required,
  file: required.refine((v) => local.test(v)),
});
export const siteSchema = z.strictObject({
  brand: required,
  role: str,
  title: strings,
  titleEndings: strings,
  intro: str,
  introPublication: publication,
  contact: str,
  contentLabel: str,
  sections: z.record(required, required),
  lists: z.object({ resources: z.array(resource) }).catchall(z.array(row)),
});
export const configSchema = z.strictObject({
  publishingMode: z.enum(["auto", "published", "preview"]),
  enabled: z.record(required, z.boolean()),
  navigation: z.array(
    z.strictObject({ label: required, target: required, enabled: z.boolean() }),
  ),
});
