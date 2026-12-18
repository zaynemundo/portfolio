/**
 * Zayne Mundo — zaynemundo.com
 * Content is drawn from Zayne's own portfolio copy and project assets.
 */
export const PROFILE = {
  name: "Zayne Mundo",
  role: "Graphic Designer & Web Developer",
  location: "Dubai, United Arab Emirates",
  timeZone: "Asia/Dubai",
  email: "zayne.mayo@gmail.com",
  linkedin: "https://www.linkedin.com/in/zayne-mundo",
  corez: "https://corez.pro",
  headline: "Design that makes people stop, look, and remember.",
  intro:
    "I'm Zayne — a graphic designer and web developer in Dubai. I build brand systems, 2D illustration, mockups and websites for brands that want to be seen, remembered, and measured.",
};

export const PROJECTS = [
  {
    slug: "corez",
    n: "01",
    title: "Corez",
    category: "Product Design",
    year: "2025 — Now",
    client: "Corez.pro",
    role: "Founder · Product Designer · Developer",
    tagline: "Turn ideas into websites, apps & games with AI.",
    hero: "/assets/media/hero-corez.webp",
    heroSm: "/assets/media/hero-corez-sm.webp",
    heroAlt: "Interlocking metallic Corez ribbon mark lit in blue",
    accent: "#b7c8ff",
    intro:
      "Corez is my own bet: a conversational AI builder that turns plain-language ideas into working websites, apps and games. I founded it and develop it end to end — which keeps every client project I touch grounded in what is actually shippable.",
    impact: [
      { value: "0 → 1", label: "From first idea to shipped AI builder" },
      { value: "3", label: "Outputs: websites, apps & games" },
      { value: "End to end", label: "Founder, product designer, developer" },
    ],
    sections: [
      {
        heading: "Why I built it",
        paras: [
          "Clients kept arriving with the same gap: a clear idea, no route to a working product. Hiring a team for every idea is slow and expensive — most ideas die before anyone tests them.",
          "Corez closes that gap. Describe the idea, and the builder scaffolds a real starting point you can open, click and iterate on — instead of a mockup that never meets a browser.",
        ],
      },
      {
        heading: "How I ran the build",
        subs: [
          { title: "Scope", text: "One job, done well: idea in, working product out. Three output types — websites, apps and games — share one generation pipeline so every improvement compounds." },
          { title: "Design", text: "I designed the product like I design client work: direction first, then the interface. The builder had to feel inevitable — one input, visible progress, a result you can touch within minutes." },
          { title: "Build", text: "Developed end to end and shipped live at corez.pro. Owning both sides meant no handover losses: what I designed in the morning was running by the evening." },
        ],
      },
    ],
    facts: [
      { label: "Role", value: "Founder · Product Designer · Developer" },
      { label: "Type", value: "AI product · Product design · Development" },
      { label: "Status", value: "Live at corez.pro" },
    ],
    tools: ["Product strategy", "UI/UX", "Design systems", "AI integration", "Web development"],
    link: { label: "Visit Corez.pro", href: "https://corez.pro" },
  },
  {
    slug: "office-inspirations",
    n: "02",
    title: "Office Inspirations",
    category: "Brand & Growth",
    year: "2025 — Now",
    client: "Office Inspirations",
    role: "Graphic Designer · Assistant Marketing",
    tagline: "A 640% lift in account visibility through design + SEO.",
    hero: "/assets/media/hero-office.webp",
    heroSm: "/assets/media/hero-office-sm.webp",
    heroAlt: "Sculptural yellow office chair on a dark studio stage — Office Inspirations campaign",
    accent: "#f1b840",
    intro:
      "Office Inspirations had the work but not the attention: strong projects, quiet channels. I joined the marketing team to change that — owning visual direction, content and the website as one system, not three jobs.",
    impact: [
      { value: "+640%", label: "Account visibility growth" },
      { value: "+146%", label: "Website visibility growth" },
      { value: "35 → 68%", label: "Follower-driven engagement" },
    ],
    sections: [
      {
        heading: "Where the attention was leaking",
        paras: [
          "The audit was fast and uncomfortable: social channels posting without a visual identity, a website that did not convert the traffic it had, and no funnel connecting the two.",
          "Each leak had the same root cause — design, content and the site were run as separate efforts pulling in different directions.",
        ],
      },
      {
        heading: "How I ran the engagement",
        subs: [
          { title: "Unify", text: "One cohesive visual identity across social, web and large-format branding — so every touchpoint compounds instead of competing." },
          { title: "Funnel", text: "Designed social-to-website funnels that turn engagement into measurable leads, paired with SEO and UI/UX improvements on the site itself." },
          { title: "Produce", text: "A steady cadence of creative, AI-assisted visuals and illustrations — plus vehicle branding designed start to finish with PrintZone, from proposal to print application." },
        ],
      },
    ],
    facts: [
      { label: "Role", value: "Graphic Designer · Assistant Marketing" },
      { label: "Type", value: "Brand system · Social · SEO · UI/UX" },
      { label: "Since", value: "June 2025 — Present" },
    ],
    tools: ["Brand systems", "Social campaigns", "SEO", "UI/UX", "AI-assisted visuals", "Large-format graphics"],
  },
  {
    slug: "monili-jewellers",
    n: "03",
    title: "Monili Jewellers",
    category: "E-commerce",
    year: "2024 — 2026",
    client: "Monili Jewellers",
    role: "Front-End Developer & UI/UX Designer",
    tagline: "1,228 products. Two major phases. A luxury platform rebuilt in production code.",
    hero: "/assets/media/hero-monili.webp",
    heroSm: "/assets/media/hero-monili-sm.webp",
    heroAlt: "Monili Jewellers storefront on a phone surrounded by jewellery and luxe accessories",
    accent: "#2fbda2",
    intro:
      "Monili Jewellers is a luxury jewellery house with 1,228 products and an established online storefront. Across two major phases I helped migrate, rebuild and redesign the platform — not as a mockup, but in production code.",
    impact: [
      { value: "1,228", label: "Products in the catalogue" },
      { value: "Two", label: "Major delivery phases" },
      { value: "Live", label: "Designed and rebuilt in production" },
    ],
    sections: [
      {
        heading: "The brief",
        paras: [
          "A catalogue of 1,228 products needed more than a fresh coat of paint. The storefront had to feel unmistakably luxury while making a deep jewellery catalogue effortless to browse on every screen.",
        ],
      },
      {
        heading: "What I did",
        subs: [
          { title: "Rebuild", text: "Reworked the storefront experience across two phases, from product discovery and category browsing through to the purchase path." },
          { title: "Craft in production", text: "Designed and developed in production code with Vue.js, Laravel and analytics in place — so the design system could evolve without leaving the live site behind." },
          { title: "Keep the product centre stage", text: "Held a warm, refined visual system around the jewellery so product imagery leads and the interface stays quiet." },
        ],
      },
    ],
    facts: [
      { label: "Role", value: "Front-End Developer & UI/UX Designer" },
      { label: "Type", value: "Luxury e-commerce · UI/UX · Front-end" },
      { label: "Stack", value: "Vue.js · Laravel · HTML5/CSS3 · GA4" },
    ],
    tools: ["Vue.js", "Laravel", "HTML5", "CSS3", "Figma", "GA4"],
  },
  {
    slug: "nordic-home-healthcare",
    n: "04",
    title: "Nordic Home Healthcare",
    category: "Healthcare Web",
    year: "2024",
    client: "Nordic Home Healthcare",
    role: "Digital Marketing · Designer",
    tagline: "A rebuilt website and SEO engine in four months.",
    hero: "/assets/media/hero-nordic.webp",
    heroSm: "/assets/media/hero-nordic-sm.webp",
    heroAlt: "Two smiling Nordic Home Healthcare professionals celebrating with a high five",
    accent: "#8ab7ff",
    intro:
      "Nordic Home Healthcare needed visibility it could measure: a site that worked, content that ranked, and print that recruited. Four months, one designer-marketer, the whole funnel.",
    impact: [
      { value: "4 months", label: "From audit to rebuilt, re-optimised site" },
      { value: "SEO", label: "Blog and keyword engine built from zero" },
      { value: "ZOHO", label: "Marketing operations in one system" },
    ],
    sections: [
      {
        heading: "The starting point",
        paras: [
          "An underperforming website, no content engine, and recruitment running on ad-hoc graphics. Digital marketing contracts lived in spreadsheets instead of a system.",
          "The constraint was time and focus: everything had to move at once, so everything had to be prioritised by effect.",
        ],
      },
      {
        heading: "How I ran the engagement",
        subs: [
          { title: "Content", text: "SEO-focused blogs and a keyword strategy built from zero — topics chosen for search demand, not vanity, so every article had a job." },
          { title: "Rebuild", text: "Rebuilt and optimised the website for usability, functionality and SEO — structure first, then the visuals, then the measurement." },
          { title: "Systemise", text: "Moved marketing contracts into ZOHO, trained staff on it, and presented analytics back to the team — so the engine kept running after handover." },
        ],
      },
    ],
    facts: [
      { label: "Role", value: "Digital Marketing · Designer" },
      { label: "Type", value: "Website rebuild · SEO · Print · Recruitment" },
      { label: "Period", value: "February 2024 — June 2024" },
    ],
    tools: ["SEO strategy", "Keyword research", "Website rebuild", "Print design", "ZOHO", "Analytics"],
  },
  {
    slug: "jr-design",
    n: "05",
    title: "JR Design",
    category: "Web & SEO",
    year: "2024 — 25",
    client: "JR Design",
    role: "Web Designer · SEO · Social Media",
    tagline: "Website, SEO and social for an interior consultancy.",
    hero: "/assets/media/hero-jr.webp",
    heroSm: "/assets/media/hero-jr-sm.webp",
    heroAlt: "JR Design website shown across layered interior-design pages",
    accent: "#d5aa7d",
    intro:
      "JR Design, an interior architecture consultancy, needed one person to own the whole digital surface: build the site, keep it fast and updated, grow it through SEO — and design the campaign visuals around it.",
    impact: [
      { value: "End to end", label: "Website built and managed" },
      { value: "SEO", label: "Research-driven maintenance" },
      { value: "Social", label: "Campaign visuals that lift visibility" },
    ],
    sections: [
      {
        heading: "The brief",
        paras: [
          "A consultancy whose work is visual had a website that did not show it: projects hard to browse, performance unmonitored, and campaigns without matching visuals.",
          "The fix was ownership, not handoffs — one designer-developer responsible for the site, the search traffic and the social layer together.",
        ],
      },
      {
        heading: "How I ran the work",
        subs: [
          { title: "Build", text: "Built the website and added project-showcase functionality with clear categorisation — so the portfolio sells before the first call." },
          { title: "Maintain", text: "Oversaw performance and updates, maintaining and enhancing the site against ongoing SEO research recommendations." },
          { title: "Create", text: "Designed campaign visuals for social that enhanced brand visibility and kept the feed as considered as the interiors." },
        ],
      },
    ],
    facts: [
      { label: "Role", value: "Web Designer · SEO · Social Media" },
      { label: "Type", value: "Website · SEO · Social campaigns" },
      { label: "Sector", value: "Interior architecture & consultancy" },
    ],
    tools: ["Web design", "WordPress", "Technical SEO", "Content", "Social campaigns"],
  },
  {
    slug: "sarad-lash-academy",
    n: "06",
    title: "Sarad Lash Academy",
    category: "Social Media",
    year: "2024",
    client: "Sarad Lash Academy",
    role: "Social Media Manager",
    tagline: "Social media management with weekly analytics.",
    hero: "/assets/media/hero-sarad.webp",
    heroSm: "/assets/media/hero-sarad-sm.webp",
    heroAlt: "Sarad Lash gold-dot pink bottles arranged on mint",
    accent: "#ff8bb8",
    intro:
      "Sarad Lash Academy UAE needed consistency: a posting schedule that actually ships, every post optimised, and numbers reported weekly so strategy follows evidence — not vibes.",
    impact: [
      { value: "Weekly", label: "Analytics reporting cadence" },
      { value: "Scheduled", label: "Content calendar kept and posted" },
      { value: "SEO", label: "Optimisation on every post and visual" },
    ],
    sections: [
      {
        heading: "The setup",
        paras: [
          "A beauty academy with strong visuals but irregular publishing and no feedback loop between posts and performance.",
          "I took over the full cycle: calendar, creative enhancement, publishing, then the weekly analytics that steer the next week.",
        ],
      },
      {
        heading: "How I ran the work",
        subs: [
          { title: "Schedule", text: "Created and kept a posting schedule — content planned, produced and published on rhythm, including reels and booking posts." },
          { title: "Optimise", text: "Enhanced every post's SEO, image and video before publishing, so each piece of content works as hard as possible." },
          { title: "Report", text: "Updated the client weekly with reach, followers and what worked — turning reporting into next week's plan." },
        ],
      },
    ],
    facts: [
      { label: "Role", value: "Social Media Manager" },
      { label: "Type", value: "Social · Content · Analytics" },
      { label: "Year", value: "2024" },
    ],
    tools: ["Content calendars", "Reels", "Social SEO", "Creative direction", "Analytics"],
    link: { label: "@sarad_lash_academy.uae", href: "https://www.instagram.com/sarad_lash_academy.uae" },
  },
  {
    slug: "pno-marinas",
    n: "07",
    title: "P&O Marinas",
    category: "Marine Web",
    year: "2023 — 2024",
    client: "P&O Marinas · DP World",
    role: "Web Designer & Front-End Developer",
    tagline: "A marina that buried its core service — rebuilt around berth rental and a custom interactive map.",
    hero: "/assets/media/hero-pno.webp",
    heroSm: "/assets/media/hero-pno-sm.webp",
    heroAlt: "P&O Marinas website on a laptop beside the turquoise water of a marina",
    accent: "#42d5d8",
    intro:
      "P&O Marinas had a destination people wanted to reach, but its website made berth rental hard to find. I redesigned the experience around the service that matters most and built a custom interactive map at the centre of it.",
    impact: [
      { value: "Berth first", label: "Core service brought to the front" },
      { value: "Custom", label: "Interactive marina map" },
      { value: "Responsive", label: "Designed and built across screens" },
    ],
    sections: [
      {
        heading: "The brief",
        paras: [
          "P&O Marinas sits within DP World's marine and leisure world. The existing site led with the scale of the destination but left the core service — berth rental — buried for boat owners.",
        ],
      },
      {
        heading: "What I did",
        subs: [
          { title: "Make berthing findable", text: "Restructured the journey around berth rental so visitors could understand the offer without digging through a destination brochure." },
          { title: "Map the marina", text: "Designed and built a custom interactive map in SVG that turns the marina layout into a browsable, useful part of the site." },
          { title: "Design and build", text: "Owned the web design and front-end development in WordPress, working from Figma and Adobe Creative Cloud." },
        ],
      },
    ],
    facts: [
      { label: "Role", value: "Web Designer & Front-End Developer" },
      { label: "Type", value: "Marine & leisure · Web design · Custom SVG" },
      { label: "Stack", value: "WordPress · Custom SVG · Figma · Adobe CC" },
    ],
    tools: ["Web design", "WordPress", "Custom SVG", "Figma", "Adobe Illustrator", "Prototyping"],
  },
];

