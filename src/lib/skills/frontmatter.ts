/**
 * SKILL.md frontmatter parsing.
 *
 * Responsibilities:
 * - split a SKILL.md file into its frontmatter fields and its body
 * - tolerate the small YAML mistakes people make by hand, such as an unquoted
 *   description that contains a colon, instead of failing the site build
 *
 * Boundary rules:
 * - pure string functions, shared by the site and by scripts/
 */

/** A SKILL.md file split into the parts the site and scripts need. */
export interface ParsedSkillFile {
  /** Top-level frontmatter fields as plain strings. Nested values are ignored. */
  fields: Record<string, string>;
  /** Markdown after the frontmatter, or the whole file when there is none. */
  body: string;
}

/**
 * Removes matching YAML quotes from a scalar.
 *
 * @param value Raw text after the field's colon.
 * @returns The unquoted value.
 */
function unquote(value: string): string {
  if (value.length > 1 && value.startsWith('"') && value.endsWith('"')) {
    try {
      return JSON.parse(value) as string;
    } catch {
      return value.slice(1, -1);
    }
  }
  if (value.length > 1 && value.startsWith("'") && value.endsWith("'")) {
    return value.slice(1, -1).replaceAll("''", "'");
  }
  return value;
}

/**
 * Splits a SKILL.md file into frontmatter fields and body.
 *
 * @param source Complete file contents.
 * @returns Parsed fields and the remaining markdown.
 */
export function parseSkillFile(source: string): ParsedSkillFile {
  const text = source.replace(/^\uFEFF/, "").replaceAll("\r\n", "\n").trimStart();
  const match = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(text);
  if (!match) {
    return { fields: {}, body: text };
  }

  const raw: Record<string, string[]> = {};
  let current: string | null = null;
  for (const line of match[1]!.split("\n")) {
    const field = /^([A-Za-z][\w-]*):(?:[ \t]+(.*))?$/.exec(line);
    if (field) {
      current = field[1]!;
      const value = (field[2] ?? "").trim();
      // ">" and "|" only announce that the value is on the following lines.
      raw[current] = /^[>|][+-]?$/.test(value) || !value ? [] : [value];
    } else if (current && /^\s+\S/.test(line)) {
      raw[current]!.push(line.trim());
    }
  }

  const fields = Object.fromEntries(
    Object.entries(raw).map(([key, lines]) => [key, unquote(lines.join(" "))])
  );
  return { fields, body: text.slice(match[0].length).trimStart() };
}

/**
 * Shortens a description to its opening sentence for lists.
 *
 * Skill descriptions usually say what the skill does and then when to use it.
 * Only the first part is useful to someone skimming a page.
 *
 * @param description Full frontmatter description.
 * @returns The first sentence.
 */
export function firstSentence(description: string): string {
  return /^[\s\S]*?[.!?](?=\s+[A-Z])/.exec(description)?.[0] ?? description;
}
