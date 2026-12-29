#!/usr/bin/env node

/**
 * CLI entrypoint that writes a skill from an "Add a skill" issue.
 *
 * Responsibilities:
 * - read the issue body from the ISSUE_BODY environment variable
 * - write skills/<name>/SKILL.md, replacing an earlier version of the same skill
 * - report the result as GitHub Actions step outputs: name, action and error
 *
 * A problem with the submission is an output, not a crash, so the workflow can
 * post it on the issue.
 */
import { appendFile, mkdir, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { buildSkillFromIssue } from "./lib/skill-file";

/**
 * Writes one step output, or prints it when run outside GitHub Actions.
 *
 * @param key Output name.
 * @param value Single-line value.
 */
async function setOutput(key: string, value: string): Promise<void> {
  const line = `${key}=${value.replace(/\s+/g, " ")}\n`;
  if (process.env.GITHUB_OUTPUT) {
    await appendFile(process.env.GITHUB_OUTPUT, line);
  }
  process.stdout.write(line);
}

/** Runs the CLI workflow. */
async function main(): Promise<void> {
  let skill;
  try {
    skill = buildSkillFromIssue(process.env.ISSUE_BODY ?? "");
  } catch (err: unknown) {
    await setOutput("error", err instanceof Error ? err.message : String(err));
    return;
  }

  const folder = join("skills", skill.name);
  const file = join(folder, "SKILL.md");
  const exists = await stat(file).then(() => true, () => false);
  await mkdir(folder, { recursive: true });
  await writeFile(file, skill.content);
  await setOutput("name", skill.name);
  await setOutput("action", exists ? "Updated" : "Added");
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
