import { hookEssay } from "../../app/lib/hook-essay";
import { formatPostDate, readTimeFor } from "../../app/lib/post-meta";
import { prisma } from "./seed-client";

const post = {
  ...hookEssay,
  title: "The Best Hook Depends on What the Buyer Already Knows",
  category: "Creative Strategy",
  featured: true,
  published: true,
  date: new Date("2026-12-22T00:00:00.000Z"),
  dateFormatted: formatPostDate("2026-12-22"),
};

async function main() {
  const row = await prisma.blogPost.upsert({
    where: { slug: post.slug },
    update: {
      title: post.title,
      excerpt: post.excerpt,
      contentHtml: post.contentHtml,
      category: post.category,
      readTime: readTimeFor(post.contentHtml),
      featured: post.featured,
      published: post.published,
      date: post.date,
      dateFormatted: post.dateFormatted,
    },
    create: { ...post, readTime: readTimeFor(post.contentHtml) },
  });
  console.log(`Seeded: ${row.slug}`);
  await prisma.$disconnect();
}

main();
