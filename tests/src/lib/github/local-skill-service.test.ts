/**
 * Unit tests for reading the skills stored in this repository.
 */
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { PLUGINS } from "@/lib/catalog";
import { getLocalSkillDetail, listLocalSkills } from "@/lib/github/local-skill-service";

const own = PLUGINS.find((plugin) => plugin.local)!;

it("lists folders that have a SKILL.md and skips the rest", async () => {
  const dir = mkdtempSync(join(tmpdir(), "skills-"));
  mkdirSync(join(dir, "good"));
  mkdirSync(join(dir, "empty"));
  writeFileSync(join(dir, "good", "SKILL.md"), "---\nname: good\ndescription: Helps.\n---\nBody");

  const skills = await listLocalSkills(own, dir);
  expect(skills).toMatchObject([
    { name: "good", description: "Helps.", path: "skills/good", downloadUrl: "/skills/downloads/good.zip" },
  ]);
  expect(await getLocalSkillDetail(own, "missing", dir)).toMatchObject({ files: [], readme: null });
});

it("returns nothing when the folder does not exist", async () => {
  expect(await listLocalSkills(own, "/nonexistent")).toEqual([]);
});
