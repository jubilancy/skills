import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";
import catalog from "./catalog.json";

/** Site colors. Edit them in catalog.json, not here. */
const { accent, accentDark, background, backgroundDark } = catalog.theme;

/**
 * Blends two hex colors.
 *
 * @param from Starting color as #rrggbb.
 * @param to Ending color as #rrggbb.
 * @param amount How far to move toward the ending color, from 0 to 1.
 * @returns Blended color as #rrggbb.
 */
function mix(from: string, to: string, amount: number): string {
  const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const end = channels(to);
  return `#${channels(from)
    .map((value, i) => Math.round(value + (end[i]! - value) * amount).toString(16).padStart(2, "0"))
    .join("")}`;
}

/** Neutrals: light steps come from the light background, dark steps from the dark one. */
const neutral = {
  50: mix(background, "#000000", 0.03),
  100: mix(background, "#000000", 0.06),
  200: mix(background, "#000000", 0.13),
  300: mix(background, "#000000", 0.22),
  400: mix(background, "#000000", 0.36),
  500: mix(background, "#000000", 0.58),
  600: mix(background, "#000000", 0.68),
  700: mix(backgroundDark, "#ffffff", 0.24),
  800: mix(backgroundDark, "#ffffff", 0.14),
  900: mix(backgroundDark, "#ffffff", 0.05),
  950: backgroundDark,
};

const config: Config = {
  darkMode: "class",
  content: [
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    // Bundle badge colors are class names stored in the catalog.
    "./catalog.json",
  ],
  theme: {
    extend: {
      colors: {
        white: mix(background, "#ffffff", 0.55),
        gray: neutral,
        stone: neutral,
        // 50-200 tint light surfaces, 300-500 are dark-mode text, 600-950 light-mode text.
        brand: {
          50: mix(accent, background, 0.94),
          100: mix(accent, background, 0.86),
          200: mix(accentDark, "#ffffff", 0.45),
          300: mix(accentDark, "#ffffff", 0.2),
          400: accentDark,
          500: accentDark,
          600: accent,
          700: accent,
          800: mix(accent, "#000000", 0.25),
          900: mix(accent, backgroundDark, 0.5),
          950: mix(accent, backgroundDark, 0.75),
        },
      },
      fontFamily: {
        sans: ["var(--font-body)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
        mono: ["var(--font-body)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
        title: ["var(--font-title)", "Georgia", "serif"],
      },
    },
  },
  plugins: [
    require("@tailwindcss/typography"),
    plugin(({ addBase }) =>
      addBase({
        ":root": { "--background": background, "--foreground": neutral[900] },
        ".dark": { "--background": backgroundDark, "--foreground": mix(backgroundDark, "#ffffff", 0.8) },
      })
    ),
  ],
};

export default config;
