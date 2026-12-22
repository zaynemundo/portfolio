"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Reveal } from "@/app/components/Reveal";
import { artworkForPost } from "./insight-art";

export type PostSummary = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  dateFormatted: string;
  readTime: string;
  category: string;
  featured?: boolean;
};

interface Props {
  posts: PostSummary[];
  initialLimit?: number;
}

function ArrowIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M3.5 8h9M9 4.5L12.5 8 9 11.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function InsightsList({ posts, initialLimit = 6 }: Props) {
  const [visibleCount, setVisibleCount] = useState(initialLimit);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  /* Future category filtering architecture */
  const filteredPosts = useMemo(() => {
    if (!selectedCategory) return posts;
    return posts.filter(
      (p) => p.category.toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [posts, selectedCategory]);

  const visiblePosts = filteredPosts.slice(0, visibleCount);
  const leadPost = selectedCategory
    ? visiblePosts[0]
    : visiblePosts.find((post) => post.featured) ?? visiblePosts[0];
  const restPosts = visiblePosts.filter((post) => post !== leadPost);
  const featuredArtwork = leadPost ? artworkForPost(leadPost.slug) : null;
  const hasMore = visibleCount < filteredPosts.length;

  const categories = useMemo(() => {
    const seen = new Set<string>();
    return posts.reduce<string[]>((acc, p) => {
      if (p.category && !seen.has(p.category)) { seen.add(p.category); acc.push(p.category); }
      return acc;
    }, []);
  }, [posts]);

  return (
    <div>
      {/* Category filter pills */}
      {categories.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 mb-10" role="group" aria-label="Filter articles by topic">
          <button
            type="button"
            onClick={() => { setSelectedCategory(null); setVisibleCount(initialLimit); }}
            className={`site-mono rounded-full border px-4 py-2 text-[11px] uppercase tracking-[0.08em] transition-colors duration-150 cursor-pointer ${
              selectedCategory === null
                ? "bg-[#8B5CF6] border-[#8B5CF6] text-white"
                : "bg-white border-zinc-200 text-zinc-500 hover:border-[#8B5CF6] hover:text-[#8B5CF6]"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => { setSelectedCategory(cat); setVisibleCount(initialLimit); }}
              className={`site-mono rounded-full border px-4 py-2 text-[11px] uppercase tracking-[0.08em] transition-colors duration-150 cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#8B5CF6] border-[#8B5CF6] text-white"
                  : "bg-white border-zinc-200 text-zinc-500 hover:border-[#8B5CF6] hover:text-[#8B5CF6]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Featured essay */}
      {leadPost && (
        <Reveal>
          <article className="group relative overflow-hidden rounded-[28px] border border-zinc-200 bg-zinc-950 shadow-[0_30px_80px_-42px_rgba(47,16,96,0.65)]">
            <Link
              href={`/insights/${leadPost.slug}`}
              className="grid lg:grid-cols-[1.08fr_1fr]"
              aria-label={`Read "${leadPost.title}"`}
            >
              {featuredArtwork && (
                <div className="relative min-h-[260px] overflow-hidden bg-zinc-900 lg:min-h-[470px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={featuredArtwork.src}
                    srcSet={featuredArtwork.srcSet}
                    sizes="(min-width: 1024px) 55vw, 100vw"
                    alt={featuredArtwork.alt}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-zinc-950/55 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-zinc-950/35"
                    aria-hidden="true"
                  />
                </div>
              )}

              <div className={`flex flex-col justify-between p-7 md:p-10 lg:p-12 ${featuredArtwork ? "" : "lg:col-span-2"}`}>
                <div>
                  <div className="site-mono flex flex-wrap items-center gap-x-3 gap-y-2 text-[10px] uppercase tracking-[0.18em] text-[#c4b5fd]">
                    <span>{leadPost.featured ? "Featured essay" : "Latest essay"}</span>
                    <span aria-hidden="true" className="text-white/25">/</span>
                    <span>{leadPost.category}</span>
                  </div>
                  <h2 className="site-display mt-5 max-w-[14ch] text-white text-[clamp(2.35rem,4.3vw,3.65rem)] transition-colors duration-300 group-hover:text-[#e9d5ff]">
                    {leadPost.title}
                  </h2>
                  {leadPost.excerpt && (
                    <p className="mt-5 max-w-xl text-[15px] leading-[1.75] text-zinc-400">
                      {leadPost.excerpt}
                    </p>
                  )}
                </div>
                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                  <span className="site-mono text-[11px] text-zinc-500">
                    {[leadPost.dateFormatted, leadPost.readTime].filter(Boolean).join(" · ")}
                  </span>
                  <span className="inline-flex items-center gap-2.5 text-[13px] font-semibold text-white">
                    Read the essay
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors duration-200 group-hover:bg-[#8B5CF6]">
                      <ArrowIcon />
                    </span>
                  </span>
                </div>
              </div>
            </Link>
          </article>
        </Reveal>
      )}

      {/* Editorial rows for any other essays */}
      {restPosts.length > 0 && (
        <div className="mt-14">
          <div className="mb-1 flex items-center justify-between border-b border-zinc-200 pb-4">
            <h2 className="site-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">More writing</h2>
            <span className="site-mono text-[11px] text-zinc-400">
              {filteredPosts.length} {filteredPosts.length === 1 ? "essay" : "essays"}
            </span>
          </div>
          <div className="divide-y divide-zinc-200/80">
            {restPosts.map((post, i) => (
              <Reveal key={post.slug} delay={(i % initialLimit) * 50}>
                <Link
                  href={`/insights/${post.slug}`}
                  className="group block py-7 md:py-9 transition-colors duration-200"
                  aria-label={`Read "${post.title}"`}
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-8">
                    <div className="min-w-0 flex-1 pr-4">
                      <div className="text-[11px] font-mono font-medium text-[#7c3aed] uppercase tracking-wider mb-2">
                        <span>{post.category}</span>
                        {post.readTime && (
                          <>
                            <span aria-hidden="true" className="mx-2 text-zinc-300">·</span>
                            <span>{post.readTime}</span>
                          </>
                        )}
                        {post.dateFormatted && (
                          <>
                            <span aria-hidden="true" className="mx-2 text-zinc-300">·</span>
                            <span>{post.dateFormatted}</span>
                          </>
                        )}
                      </div>
                      <h3 className="site-display text-[clamp(1.6rem,2.4vw,2.05rem)] text-zinc-900 transition-colors duration-200 group-hover:text-[#7c3aed] mb-2">
                        {post.title}
                      </h3>
                      {post.excerpt && (
                        <p className="text-[14.5px] text-zinc-600 leading-[1.65] line-clamp-2 max-w-3xl">
                          {post.excerpt}
                        </p>
                      )}
                    </div>
                    <div className="shrink-0 flex items-center justify-end pt-2 md:pt-0">
                      <span className="w-10 h-10 rounded-full border border-zinc-200/80 bg-zinc-50 group-hover:bg-[#8B5CF6] group-hover:border-[#8B5CF6] group-hover:text-white text-zinc-500 flex items-center justify-center transition-all duration-300 shadow-2xs">
                        <ArrowIcon className="transform group-hover:translate-x-0.5 transition-transform duration-200" />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      )}

      {/* Progressive Load More Action */}
      {hasMore && (
        <div className="pt-12 flex justify-center">
          <Reveal>
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 6)}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-zinc-200 bg-white text-zinc-700 text-[14px] font-semibold hover:border-[#8B5CF6] hover:text-[#8B5CF6] hover:bg-[#f5f3ff] transition-all duration-200 shadow-xs cursor-pointer"
            >
              <span>Load more essays</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M7 3v8M3.5 7.5L7 11l3.5-3.5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </Reveal>
        </div>
      )}
    </div>
  );
}
