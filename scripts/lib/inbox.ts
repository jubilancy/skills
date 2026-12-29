/**
 * Moves uploads from inbox/ into skills/.
 *
 * Responsibilities:
 * - find every skill in a zip, a folder or a standalone markdown file
 * - save each to skills/<name>/ and clear it from the inbox
 * - leave anything unreadable in the inbox and say why, without stopping the rest
 *
 * Boundary rules:
 * - file access only; the SKILL.md rules live in skill-file.ts
 */
import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, extname, join } from "node:path";
import { normalizeSkillFile } from "./skill-file";

/** What happened to the uploads. */
export interface InboxResult {
  /** Names of skills that are new. */
  added: string[];
  /** Names of skills that replaced an earlier version. */
  updated: string[];
  /** Things worth checking on skills that were saved. */
  notes: string[];
  /** Uploads left in the inbox, each with its reason. */
  problems: string[];
}

/** Files computers add on their own, which never belong in a skill. */
const JUNK = /^(__MACOSX|\.DS_Store|\._.*|Thumbs\.db|\.git)$/;

/**
 * Lists a folder without system files or symbolic links.
 *
 * @param dir Folder to list.
 * @returns Paths inside the folder, in name order.
 */
function list(dir: string): string[] {
  return readdirSync(dir)
    .filter((name) => !JUNK.test(name))
    .sort()
    .map((name) => join(dir, name))
    .filter((path) => !lstatSync(path).isSymbolicLink());
}

/** True for the extensions skills are shared in as archives. */
const isArchive = (path: string) => [".zip", ".skill"].includes(extname(path).toLowerCase());

/** File name without its extension. */
const stem = (path: string) => basename(path, extname(path));

/**
 * Processes everything in the inbox.
 *
 * @param inboxDir Folder that receives uploads.
 * @param skillsDir Folder that holds one subfolder per skill.
 * @returns What was saved and what was not.
 */
export function unpackInbox(inboxDir: string, skillsDir: string): InboxResult {
  const result: InboxResult = { added: [], updated: [], notes: [], problems: [] };

  /** Saves one skill. A folder replaces the whole skill; a lone file replaces only SKILL.md. */
  function save(skillFile: string, fallbackName: string, folder: string | null): void {
    const { name, content, guessedDescription } = normalizeSkillFile(
      readFileSync(skillFile, "utf-8"),
      fallbackName
    );
    if (result.added.includes(name) || result.updated.includes(name)) {
      throw new Error(`has the same name as another skill in this upload, "${name}".`);
    }

    const target = join(skillsDir, name);
    const existed = existsSync(target);
    if (folder) {
      rmSync(target, { recursive: true, force: true });
      cpSync(folder, target, {
        recursive: true,
        filter: (path) =>
          path === folder ||
          (path !== skillFile && !JUNK.test(basename(path)) && !lstatSync(path).isSymbolicLink()),
      });
    }
    mkdirSync(target, { recursive: true });
    writeFileSync(join(target, "SKILL.md"), content);
    (existed ? result.updated : result.added).push(name);
    if (guessedDescription) {
      result.notes.push(`${name} had no description, so its opening paragraph was used. Check it reads well.`);
    }
  }

  /**
   * Finds and saves the skills in one upload.
   *
   * @param path File or folder to look in.
   * @param label Name to show in messages.
   * @param fallbackName Name for a skill that doesn't name itself.
   * @param depth How many archives deep this is.
   * @returns Number of skills found, whether or not they could be saved.
   */
  function visit(path: string, label: string, fallbackName: string, depth: number): number {
    const attempt = (action: () => void): number => {
      try {
        action();
      } catch (err: unknown) {
        result.problems.push(`${label} ${err instanceof Error ? err.message : String(err)}`);
      }
      return 1;
    };

    if (lstatSync(path).isDirectory()) {
      const entries = list(path);
      const skillFile = entries.find(
        (entry) => basename(entry).toLowerCase() === "skill.md" && lstatSync(entry).isFile()
      );
      if (skillFile) {
        return attempt(() => save(skillFile, fallbackName, path));
      }
      return entries
        .filter((entry) => lstatSync(entry).isDirectory() || isArchive(entry))
        .reduce(
          (found, entry) => found + visit(entry, `${label}/${basename(entry)}`, stem(entry), depth),
          0
        );
    }

    if (isArchive(path)) {
      if (depth >= 3) return 0;
      const temp = mkdtempSync(join(tmpdir(), "skill-"));
      try {
        try {
          // The empty password makes a protected zip fail instead of waiting for input.
          execFileSync("unzip", ["-qq", "-o", "-P", "", path, "-d", temp], { stdio: "ignore" });
        } catch {
          return attempt(() => {
            throw new Error("couldn't be unzipped. It may be damaged or have a password.");
          });
        }
        return visit(temp, label, fallbackName, depth + 1);
      } finally {
        rmSync(temp, { recursive: true, force: true });
      }
    }

    if (extname(path).toLowerCase() === ".md") {
      // "SKILL.md" and "SKILL (1).md" say nothing about the skill, so they are not used as a name.
      const name = /^skill\b/i.test(stem(path)) ? "" : stem(path);
      return attempt(() => save(path, name, null));
    }
    return 0;
  }

  mkdirSync(skillsDir, { recursive: true });
  // SKILL.md directly in the inbox is a standalone file, not a sign that the inbox is a skill.
  for (const path of existsSync(inboxDir) ? list(inboxDir) : []) {
    const label = basename(path);
    if (label === "README.md") continue;

    const before = result.problems.length;
    if (visit(path, label, stem(path), 0) === 0) {
      result.problems.push(`${label} has no SKILL.md in it.`);
    }
    if (result.problems.length === before) {
      rmSync(path, { recursive: true, force: true });
    }
  }
  return result;
}
