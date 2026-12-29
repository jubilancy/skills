/**
 * Rules for a valid skills/<name>/SKILL.md file.
 *
 * Responsibilities:
 * - repair an uploaded SKILL.md that lacks a usable name or description
 * - list problems with an existing SKILL.md in words its author can act on
 *
 * Boundary rules:
 * - pure functions; file access lives in inbox.ts and the CLI entrypoints
 */
import { parseSkillFile } from "@/lib/skills/frontmatter";

/** Limits documented at https://support.claude.com/en/articles/12512198-how-to-create-custom-skills */
const MAX_NAME = 64;
const MAX_DESCRIPTION = 1024;

/** An uploaded skill file made ready to save. */
export interface NormalizedSkill {
  /** Folder name under skills/. */
  name: string;
  /** Complete SKILL.md contents. */
  content: string;
  /** True when there was no description and the opening paragraph was used instead. */
  guessedDescription: boolean;
}

/**
 * Turns any title into a valid skill folder name.
 *
 * @param value Name typed by a person.
 * @returns Lowercase letters, digits and single hyphens, or an empty string.
 */
export function slugifySkillName(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, MAX_NAME)
    .replace(/^-+|-+$/g, "");
}

/**
 * Makes an uploaded SKILL.md valid, changing it only where it has to.
 *
 * @param source Uploaded file contents.
 * @param fallbackName Folder or file name to use when the file doesn't name itself.
 * @returns The skill's name and final contents.
 */
export function normalizeSkillFile(source: string, fallbackName: string): NormalizedSkill {
  const { fields, body } = parseSkillFile(source);
  if (!body.trim()) {
    throw new Error("has no instructions in its SKILL.md.");
  }

  const heading = /^#\s+(.+)$/m.exec(body)?.[1] ?? "";
  const name = [fields.name, fallbackName, heading].map((value) => slugifySkillName(value ?? "")).find(Boolean);
  if (!name) {
    throw new Error('needs a name. Add a "name: my-skill" line between --- lines at the top.');
  }

  if (fields.name === name && fields.description) {
    return { name, content: source, guessedDescription: false };
  }

  const opening = body
    .split(/\n\s*\n/)
    .map((block) => block.replace(/^#.*$/gm, "").replace(/\s+/g, " ").trim())
    .find(Boolean);
  const description = (fields.description || opening || heading).slice(0, MAX_DESCRIPTION);
  return {
    name,
    content: [
      "---",
      `name: ${name}`,
      `description: ${JSON.stringify(description)}`,
      ...extraFrontmatter(source),
      "---",
      "",
      `${body.trim()}\n`,
    ].join("\n"),
    guessedDescription: !fields.description,
  };
}

/**
 * Keeps frontmatter lines other than name and description, exactly as written.
 *
 * @param source Uploaded SKILL.md.
 * @returns Lines to carry over.
 */
function extraFrontmatter(source: string): string[] {
  const match = /^\s*---[ \t]*\n([\s\S]*?)\n---/.exec(source.replaceAll("\r\n", "\n"));
  let keep = false;
  return (match?.[1] ?? "").split("\n").filter((line) => {
    const key = /^([A-Za-z][\w-]*):/.exec(line)?.[1];
    if (key) keep = key !== "name" && key !== "description";
    return keep && line.trim() !== "";
  });
}

/**
 * Lists what is wrong with a skill folder.
 *
 * @param folder Folder name under skills/.
 * @param source SKILL.md contents, or null when the file is missing.
 * @returns Problems in plain words; empty when the skill is fine.
 */
export function findSkillProblems(folder: string, source: string | null): string[] {
  if (source === null) {
    return ["has no SKILL.md, so it isn't on the site. The file name must be exactly SKILL.md."];
  }

  const { fields, body } = parseSkillFile(source);
  const problems: string[] = [];
  if (!fields.name) {
    problems.push(`SKILL.md needs a "name: ${folder}" line between --- lines at the top.`);
  } else if (fields.name !== folder) {
    problems.push(`is named "${fields.name}" in SKILL.md. The folder and the name should match.`);
  }
  if (slugifySkillName(folder) !== folder) {
    problems.push("should use only lowercase letters, numbers and single hyphens in its name.");
  }
  if (!fields.description) {
    problems.push("SKILL.md needs a description line, so Claude knows when to use the skill.");
  } else if (fields.description.length > MAX_DESCRIPTION) {
    problems.push(`has a description over ${MAX_DESCRIPTION} characters.`);
  }
  if (!body.trim()) {
    problems.push("SKILL.md has no instructions after the frontmatter.");
  }
  return problems;
}
