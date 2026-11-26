/**
 * Maps the hair shade names stored on product variants to viewable swatches.
 * Names are matched accent- and case-insensitively, so "Châtain Foncé" and
 * "chatain fonce" resolve to the same swatch.
 */

export type ColorSwatch = {
  /** CSS `background` value: a solid colour or a gradient for two-tone shades */
  background: string;
  /** true when the swatch is light enough to draw dark marks on top of it */
  isLight: boolean;
};

const EXACT: Record<string, ColorSwatch> = {
  "noir naturel": { background: "#17120f", isLight: false },
  "noir / chatain": {
    background: "linear-gradient(135deg, #17120f 0 48%, #5b3a27 52% 100%)",
    isLight: false,
  },
  "chatain fonce": { background: "#3f2a1e", isLight: false },
  "chatain moyen": { background: "#6b4730", isLight: false },
  "chatain / blond caramel": {
    background: "linear-gradient(135deg, #5b3a27 0 48%, #b98a52 52% 100%)",
    isLight: false,
  },
  "blond dore": { background: "#c9a15c", isLight: true },
  "blond naturel": { background: "#c8a97b", isLight: true },
  caramel: { background: "#a9713f", isLight: false },
  cuivre: { background: "#a9502c", isLight: false },
  bordeaux: { background: "#6e2231", isLight: false },
};

/** Keyword fallbacks, tried in order, for shades added later in the admin. */
const FALLBACKS: Array<{ test: RegExp; swatch: ColorSwatch }> = [
  { test: /platine|blanc/, swatch: { background: "#e8dcc0", isLight: true } },
  { test: /bordeaux|rouge/, swatch: { background: "#6e2231", isLight: false } },
  { test: /cuivre|auburn|roux/, swatch: { background: "#a9502c", isLight: false } },
  { test: /caramel|miel/, swatch: { background: "#a9713f", isLight: false } },
  { test: /dore/, swatch: { background: "#c9a15c", isLight: true } },
  { test: /blond/, swatch: { background: "#c8a97b", isLight: true } },
  { test: /chatain/, swatch: { background: "#6b4730", isLight: false } },
  { test: /brun|marron/, swatch: { background: "#4b2e20", isLight: false } },
  { test: /noir/, swatch: { background: "#17120f", isLight: false } },
  { test: /gris|argent/, swatch: { background: "#9a9a97", isLight: true } },
];

function normalize(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s*\/\s*/g, " / ")
    .replace(/\s+/g, " ")
    .trim();
}

export function getColorSwatch(color: string | null | undefined): ColorSwatch {
  if (!color) return { background: "#e8d5c0", isLight: true };

  const key = normalize(color);
  const exact = EXACT[key];
  if (exact) return exact;

  for (const fallback of FALLBACKS) {
    if (fallback.test.test(key)) return fallback.swatch;
  }

  return { background: "#e8d5c0", isLight: true };
}
