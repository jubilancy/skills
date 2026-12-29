#!/usr/bin/env node

/**
 * CLI entrypoint that moves uploads from inbox/ into skills/.
 *
 * Responsibilities:
 * - run the inbox and print what happened
 * - hand the commit message and any problems to GitHub Actions as step outputs
 *
 * Problems don't fail this step, so the skills that worked still go live. The
 * deploy workflow reports them at the end.
 */
import { appendFileSync } from "node:fs";
import { unpackInbox } from "./lib/inbox";

const { added, updated, notes, problems } = unpackInbox("inbox", "skills");
const message = [
  added.length > 0 ? `Add ${added.join(", ")}` : "",
  updated.length > 0 ? `Update ${updated.join(", ")}` : "",
]
  .filter(Boolean)
  .join("; ");

console.log(message || "Nothing to add.");
notes.forEach((note) => console.log(`::warning::${note}`));
problems.forEach((problem) => console.log(`Left in inbox: ${problem}`));

if (process.env.GITHUB_OUTPUT) {
  // JSON keeps every value on one line, whatever the uploaded file names contain.
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    `message=${message}\nproblems=${problems.length > 0 ? JSON.stringify(problems) : ""}\n`
  );
}
