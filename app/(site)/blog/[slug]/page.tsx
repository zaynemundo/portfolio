import { notFound, permanentRedirect } from "next/navigation";
import { getPublishedPost } from "@/app/lib/posts-db";

interface Props {
  params: Promise<{ slug: string }>;
}

/** Old article URLs take a permanent hop to the folio article. */
export default async function ArticleRedirect({ params }: Props) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) notFound();
  permanentRedirect(`/insights/${post.slug}`);
}
