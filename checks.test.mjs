import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
const read = (p) => JSON.parse(readFileSync("src/content/" + p, "utf8"));
test("navigation and sections reference configured content", () => {
  const config = read("config.json"),
    site = read("site.json");
  for (const item of config.navigation)
    assert.ok(item.target in config.enabled);
  for (const key of Object.keys(config.enabled))
    if (key !== "hero") assert.ok(site.sections[key]);
  for (const demo of site.demos)
    for (const step of demo.steps) assert.equal(step.length, 2);
});
test("project metadata and case studies pair by slug", () => {
  const files = readdirSync("src/content/projects");
  for (const file of files.filter((f) => f.endsWith(".md")))
    assert.ok(files.includes(file.replace(/\.md$/, ".json")));
  for (const file of files.filter((f) => f.endsWith(".json"))) {
    assert.match(file, /^[a-z0-9-]+\.json$/);
    const project = read("projects/" + file);
    for (const field of ["title", "summary", "category", "figure"])
      assert.ok(project[field]?.trim());
    assert.equal(typeof project.featured, "boolean");
    assert.ok(Number.isFinite(project.order));
    assert.ok(
      readFileSync(
        "src/content/projects/" + file.replace(/\.json$/, ".md"),
        "utf8",
      ).trim(),
    );
  }
});
