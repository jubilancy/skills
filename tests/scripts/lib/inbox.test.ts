/**
 * Tests for the skill drop box, using real files and zips in a temporary folder.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { beforeEach, expect, it } from "vitest";
import { unpackInbox } from "../../../scripts/lib/inbox";

let root: string;
let inbox: string;
let skills: string;

/** Writes a file, creating its folders. */
function put(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

/** Builds a minimal valid SKILL.md. */
const skill = (name: string, body = "Steps.") => `---\nname: ${name}\ndescription: Helps.\n---\n${body}\n`;

/** Zips everything inside a folder into the inbox. */
function zipInto(name: string, from: string): void {
  execFileSync("zip", ["-qr", join(inbox, name), "."], { cwd: from });
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "inbox-"));
  inbox = join(root, "inbox");
  skills = join(root, "skills");
  put(join(inbox, "README.md"), "# Drop skills here");
});

it("takes a zip, a standalone file and a folder in one upload", () => {
  put(join(root, "z", "zipped", "SKILL.md"), skill("zipped"));
  put(join(root, "z", "zipped", "scripts", "run.py"), "print(1)");
  put(join(root, "z", "__MACOSX", "zipped", "._SKILL.md"), "junk");
  zipInto("whatever.zip", join(root, "z"));
  put(join(inbox, "SKILL.md"), skill("lone"));
  put(join(inbox, "SKILL (1).md"), skill("second"));
  put(join(inbox, "folder", "SKILL.md"), skill("folder"));
  put(join(inbox, "folder", ".DS_Store"), "junk");

  const result = unpackInbox(inbox, skills);
  expect(result.problems).toEqual([]);
  expect(result.added.sort()).toEqual(["folder", "lone", "second", "zipped"]);
  expect(readFileSync(join(skills, "zipped", "scripts", "run.py"), "utf-8")).toBe("print(1)");
  expect(readdirSync(join(skills, "folder"))).toEqual(["SKILL.md"]);
  expect(readdirSync(inbox)).toEqual(["README.md"]);
});

it("finds many skills in one zip, wherever they are, including zips in zips", () => {
  put(join(root, "inner", "SKILL.md"), skill("nested"));
  mkdirSync(join(root, "z", "repo"), { recursive: true });
  execFileSync("zip", ["-qr", join(root, "z", "nested.zip"), "."], { cwd: join(root, "inner") });
  put(join(root, "z", "repo", "skills", "a", "SKILL.md"), skill("a"));
  put(join(root, "z", "repo", "skills", "b", "skill.md"), skill("b"));
  zipInto("all.zip", join(root, "z"));

  expect(unpackInbox(inbox, skills).added.sort()).toEqual(["a", "b", "nested"]);
  expect(readdirSync(join(skills, "b"))).toEqual(["SKILL.md"]);
});

it("names a skill after its zip or file when it doesn't name itself", () => {
  put(join(root, "z", "SKILL.md"), "Do this.");
  zipInto("Mood Board.zip", join(root, "z"));
  put(join(inbox, "Color Names.md"), "Do that.");
  const result = unpackInbox(inbox, skills);
  expect(result.added.sort()).toEqual(["color-names", "mood-board"]);
  expect(result.notes).toHaveLength(2);
});

it("replaces the whole skill for a folder, and only SKILL.md for a lone file", () => {
  put(join(skills, "a", "old.txt"), "old");
  put(join(skills, "b", "keep.txt"), "keep");
  put(join(inbox, "a", "SKILL.md"), skill("a"));
  put(join(inbox, "b.md"), skill("b"));
  expect(unpackInbox(inbox, skills).updated).toEqual(["a", "b"]);
  expect(readdirSync(join(skills, "a"))).toEqual(["SKILL.md"]);
  expect(readdirSync(join(skills, "b"))).toEqual(["SKILL.md", "keep.txt"]);
});

it("keeps unreadable uploads in the inbox, says why, and still saves the rest", () => {
  put(join(inbox, "broken.zip"), "not a zip");
  put(join(inbox, "photo.png"), "x");
  put(join(inbox, "empty", "notes.txt"), "x");
  put(join(inbox, "good.md"), skill("good"));
  const result = unpackInbox(inbox, skills);
  expect(result.added).toEqual(["good"]);
  expect(result.problems).toHaveLength(3);
  expect(readdirSync(inbox).sort()).toEqual(["README.md", "broken.zip", "empty", "photo.png"]);
});

it("doesn't let two uploads with one name overwrite each other", () => {
  put(join(inbox, "one.md"), skill("same", "First."));
  put(join(inbox, "two.md"), skill("same", "Second."));
  const result = unpackInbox(inbox, skills);
  expect(result.problems[0]).toContain("same name");
  expect(readFileSync(join(skills, "same", "SKILL.md"), "utf-8")).toContain("First.");
  expect(existsSync(join(inbox, "two.md"))).toBe(true);
});

it("leaves out symbolic links", () => {
  put(join(inbox, "a", "SKILL.md"), skill("a"));
  symlinkSync("/etc/passwd", join(inbox, "a", "link"));
  unpackInbox(inbox, skills);
  expect(readdirSync(join(skills, "a"))).toEqual(["SKILL.md"]);
});
