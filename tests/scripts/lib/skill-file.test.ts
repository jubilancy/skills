/**
 * Unit tests for the SKILL.md rules applied to uploads.
 */
import { describe, expect, it } from "vitest";
import { parseSkillFile } from "@/lib/skills";
import { findSkillProblems, normalizeSkillFile, slugifySkillName } from "../../../scripts/lib/skill-file";

const FILE = "---\nname: my-skill\ndescription: Does a thing: well.\nlicense: MIT\n---\n\n# My skill\n\nSteps.\n";

describe("normalizeSkillFile", () => {
  it("leaves a valid file exactly as it is", () => {
    expect(normalizeSkillFile(FILE, "other")).toEqual({ name: "my-skill", content: FILE, guessedDescription: false });
  });

  it("fixes an invalid name and keeps the other fields", () => {
    const { name, content } = normalizeSkillFile(FILE.replace("my-skill", "My Skill"), "");
    expect(name).toBe("my-skill");
    expect(parseSkillFile(content).fields).toEqual({ name, description: "Does a thing: well.", license: "MIT" });
  });

  it("fills in a missing name and description, and says so", () => {
    const result = normalizeSkillFile("# Mood board\n\nCollect \"nice\"\nimages.\n\nMore.", "");
    expect(result).toMatchObject({ name: "mood-board", guessedDescription: true });
    expect(parseSkillFile(result.content).fields.description).toBe('Collect "nice" images.');
  });

  it("never produces a path outside skills/", () => {
    expect(normalizeSkillFile("---\nname: ../../.github/x\n---\nBody", "").name).toBe("github-x");
  });

  it("explains files it can't use", () => {
    expect(() => normalizeSkillFile("---\nname: a\n---\n", "a")).toThrow("no instructions");
    expect(() => normalizeSkillFile("Just text", "")).toThrow("needs a name");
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
    expect(slugifySkillName("  Eliana's  Café_List ")).toBe("elianas-cafe-list");
  });
});
