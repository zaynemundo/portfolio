export interface InsightArtwork {
  src: string;
  srcSet?: string;
  alt: string;
}

/** Optional cover art for the admin article preview. */
const ARTWORK_BY_SLUG: Record<string, InsightArtwork> = {
  "the-best-hook-depends-on-what-the-buyer-already-knows": {
    src: "/assets/media/hero-hooks.webp",
    srcSet: "/assets/media/hero-hooks-sm.webp 640w, /assets/media/hero-hooks.webp 1440w",
    alt: "A ribbed orange question mark with a polished chrome sphere for its dot",
  },
};

export function artworkForPost(slug?: string): InsightArtwork | null {
  return slug ? ARTWORK_BY_SLUG[slug] ?? null : null;
}
