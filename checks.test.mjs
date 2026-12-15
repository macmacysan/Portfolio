import test from "node:test";
import assert from "node:assert/strict";
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readContent } from "./content/load.mjs";
import {
  projectSchema,
  profileSchema,
  skillSchema,
  demoSchema,
} from "./content/schema.mjs";
const json = (file) => JSON.parse(readFileSync(file, "utf8"));
test("current authoring files pass validation in both modes", () => {
  readContent(false);
  readContent(true);
});
test("reusable examples match the content schemas", () => {
  profileSchema.parse(json("examples/profile.json"));
  projectSchema.parse(json("examples/project.json"));
  json("examples/skills.json").forEach((s) => skillSchema.parse(s));
  json("examples/demos.json").forEach((d) => demoSchema.parse(d));
});
test("invalid URLs, undeclared credentials and external webhook targets fail validation", () => {
  assert.throws(() =>
    profileSchema.parse({
      publication: "sample",
      github: "javascript:alert(1)",
    }),
  );
  const demo = {
    name: "Test",
    kind: "webhook",
    publication: "sample",
    prompt: "Test",
  };
  assert.throws(() =>
    demoSchema.parse({ ...demo, endpoint: "https://example.org/api/test" }),
  );
  assert.throws(() => demoSchema.parse({ ...demo, apiKey: "invalid" }));
});
test("publishing filters records before serialization and renders technical Markdown", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "portfolio-content-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  cpSync("src/content", dir, { recursive: true });
  const put = (file, obj) =>
    writeFileSync(join(dir, file), JSON.stringify(obj));
  const config = json(join(dir, "config.json"));
  put("config.json", { ...config, publishingMode: "auto" });
  put("profile.json", {
    publication: "placeholder",
    biography: "unpublished biography",
  });
  put("demos.json", [
    { kind: "document", name: "hidden document", publication: "sample" },
  ]);
  put("skills.json", [
    {
      name: "Approved technology",
      publication: "published",
      relatedProjects: ["fixture"],
    },
  ]);
  put("projects/fixture.json", {
    title: "Approved case",
    publication: "published",
  });
  writeFileSync(
    join(dir, "projects/fixture.md"),
    readFileSync("examples/project.md", "utf8") +
      "\n<script>alert(1)</script>\n\n[unsafe](javascript:alert)\n",
  );
  const draft = readContent(false, dir),
    live = readContent(true, dir);
  assert.ok(draft.demos.some((d) => d.name === "hidden document"));
  assert.equal(live.profile, null);
  assert.equal(live.demos.length, 0);
  assert.equal(live.site.contentLabel, "");
  const p = live.projects.find((p) => p.slug === "fixture");
  assert.match(p.html, /<table>/);
  assert.match(p.html, /<pre>/);
  assert.doesNotMatch(p.html, /<script|href="javascript:/i);
  assert.ok(live.skills.some((s) => s.name === "Approved technology"));
  assert.doesNotMatch(
    JSON.stringify(live),
    /unpublished biography|hidden document/,
  );
  put("skills.json", [
    {
      name: "Broken reference",
      publication: "sample",
      relatedProjects: ["no-such-project"],
    },
  ]);
  assert.throws(() => readContent(true, dir), /Unknown related project/);
});
