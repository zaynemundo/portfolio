export interface InsightArtwork {
  src: string;
  srcSet?: string;
  alt: string;
}

/** Optional cover art for an article. Posts without an entry fall back to a typographic card. */
const ARTWORK_BY_SLUG: Record<string, InsightArtwork> = {
  "the-best-hook-depends-on-what-the-buyer-already-knows": {
    src: "/assets/media/hero-office.webp",
    srcSet: "/assets/media/hero-office-sm.webp 640w, /assets/media/hero-office.webp 1200w",
    alt: "A mustard-yellow Noodle lounge chair in a shaft of sunlight against terracotta",
  },
};

export function artworkForPost(slug?: string): InsightArtwork | null {
  return slug ? ARTWORK_BY_SLUG[slug] ?? null : null;
}
