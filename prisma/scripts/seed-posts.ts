import { formatPostDate, readTimeFor } from "../../app/lib/post-meta";
import { prisma } from "./seed-client";

const post = {
  slug: "the-best-hook-depends-on-what-the-buyer-already-knows",
  title: "The Best Hook Depends on What the Buyer Already Knows",
  excerpt:
    "Same chair. Same offer. Five very different openings — and a practical way to test which one earns attention.",
  category: "Creative Strategy",
  featured: true,
  published: true,
  date: new Date("2026-12-22T00:00:00.000Z"),
  dateFormatted: formatPostDate("2026-12-22"),
  contentHtml: `<p>Picture the same office chair in three ads.</p>
<p>The first opens with a price. The second opens on a close-up of the seat sliding forward. The third opens on someone shifting in their chair at 3 p.m., trying to get comfortable.</p>
<p>None of those openings is automatically the best hook. Each assumes the viewer is already wondering about something different — and that assumption matters more than how clever the first line is.</p>
<p>A <a href="https://www.instagram.com/reel/DhPXCcthk3t/" target="_blank" rel="noopener noreferrer">short animation by Hugo Fetiza</a> made this easy to see. It starts with a scale that a discount can tip. The audience then expands, and the same incentive stops doing the job in the animation. What stayed with me was the way the visual changed as the viewer’s question changed. In design and marketing, that is now how I brief creative: find the question the buyer brings, then decide what belongs in the first frame.</p>
<h2>Awareness and sophistication are different decisions</h2>
<p>In <a href="https://breakthroughadvertisingbook.com/ba-plus/" target="_blank" rel="noopener noreferrer">Breakthrough Advertising</a>, Eugene Schwartz separates <strong>what the prospect already knows</strong> from <strong>what the market has already heard</strong>. Awareness is about the person: do they notice a problem, know solutions exist, know the product, or already want it? Sophistication is about the category: how many competing promises have they seen, and what still feels credible?</p>
<p>Two viewers can both know they need an office chair. One has never compared adjustable seats; the other has seen ten listings promising “all-day comfort.” A useful opening for the first might explain seat depth. For the second, I would show the seat moving against a fixed reference so the viewer can see exactly what changes. The feature is the same. The amount of proof is different.</p>
<p>I treat the five awareness stages as planning prompts, not a literal funnel. A returning visitor is not necessarily ready to buy, and a first-time visitor might arrive after weeks of research elsewhere. Search terms, product-page visits and questions from buyers are clues, not diagnoses.</p>
<h2>Five openings for the same chair</h2>
<ol>
<li><strong>Unaware: start with a scene.</strong> Someone keeps sliding forward during a long desk session. Show the moment before introducing the chair. The purpose of the opening is recognition, not a sale.</li>
<li><strong>Problem aware: name the friction.</strong> “Does the seat edge feel too close to the back of your knees?” Then show that seat depth can be adjusted. Use the question as a fit cue, not a medical claim.</li>
<li><strong>Solution aware: make the mechanism visible.</strong> Start with a side-on close-up. Show the seat moving forwards and backwards while the base stays still. On-screen text distinguishes seat depth from seat height.</li>
<li><strong>Product aware: remove uncertainty.</strong> Show the real Aster model and its adjustment lever. Let a viewer see the control being used and where to find the product details. A configuration they can recognize is more useful than another adjective.</li>
<li><strong>Most aware: make the next step clear.</strong> If someone is already choosing Aster, send them to the correct product page or invite them to try it in the showroom. If there is a real offer, state it accurately. Do not manufacture urgency to give the ad an ending.</li>
</ol>
<h2>Why I would test it, not take it as a rule</h2>
<p>The reel uses discounts to show how an offer can have different effects for different buyers. That is a useful metaphor, not a law about warm and cold audiences. In <a href="https://www.kellogg.northwestern.edu/academics-research/research/detail/2004/long-run-effects-of-promotion-depth-on-new-versus/" target="_blank" rel="noopener noreferrer">three field experiments on promotions</a>, Eric Anderson and Duncan Simester found that deeper promotions raised later purchases among first-time customers in their setting but reduced them among established customers. That complicates the idea that offers only work for people who already know you. I would measure what a promotion actually changes, including its effect on margin, instead of assuming who needs one.</p>
<h2>What I would test first</h2>
<p>Story deserves a precise claim. <a href="https://pubmed.ncbi.nlm.nih.gov/11079236/" target="_blank" rel="noopener noreferrer">Melanie Green and Timothy Brock</a> studied how becoming absorbed in a narrative can affect story-consistent beliefs. They were not testing chair reels. For this brief, I would still use a familiar situation: it gives a viewer a reason to keep watching before the product appears. Whether it earns better attention or better enquiries is the thing to test.</p>
<p>Here is the test I would run first:</p>
<ol>
<li><strong>Make two cuts.</strong> Two 15–20 second edits from the same shoot. Only the opening changes.</li>
<li><strong>Hold everything else steady.</strong> After the hook, keep the demonstration, offer, duration, landing page, placement and audience comparable. Randomize the creative split if the ad platform supports it.</li>
<li><strong>Write down what counts before launch.</strong> A qualified enquiry is a concrete question about the chair, a showroom booking request, or an enquiry tied to a workspace project. Use cost per qualified enquiry as the main outcome for an enquiry campaign.</li>
<li><strong>Let early signals explain, not decide.</strong> View retention and landing-page engagement tell you where a cut gained or lost people. They do not declare a sales winner.</li>
<li><strong>Follow the lead to the end.</strong> Log the creative version through a campaign tag and check the lead destination. If there are too few qualified enquiries to distinguish the cuts, call the test inconclusive rather than choosing the higher-view ad.</li>
</ol>
<p>For an ecommerce objective, choose purchase and margin metrics instead of mixing the two objectives.</p>
<p>In <a href="https://www.kellogg.northwestern.edu/academics-research/research/detail/2019/a-comparison-of-approaches-to-advertising-measurement-evidence-from/" target="_blank" rel="noopener noreferrer">a comparison of 15 randomized Facebook advertising experiments</a>, Brett Gordon and colleagues found that observational approaches often did not recover the experimental results. I would use an ad dashboard to see what happened after a click, but not to infer what would have happened without the ad. A creative split tests the two openings against one another; proving the campaign drove incremental demand is a separate test.</p>
<h2>One principle I would keep</h2>
<p>Before I write a hook, I would finish this sentence:</p>
<blockquote><p><strong>This viewer already knows ___, but still needs to see ___.</strong></p></blockquote>
<p>That answer tells me whether the first frame should be a recognizable situation, a visible product adjustment, proof, or an offer. Then I make one thing easy to see — and give the viewer one next step.</p>`,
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
