/**
 * Unit tests for turning an "Add a skill" issue into a SKILL.md file.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseSkillFile } from "@/lib/skills";
import { buildSkillFromIssue, findSkillProblems, slugifySkillName } from "../../../scripts/lib/skill-file";

/** Mirrors the body GitHub generates from add-skill.yml. */
function issue(skill: string, name = "_No response_", when = "_No response_"): string {
  return `### Skill\n\n${skill}\n\n### Name\n\n${name}\n\n### When should Claude use it?\n\n${when}`;
}

const FILE = "---\nname: my-skill\ndescription: Does a thing: well.\nlicense: MIT\n---\n\n# My skill\n\n### Name\n\nA heading like the form's.";

describe("buildSkillFromIssue", () => {
  it("keeps a pasted SKILL.md exactly, even with headings that match the form", () => {
    expect(buildSkillFromIssue(issue(FILE))).toEqual({ name: "my-skill", content: `${FILE}\n` });
  });

  it("unwraps a file pasted inside a code fence and handles Windows line endings", () => {
    const body = issue("````markdown\n" + FILE + "\n````").replaceAll("\n", "\r\n");
    expect(buildSkillFromIssue(body)).toEqual({ name: "my-skill", content: `${FILE}\n` });
  });

  it("builds frontmatter from the short answers", () => {
    const { name, content } = buildSkillFromIssue(issue("Do this.", "My Café List!", 'Say "hi": always.\nUse it.'));
    expect(name).toBe("my-cafe-list");
    expect(parseSkillFile(content)).toEqual({
      fields: { name: "my-cafe-list", description: 'Say "hi": always. Use it.' },
      body: "Do this.\n",
    });
  });

  it("lets the form rename a pasted file and keeps its other fields", () => {
    const { content } = buildSkillFromIssue(issue(FILE, "other"));
    expect(parseSkillFile(content).fields).toEqual({ name: "other", description: "Does a thing: well.", license: "MIT" });
  });

  it("never produces a path outside skills/", () => {
    expect(buildSkillFromIssue(issue("x", "../../.github/x", "y")).name).toBe("github-x");
  });

  it("says what is missing", () => {
    expect(() => buildSkillFromIssue(issue("Do this.", "a"))).toThrow("description");
    expect(() => buildSkillFromIssue(issue("Do this.", "!!", "b"))).toThrow("name");
    expect(() => buildSkillFromIssue("hello")).toThrow("form");
  });

  it("uses the same labels, in the same order, as the form", () => {
    const form = readFileSync(".github/ISSUE_TEMPLATE/add-skill.yml", "utf-8");
    expect([...form.matchAll(/label: (.+)/g)].map((match) => match[1])).toEqual(["Skill", "Name", "When should Claude use it?"]);
  });
});

describe("findSkillProblems", () => {
  it("accepts a good skill and explains a bad one", () => {
    expect(findSkillProblems("my-skill", FILE)).toEqual([]);
    expect(findSkillProblems("x", null)[0]).toContain("SKILL.md");
    expect(findSkillProblems("My Skill", "text")).toHaveLength(3);
  });
});

describe("slugifySkillName", () => {
  it("makes a valid folder name", () => {
    expect(slugifySkillName("  Eliana's  Big_List ")).toBe("elianas-big-list");
  });
});
