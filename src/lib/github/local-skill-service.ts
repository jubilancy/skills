/**
 * Reads the skills stored in this repository's own skills/ folder.
 *
 * Responsibilities:
 * - list every skills/<name>/SKILL.md at build time, straight from disk
 * - warn about a skill that is missing something without failing the build,
 *   so that one unfinished skill never takes the whole site down
 *
 * Boundary rules:
 * - build-time only; never import from a client component
 */
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import type { PluginConfig } from "@/lib/catalog";
import { buildPublicAssetPath } from "@/lib/seo";
import { parseSkillFile } from "@/lib/skills/frontmatter";
import type { SkillDetail, SkillEntry } from "./types";

/** Folder that holds one subfolder per skill. */
const LOCAL_SKILLS_DIR = join(process.cwd(), "skills");

/**
 * Builds the site path of a local skill's ZIP, written by scripts/build-skill-zips.ts.
 *
 * @param skillName Skill folder name.
 * @returns Root-relative URL of the ZIP.
 */
export function buildLocalSkillDownloadUrl(skillName: string): string {
  return buildPublicAssetPath(`downloads/${skillName}.zip`);
}

/**
 * Reads one skill folder.
 *
 * @param plugin Catalog entry for this repository.
 * @param skillName Skill folder name.
 * @param skillsDir Folder to read from.
 * @returns Page-ready skill detail, with an empty file list when the folder does not exist.
 */
export async function getLocalSkillDetail(
  plugin: PluginConfig,
  skillName: string,
  skillsDir = LOCAL_SKILLS_DIR
): Promise<SkillDetail> {
  const files: string[] = await readdir(join(skillsDir, skillName)).catch(() => []);
  const readme = files.includes("SKILL.md")
    ? await readFile(join(skillsDir, skillName, "SKILL.md"), "utf-8")
    : null;

  return {
    name: skillName,
    path: `skills/${skillName}`,
    repo: plugin,
    downloadUrl: buildLocalSkillDownloadUrl(skillName),
    description: readme ? parseSkillFile(readme).fields.description : undefined,
    readme,
    files: files.sort(),
  };
}

/**
 * Lists the skills stored in this repository.
 *
 * @param plugin Catalog entry for this repository.
 * @param skillsDir Folder to read from.
 * @returns One entry per folder that contains a SKILL.md, in name order.
 */
export async function listLocalSkills(
  plugin: PluginConfig,
  skillsDir = LOCAL_SKILLS_DIR
): Promise<SkillEntry[]> {
  const folders = (await readdir(skillsDir, { withFileTypes: true }).catch(() => []))
    .filter((item) => item.isDirectory())
    .map((item) => item.name)
    .sort();
  const details = await Promise.all(
    folders.map((name) => getLocalSkillDetail(plugin, name, skillsDir))
  );

  return details
    .filter((skill) => skill.readme !== null)
    .map(({ name, path, repo, downloadUrl, description }) => ({
      name,
      path,
      repo,
      downloadUrl,
      description,
    }));
}
