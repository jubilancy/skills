# eliana's skills

Skills for Claude, and the site that lists them: <https://notes.glosse.me/skills/>

## Add a skill

**With the form.** Open [Add a skill](https://github.com/jubilancy/skills/issues/new?template=add-skill.yml), paste a `SKILL.md` or just the instructions, and submit. The skill is saved to `skills/`, the site rebuilds, and the issue closes itself. If something is missing, a comment says what to fix.

**With a folder.** For a skill that has scripts or other files, open [`skills/`](https://github.com/jubilancy/skills/tree/main/skills), choose **Add file > Upload files**, drag the folder in, and commit. The folder needs a file named exactly `SKILL.md`:

```markdown
---
name: my-skill
description: What it does. Use when I ask for it.
---

The instructions.
```

**With Claude.** In a session that has this repository, ask Claude to add the skill.

To change a skill, use **Edit** on its page, or submit the form again with the same name. To remove one, delete its folder in `skills/`.

## Change the site

Everything is in [`catalog.json`](catalog.json), which can be edited on GitHub:

| What | Where |
|---|---|
| Site name and the line under it | `marketplace.title`, `marketplace.description` |
| Colors | `theme` |
| Address | `marketplace.siteUrl` and `marketplace.marketplaceJsonUrl` |
| Other people's bundles | `plugins`. Delete a block to remove a bundle, and its entry in `feedSources`. |

Fonts are set in [`src/app/layout.tsx`](src/app/layout.tsx).

## Turn it on (once)

1. **Actions** tab: enable workflows. GitHub turns them off on new forks.
2. **Settings > Pages**: set **Source** to **GitHub Actions**.
3. **Settings > General > Features**: tick **Issues**, which the form needs.

## Use the skills

In the Claude app, download a skill from the site and [upload the zip](https://support.claude.com/en/articles/12512180-use-skills-in-claude). In Claude Code:

```text
/plugin marketplace add jubilancy/skills
/plugin install eliana@jubilancy
```

## Credit

Built from [llm-skills](https://github.com/alisonaquinas/llm-skills) by Alison Aquinas, under the [MIT license](LICENSE.md). The five other bundles and the guides are Alison's.
