/**
 * What a venue's file says about its home page (K-68, content/mekanlar/{ad}/ana-sayfa.ts): the
 * page's name and description for search and sharing, and its photos with their source records.
 * The page itself is the theme's (src/themes/{tema}/home.tsx).
 */
type HomeText = { tr: string; en: string; ar?: string };
/** `foto()` types every language but Turkish as optional. */
type PhotoAlt = { tr: string; en?: string | undefined; ar?: string | undefined };

/** `foto()` fills this; the photographer and page stay for docs/gorsel-kaynaklari.md. */
export type HomePhoto = {
  url: string;
  width: number;
  height: number;
  alt: PhotoAlt;
  focal?: [number, number] | undefined;
};

export type HomeContent<Key extends string> = {
  title: HomeText;
  description: HomeText;
  photos: Record<Key, HomePhoto>;
};

export function defineHome<Key extends string>(home: HomeContent<Key>): HomeContent<Key> {
  return home;
}

export function homeMetadata(
  home: HomeContent<string>,
  locale: string,
): { title: string; description: string } {
  const pick = (text: HomeText) =>
    locale === "tr" ? text.tr : locale === "ar" ? (text.ar ?? text.en) : text.en;
  return { title: pick(home.title), description: pick(home.description) };
}
