import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // inlineCss was tried (2026-10-15) and measured 1–2 points slower: the one
  // stylesheet covers the whole app, admin included, so inlining it made every
  // page much heavier than the stylesheet request it saved.
  images: {
    // 60 for pictures under a dark overlay or behind a video; 75 everywhere else.
    qualities: [60, 75],
    // Keep optimized copies for a month (default 4 hours), so visitors rarely
    // wait for an image to be resized on the spot.
    minimumCacheTTL: 2678400,
    remotePatterns: [
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
  },
  async rewrites() {
    return {
      // The folio is a standalone static document served from public/. These
      // rewrites run before Next's routes so they take over the public home,
      // About, Playground, case-study and Insights URLs without touching the admin app.
      beforeFiles: [
        { source: "/", destination: "/folio.html" },
        { source: "/about", destination: "/folio.html" },
        { source: "/playground", destination: "/folio.html" },
        { source: "/work", destination: "/folio.html" },
        { source: "/work/:slug*", destination: "/folio.html" },
        { source: "/insights", destination: "/folio.html" },
        { source: "/insights/:slug*", destination: "/folio.html" },
      ],
    };
  },
};

export default nextConfig;
