import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPublishedPosts } from "@/app/lib/posts-db";
import { getSiteSettings } from "@/app/lib/settings-db";
import { Reveal } from "@/app/components/Reveal";
import { InsightsList } from "@/app/components/insights/InsightsList";

export const metadata: Metadata = {
  title: "Insights",
  // The same page also answers at /insights — this is the address search engines should keep.
  alternates: { canonical: "/insights" },
  description:
    "Notes on design, creative strategy, and building for the web — from Zayne Mundo's studio.",
};

export default async function WritingPage() {
  const allPosts = await getPublishedPosts();
  // No articles yet: keep the public Insights address out of the way.
  if (allPosts.length === 0) redirect("/");
  const { blogPageHeading, blogPageIntro } = await getSiteSettings();

  return (
    <div className="min-h-screen bg-white">

      {/* Page header */}
      <div className="relative overflow-hidden bg-zinc-950">
        <div
          className="pointer-events-none absolute -right-24 -top-40 h-[520px] w-[520px] rounded-full bg-[#8B5CF6]/20 blur-[120px]"
          aria-hidden="true"
        />
        <div className="relative max-w-(--site-max) mx-auto px-6 md:px-10 pt-36 md:pt-40 pb-14 md:pb-20">
          <Reveal>
            <p className="site-mono mb-5 text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              Writing
            </p>
            <h1 className="site-display text-white text-[clamp(3rem,6.5vw,5.25rem)]">
              {blogPageHeading}
            </h1>
            <p className="mt-5 text-[15.5px] text-zinc-400 max-w-xl leading-relaxed">
              {blogPageIntro}
            </p>
          </Reveal>
        </div>
      </div>

      {/* Editorial List — Scalable with Progressive Load More */}
      <div className="max-w-(--site-max) mx-auto px-6 md:px-10 pt-12 md:pt-16 pb-20 md:pb-28">
        <InsightsList posts={allPosts} initialLimit={6} />
      </div>
    </div>
  );
}
