/**
 * Shared footer rendered on every page.
 *
 * Responsibilities:
 * - link back to the owner's other sites and to the source
 * - credit the project this site was built from
 */
import { MARKETPLACE } from "@/lib/catalog";

/** Shared link styling. */
const LINK = "underline decoration-stone-300 underline-offset-4 hover:text-brand-700 dark:decoration-stone-700 dark:hover:text-brand-300";

/**
 * Renders the shared footer.
 *
 * @returns Footer with owner links and the upstream credit.
 */
export default function Footer() {
  return (
    <footer className="mx-auto mt-10 max-w-6xl px-4 pb-10 text-sm leading-7 text-gray-600 dark:text-gray-300 sm:px-6">
      <div className="mx-auto flex max-w-3xl flex-col gap-x-8 border-t border-stone-200 pt-5 dark:border-stone-800 sm:flex-row sm:justify-between">
        <p>
          <a href="https://glosse.me/" className={LINK}>glosse.me</a>,{" "}
          <a href="https://notes.glosse.me/" className={LINK}>notes</a>,{" "}
          <a href={MARKETPLACE.githubUrl} className={LINK}>source</a>
        </p>
        <p>
          Built from <a href="https://github.com/alisonaquinas/llm-skills" className={LINK}>llm-skills</a> by Alison
          Aquinas
        </p>
      </div>
    </footer>
  );
}
