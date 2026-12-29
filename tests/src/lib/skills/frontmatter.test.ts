/**
 * Unit tests for SKILL.md frontmatter parsing.
 */
import { describe, expect, it } from "vitest";
import { firstSentence, parseSkillFile } from "@/lib/skills";

describe("parseSkillFile", () => {
  it("splits fields from the body and tolerates colons in an unquoted description", () => {
    const parsed = parseSkillFile("---\r\nname: a\r\ndescription: Do it: well. Use when asked.\r\n---\r\n\r\n# A\r\n");
    expect(parsed.fields).toEqual({ name: "a", description: "Do it: well. Use when asked." });
    expect(parsed.body).toBe("# A\n");
  });

  it("reads quoted and multi-line values", () => {
    const parsed = parseSkillFile('---\nname: "a"\ndescription: >-\n  One line\n  and two.\n---\nBody');
    expect(parsed.fields).toEqual({ name: "a", description: "One line and two." });
  });

  it("returns the whole text as the body when there is no frontmatter", () => {
    expect(parseSkillFile("# A\n\n---\n\nmore")).toEqual({ fields: {}, body: "# A\n\n---\n\nmore" });
  });
});

describe("firstSentence", () => {
  it("drops the when-to-use part but keeps dots inside names", () => {
    expect(firstSentence("Organize a Raindrop.io collection. Use when asked.")).toBe("Organize a Raindrop.io collection.");
    expect(firstSentence("No full stop")).toBe("No full stop");
  });
});
