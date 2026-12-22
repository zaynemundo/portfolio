import { getPublishedPost, getPublishedPosts } from "@/app/lib/posts-db";

export const dynamic = "force-dynamic";

/** Public JSON for one published article, plus summaries for prev/next. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);

  if (!post) {
    return Response.json(
      { error: "Not found" },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  const posts = await getPublishedPosts();

  return Response.json(
    { post, posts },
    { headers: { "Cache-Control": "no-store" } }
  );
}
