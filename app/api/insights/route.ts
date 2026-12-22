import { getPublishedPosts } from "@/app/lib/posts-db";
import { getSiteSettings } from "@/app/lib/settings-db";

export const dynamic = "force-dynamic";

/** Public JSON for the folio Insights index. Published posts only. */
export async function GET() {
  const [posts, settings] = await Promise.all([
    getPublishedPosts(),
    getSiteSettings(),
  ]);

  return Response.json(
    {
      posts,
      heading: settings.blogPageHeading,
      intro: settings.blogPageIntro,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
