import { prisma } from "./seed-client";

async function main() {
  // No articles are seeded. Insights stays empty until a real post is written.
  const count = await prisma.blogPost.count();
  console.log(`No posts seeded. BlogPost has ${count} existing row(s).`);
  await prisma.$disconnect();
}

main();
