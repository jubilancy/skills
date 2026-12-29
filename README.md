# eliana's skills

Skills for Claude, and the site that lists them: <https://notes.glosse.me/skills/>

## Add a skill

Open the [drop box](https://github.com/jubilancy/skills/upload/main/inbox), drag in any mix of these, and press **Commit changes**:

- a zip of one skill or many
- a standalone `SKILL.md`, or any other `.md` file
- a skill's folder

Each one is unpacked into `skills/` and is on the site a few minutes later. Anything that can't be read stays in [`inbox/`](inbox), and GitHub emails you the reason.

You can also ask Claude to add a skill, in a session that has this repository.

To change a skill, use **Edit** on its page, or upload it again with the same name. To remove one, delete its folder in `skills/`.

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

In **Settings > Pages**, set **Source** to **GitHub Actions**.

## Use the skills

In the Claude app, download a skill from the site and [upload the zip](https://support.claude.com/en/articles/12512180-use-skills-in-claude). In Claude Code:

```text
/plugin marketplace add jubilancy/skills
/plugin install eliana@jubilancy
```

## Credit

Built from [llm-skills](https://github.com/alisonaquinas/llm-skills) by Alison Aquinas, under the [MIT license](LICENSE.md). The five other bundles and the guides are Alison's.