export const GALLERY = [
  { file: "althea.webp", title: "Althea", caption: "Campaign direction — warm product still life", tall: false },
  { file: "nuraya.webp", title: "Nuraya", caption: "Hospitality interface study", tall: false },
  { file: "fleet.webp", title: "Office Inspirations", caption: "Fleet identity and vehicle application", tall: false },
  { file: "jr-campaign.webp", title: "JR Design", caption: "Seasonal social campaign", tall: false },
  { file: "corez-interface.webp", title: "Corez", caption: "Interface studies in motion", tall: false },
  { file: "nordic-care.webp", title: "Nordic Home Healthcare", caption: "Care services — recruitment series", tall: true },
  { file: "sarad-portrait.webp", title: "Sarad Lash Academy", caption: "Brand portrait and campaign crop", tall: false },
  { file: "jr-landing.webp", title: "JR Design", caption: "Long-form landing page direction", tall: true },
  { file: "corez-orbit.webp", title: "Corez", caption: "Spatial orbit prototype", tall: false },
  { file: "website-sections.webp", title: "Office Inspirations", caption: "Website sections and layout explorations", tall: false },
  { file: "vijit-studio.webp", title: "Vijit Pillai Art", caption: "Studio story — gallery chapter", tall: false },
  { file: "corez-interior.webp", title: "Corez", caption: "Interior prompt study", tall: false },
  { file: "nordic-home.webp", title: "Nordic Home Healthcare", caption: "Homepage direction", tall: false },
  { file: "tip2gether.webp", title: "Tip2Gether", caption: "Welcome flow for a tipping platform", tall: false },
  { file: "scanphys.webp", title: "Scandinavian Physiotherapy Center", caption: "Website direction, modelled on a desk", tall: false },
  { file: "sarad-insights.webp", title: "Sarad Lash Academy", caption: "Audience insights — weekly reporting", tall: false },
  { file: "rocky.webp", title: "Rocky Real Estate", caption: "Property listings concept", tall: false },
];
