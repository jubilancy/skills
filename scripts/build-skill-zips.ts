#!/usr/bin/env node

/**
 * CLI entrypoint that packs each skill in skills/ into its own ZIP.
 *
 * Responsibilities:
 * - write out/downloads/<name>.zip with the skill folder at its root, which is
 *   the layout the Claude app expects when a skill is uploaded
 * - print a GitHub Actions warning for each skill that needs fixing, without
 *   failing the build
 *
 * Usage: tsx scripts/build-skill-zips.ts [output folder]
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { findSkillProblems } from "./lib/skill-file";

const outDir = resolve(process.argv[2] ?? "out/downloads");
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const folders = readdirSync("skills", { withFileTypes: true })
  .filter((item) => item.isDirectory())
  .map((item) => item.name);
let packed = 0;

for (const folder of folders) {
  let source: string | null = null;
  try {
    source = readFileSync(join("skills", folder, "SKILL.md"), "utf-8");
  } catch {
    // Reported below as a missing SKILL.md.
  }

  for (const problem of findSkillProblems(folder, source)) {
    console.log(`::warning file=skills/${folder}/SKILL.md::skills/${folder} ${problem}`);
  }

  if (source !== null) {
    execFileSync("zip", ["-qrX", join(outDir, `${folder}.zip`), `./${folder}`], { cwd: "skills" });
    packed += 1;
  }
}

console.log(`Packed ${packed} of ${folders.length} skills into ${outDir}`);
