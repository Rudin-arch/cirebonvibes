import raw from "./site.json";
import type { Site } from "./site.schema";
export const site=raw as Site;
export const flags=site.features;
export const isDemo=site.identity.mode==="demo";
export const isReference=site.identity.mode==="reference";
export function themeStyles(theme:Site["theme"]) {
  return Object.fromEntries([
    ...["forest","sage","sand","ivory","ink","rust","line"].map(key=>[`--color-${key}`,theme[key as keyof typeof theme]]),
    ["--font-sans",`"${theme.font}", sans-serif`],["--font-display",`"${theme.headingFont}", sans-serif`],
    ["--radius-xl",`${theme.radius}px`],["--radius-2xl",`${theme.radius+4}px`],["--radius-3xl",`${theme.radius+12}px`],
  ]);
}
