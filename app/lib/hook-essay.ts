import { readTimeFor } from "./post-meta";

// The public reader and the seed share this revision while the first edition
// is still stored in D1. The editor remains the source for subsequent changes.
export const hookEssay = {
  slug: "the-best-hook-depends-on-what-the-buyer-already-knows",
  excerpt:
    "What does your audience still need to see? Five ways to open an ad, from a familiar moment to a direct invitation.",
  contentHtml: `<p>“Book a call” is a pretty good opening if the last thing someone asked was “When can we talk?”</p>
<p>Now imagine saying it to someone who’s just seen your work for the first time. They might still be trying to figure out what you do.</p>
<p>That gap is where I start when I’m working on a hook. Before I write a line or pick a shot, I try to finish one sentence.</p>
<blockquote><p><strong>They already know ___. What they still need to see is ___.</strong></p></blockquote>
<h2>Five ways to open an ad</h2>
<p>Here’s how I’d use that sentence across five briefs. Each starts with a different thought the buyer might have.</p>
<ol>
<li><strong>“That looks like my day.”</strong> For a file-sharing app, I’d open on a designer flipping between three attachments named <em>final</em>, <em>final_v2</em> and <em>final_FOR_REAL</em>. Hold for a beat as the client asks, “Which one should I print?” Someone who hasn’t gone looking for a new tool can still recognise the scene.</li>
<li><strong>“Why does this keep happening?”</strong> For a meal delivery service, I’d show a fridge full of groceries at 8 p.m. The line I’d put over it is “You bought the ingredients. You ran out of time.” Now the service has a specific problem to solve.</li>
<li><strong>“How would that work?”</strong> For a booking tool, I’d show two calendars side by side. A client picks 10 a.m. on the left. The slot disappears on the right. In one tap, you’ve seen how the tool prevents a double booking.</li>
<li><strong>“Can I trust this one?”</strong> For a travel bag, I’d start at the airport. Show the packed bag going into the airline’s sizing frame in one uncut shot. Include the airline, dimensions and fare class so buyers can check the claim against their own ticket.</li>
<li><strong>“Where do I sign up?”</strong> For a pottery studio with people waiting for the next class, I’d lead with the date, the price and a link to reserve a wheel. Save the studio tour for someone who’s still deciding whether to come.</li>
</ol>
<h2>How I choose the first frame</h2>
<p>In <a href="https://breakthroughadvertisingbook.com/ba-plus/" target="_blank" rel="noopener noreferrer">Breakthrough Advertising</a>, Eugene Schwartz separates two questions I find useful. <strong>Awareness</strong> asks how much the buyer already knows. <strong>Sophistication</strong> asks how many versions of the same promise the market has heard.</p>
<p>That second question changes what I shoot. If every booking app says “save time”, one real appointment disappearing from the calendar gives people something they can judge for themselves.</p>
<p>I’d look through recent enquiries, search terms and comments before choosing an opening. “Do you offer weekend classes?” and “What happens in a beginner class?” could come from two people seeing the same studio for the first time. They need different answers.</p>
<h2>What would change my mind?</h2>
<p>A good story can hold attention. <a href="https://pubmed.ncbi.nlm.nih.gov/11079236/" target="_blank" rel="noopener noreferrer">Melanie Green and Timothy Brock</a> found that getting absorbed in a narrative can shape beliefs about it. Whether that story gets someone to book a class is a separate question.</p>
<p>The same caution applies to offers. In <a href="https://www.kellogg.northwestern.edu/academics-research/research/detail/2004/long-run-effects-of-promotion-depth-on-new-versus/" target="_blank" rel="noopener noreferrer">three field experiments on promotions</a>, Eric Anderson and Duncan Simester found that deeper discounts increased later purchases among first-time customers and reduced them among established customers in that setting. I’d want to know what happened after the sale, too.</p>
<h2>One test I’d run</h2>
<p>Take the pottery class. I’d cut two versions of the same short film.</p>
<ol>
<li><strong>Open on a moment.</strong> A first-timer takes their hands off the clay. The bowl holds its shape.</li>
<li><strong>Open on the invitation.</strong> Show the next beginner session, the fee and how to reserve a spot.</li>
</ol>
<p>After those first few seconds I’d use the same footage, offer and booking page. I’d split the audience at random where possible and track the cost per paid booking for each version. A drop in watch time can tell me where to look in the edit. If bookings are too few to call it, I’d leave the result open.</p>
<p>There’s a limit to what that comparison can tell me. In <a href="https://www.kellogg.northwestern.edu/academics-research/research/detail/2019/a-comparison-of-approaches-to-advertising-measurement-evidence-from/" target="_blank" rel="noopener noreferrer">15 randomised Facebook advertising experiments</a>, Brett Gordon and colleagues found that observational estimates often missed the experimental result. Comparing two openings can help me choose an edit. To find out how many people would have booked anyway, I’d need a group that never saw the ad.</p>
<p>The question I’d take back to the edit is simple. <strong>What could I show in the first three seconds that would answer the buyer’s next question?</strong></p>`,
};

// The existing database predates this revision. Give the reader, editor and
// preview the same copy until it is saved. Keep summary queries body-free.
const originalExcerpt = "Same chair. Same offer. Five very different openings — and a practical way to test which one earns attention.";
const revision = { excerpt: hookEssay.excerpt, readTime: readTimeFor(hookEssay.contentHtml) };

export function withHookRevision<T extends { slug: string; excerpt: string; contentHtml?: string }>(row: T): T {
  if (row.slug !== hookEssay.slug || row.excerpt !== originalExcerpt) return row;
  if (row.contentHtml === undefined) return { ...row, ...revision };
  if (!row.contentHtml.startsWith("<p>Picture the same office chair in three ads.</p>") ||
      !row.contentHtml.includes("<h2>Five openings for the same chair</h2>")) return row;
  return { ...row, ...revision, contentHtml: hookEssay.contentHtml };
}
