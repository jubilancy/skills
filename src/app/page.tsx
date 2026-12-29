/**
 * Home page: the owner's own skills first, then how to use them, then other bundles.
 *
 * Dependency rules:
 * - delegates aggregation logic to src/lib/marketplace
 * - keeps JSX composition local and avoids inline business transformations
 */
import type { Metadata } from "next";
import Link from "next/link";
import CopyButton from "@/components/CopyButton";
import StructuredData from "@/components/StructuredData";
import { ADD_SKILL_URL, MARKETPLACE } from "@/lib/catalog";
import { getMarketplaceAddCommand } from "@/lib/commands";
import { getMarketplacePageData } from "@/lib/marketplace";
import {
  buildCollectionPageStructuredData,
  buildPluginItemListStructuredData,
  getHomeDescription,
  getHomeUrl,
  getSocialPreviewImageUrl,
} from "@/lib/seo";
import { firstSentence } from "@/lib/skills";

/** Route metadata for the home page. */
export const metadata: Metadata = {
  title: { absolute: MARKETPLACE.title },
  description: getHomeDescription(),
  alternates: { canonical: getHomeUrl() },
  openGraph: {
    type: "website",
    url: getHomeUrl(),
    title: MARKETPLACE.title,
    description: getHomeDescription(),
    images: [getSocialPreviewImageUrl()],
  },
};

/** Shared inline link styling. */
const LINK = "text-brand-700 underline decoration-brand-700/30 underline-offset-4 hover:decoration-brand-700 dark:text-brand-300 dark:decoration-brand-300/30 dark:hover:decoration-brand-300";

/**
 * Renders the statically generated home page.
 *
 * @returns The owner's skills, usage instructions and links to other bundles.
 */
export default async function HomePage() {
  const { allSkills, pluginSummaries } = await getMarketplacePageData();
  const ownSkills = allSkills.filter((skill) => skill.repo.local);
  const own = pluginSummaries.find(({ plugin }) => plugin.local);
  const others = pluginSummaries.filter(({ plugin }) => !plugin.local);

  return (
    <div className="mx-auto max-w-3xl">
      <StructuredData
        data={[
          buildCollectionPageStructuredData(),
          buildPluginItemListStructuredData(
            pluginSummaries.map(({ plugin, skillCount }) => ({ plugin, skillCount })),
          ),
        ]}
      />

      <h1 className="mb-4 mt-4 text-4xl text-gray-900 dark:text-white sm:mt-8 sm:text-5xl">
        {MARKETPLACE.title}
      </h1>
      <p className="max-w-[60ch] leading-7 text-gray-600 dark:text-gray-300">{MARKETPLACE.description}</p>

      <section className="mt-10">
        <div className="flex items-center justify-between gap-4 border-b border-stone-300 pb-3 dark:border-stone-700">
          <h2 className="text-2xl text-gray-900 dark:text-white">The skills</h2>
          <a
            href={ADD_SKILL_URL}
            className="inline-flex min-h-11 items-center rounded-md bg-brand-700 px-4 text-sm font-bold text-white hover:bg-brand-800 dark:bg-brand-400 dark:text-stone-950 dark:hover:bg-brand-300"
          >
            Add a skill
          </a>
        </div>
        {ownSkills.length === 0 ? (
          <p className="py-6 text-gray-600 dark:text-gray-300">
            Nothing here yet. Drop in a zip, a folder or a SKILL.md and it shows up in a few minutes.
          </p>
        ) : (
          <ul>
            {ownSkills.map((skill) => (
              <li
                key={skill.name}
                className="grid grid-cols-[1fr_auto] items-start gap-x-4 border-b border-stone-200 py-4 dark:border-stone-800"
              >
                <div>
                  <h3 className="font-bold">
                    <Link
                      href={`/skill/${skill.repo.owner}/${skill.repo.repo}/${skill.name}`}
                      className="text-gray-900 hover:text-brand-700 dark:text-white dark:hover:text-brand-300"
                    >
                      {skill.name}
                    </Link>
                  </h3>
                  {skill.description ? (
                    <p className="mt-1 max-w-[60ch] text-sm leading-6 text-gray-600 dark:text-gray-300">
                      {firstSentence(skill.description)}
                    </p>
                  ) : null}
                </div>
                {skill.downloadUrl ? (
                  <a
                    href={skill.downloadUrl}
                    download
                    aria-label={`Download ${skill.name}`}
                    className={`-my-2.5 inline-flex min-h-11 items-center text-sm ${LINK}`}
                  >
                    Download
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-12">
        <h2 className="mb-4 text-2xl text-gray-900 dark:text-white">Use them</h2>
        <div className="space-y-6 text-sm leading-7 text-gray-600 dark:text-gray-300">
          <p className="max-w-[65ch]">
            <strong className="text-gray-900 dark:text-white">In the Claude app:</strong> download a skill, then{" "}
            <a href="https://support.claude.com/en/articles/12512180-use-skills-in-claude" className={LINK}>
              upload the zip to Claude
            </a>
            .
          </p>
          {own ? (
            <div>
              <p className="mb-2">
                <strong className="text-gray-900 dark:text-white">In Claude Code:</strong> run these two commands to get all of them.
              </p>
              {[getMarketplaceAddCommand(), own.installCommand].map((command) => (
                <div
                  key={command}
                  className="mb-2 flex items-center gap-3 rounded-md border border-stone-200 bg-white py-1.5 pl-4 pr-1.5 dark:border-stone-800 dark:bg-stone-900"
                >
                  <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-gray-900 dark:text-white">
                    {command}
                  </code>
                  <CopyButton text={command} label="Copy command" variant="icon" />
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {others.length > 0 ? (
        <section className="mt-12">
          <h2 className="mb-1 text-2xl text-gray-900 dark:text-white">Also from Alison Aquinas</h2>
          <p className="border-b border-stone-300 pb-3 text-sm leading-7 text-gray-600 dark:border-stone-700 dark:text-gray-300">
            Bundles for coding work.{" "}
            <Link href="/skills" className={LINK}>
              Search every skill
            </Link>
          </p>
          <ul>
            {others.map(({ plugin, skillCount }) => (
              <li key={plugin.pluginName} className="border-b border-stone-200 dark:border-stone-800">
                <Link
                  href={`/bundles/${plugin.pluginName}`}
                  className="flex min-h-11 items-center justify-between gap-4 text-sm text-gray-900 hover:text-brand-700 dark:text-white dark:hover:text-brand-300"
                >
                  {plugin.label}
                  {skillCount > 0 ? (
                    <span className="text-gray-600 dark:text-gray-300">{skillCount} skills</span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
