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

const artwork = (src, width, height, caption, alt) => ({ src, width, height, caption, alt });
const fleet = "/models/office-inspirations/vehicles";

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
    heroAlt: "A looping chrome ribbon with luminous glass edges against cobalt blue",
    accent: "#b7c8ff",
    intro:
      "I founded Corez and designed and built the product. A conversation starts with a written idea. As the work takes shape, the same thread holds both the request and the result.",
    feature: artwork("/case-studies/corez-2.jpg", 1440, 900, "Account access", "Corez sign-in panel on a dark, reflective background"),
    impact: [
      { value: "0 → 1", label: "From first idea to shipped AI builder" },
      { value: "3", label: "Outputs: websites, apps & games" },
      { value: "End to end", label: "Founder, product designer, developer" },
    ],
    sections: [
      {
        label: "Interface",
        heading: "From a prompt to a preview",
        text: "I kept the original request just above the output. This shared thread shows the reference photo, a request to restyle the room without moving the windows, and the result.",
        images: [artwork("/case-studies/corez-6.jpg", 1440, 900, "Interior design request", "A room reference and a generated interior in a Corez conversation")],
      },
      {
        label: "Development",
        heading: "A working example",
        text: "An interactive solar system shows what the builder can produce beyond a static page. The controls sit along the bottom so the planets and their orbits have the rest of the screen.",
        images: [artwork("/case-studies/corez-4.jpg", 1440, 900, "Solar system interface", "An orbital map with a strip of planet controls")],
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
    tagline: "Vehicle wraps, digital campaigns and a 640% lift in account visibility.",
    hero: "/assets/media/hero-office.webp",
    heroSm: "/assets/media/hero-office-sm.webp",
    heroAlt: "A mustard-yellow Noodle lounge chair in a shaft of sunlight against terracotta",
    accent: "#f1b840",
    intro:
      "I designed the vehicle graphics, created social campaigns and worked on the website and SEO as part of the Office Inspirations marketing team.",
    models: [
      { name: "Isuzu · 1 door", label: "Isuzu Reward One-Door", poster: `${fleet}/isuzu-reward-one-door/isuzu-showcase/poster.webp`, src: `${fleet}/isuzu-reward-one-door/isuzu-showcase/isuzu-web.glb` },
      { name: "Isuzu · 2 doors", label: "Isuzu Reward Two-Door", poster: `${fleet}/isuzu-reward-two-door/isuzu-reward-2-showcase/poster.webp`, src: `${fleet}/isuzu-reward-two-door/isuzu-reward-2-showcase/isuzu-reward-2-web.glb` },
      { name: "Nissan Urvan", label: "Nissan Urvan vehicle wrap", poster: `${fleet}/nissan-urvan/nissan-urvan-showcase/poster.webp`, src: `${fleet}/nissan-urvan/nissan-urvan-showcase/nissan-urvan-web.glb` },
    ],
    impact: [
      { value: "+640%", label: "Account visibility growth" },
      { value: "+146%", label: "Website visibility growth" },
      { value: "35 → 68%", label: "Follower-driven engagement" },
    ],
    sections: [
      {
        label: "Fleet graphics",
        heading: "Fitting the artwork to each vehicle",
        text: "I mapped the graphics across both sides and the rear, checking the position of the lettering against the windows, door seams and wheel arches. I worked with PrintZone on printing and application.",
        images: [artwork("/case-studies/office-inspirations-1.jpg", 1600, 1131, "Nissan Urvan · Side and rear elevations", "Vehicle wrap drawing showing both sides and the back of the van")],
      },
      {
        label: "Website",
        heading: "Browsing by sector",
        text: "I worked on the site layout and search optimisation. Each photograph links visitors to projects in a different sector, from education to hospitality.",
        images: [artwork("/case-studies/office-inspirations-2.jpg", 1600, 789, "Website · Sectors", "Office Inspirations website showing a row of workplace categories")],
      },
      {
        label: "Social",
        heading: "The Noodle chair",
        text: "I used a dark background and a pool of light to pick out the chair’s yellow upholstery. The product name sits above the silhouette, leaving the shape of the chair uninterrupted.",
        images: [artwork("/case-studies/office-inspirations-3.jpg", 1280, 1600, "Product campaign · Noodle", "Yellow Noodle lounge chair against a dark studio backdrop")],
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
    slug: "nordic-home-healthcare",
    n: "03",
    title: "Nordic Home Healthcare",
    category: "Healthcare Web",
    year: "2024",
    client: "Nordic Home Healthcare",
    role: "Digital Marketing · Designer",
    tagline: "A website rebuild and four months of search optimisation.",
    hero: "/assets/media/hero-nordic.webp",
    heroSm: "/assets/media/hero-nordic-sm.webp",
    heroAlt: "A caregiver gently supporting an older adult’s hand by a sunlit window",
    accent: "#8ab7ff",
    intro:
      "Over four months, I rebuilt the website, researched search terms and wrote articles about home healthcare. I also designed print materials and helped the team move its marketing contracts into ZOHO.",
    feature: artwork("/case-studies/nordic-home-health-1.jpg", 1600, 761, "Doctor on call · Language selector", "Nordic Home Healthcare homepage with the language menu highlighted beneath the doctor on call banner"),
    impact: [
      { value: "4 months", label: "Website rebuild and optimisation" },
      { value: "SEO", label: "Keyword research and blog articles" },
      { value: "ZOHO", label: "Marketing operations in one system" },
    ],
    sections: [
      {
        label: "Campaign",
        heading: "Physiotherapy at home",
        text: "I used a photograph of an assisted stretch to show what a home visit looks like. The lower panel gives the service name and price their own space, clear of the action in the photograph.",
        images: [artwork("/case-studies/nordic-home-health-2.jpg", 1237, 1600, "Service artwork · Physiotherapy", "A physiotherapist guiding a seated woman through an assisted stretch")],
      },
      {
        label: "Print",
        heading: "A companion piece for nursing care",
        text: "For nursing care, I chose a quieter moment between a nurse and her patient. The type, colours and price placement stay consistent across both service pieces.",
        images: [artwork("/case-studies/nordic-home-health-3.jpg", 1237, 1600, "Service artwork · Nursing care", "A nurse speaking with a patient above the nursing care information panel")],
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
    n: "04",
    title: "JR Design",
    category: "Web & SEO",
    year: "2024 — 25",
    client: "JR Design",
    role: "Web Designer · SEO · Social Media",
    tagline: "Website, SEO and social for an interior consultancy.",
    hero: "/assets/media/hero-jr.webp",
    heroSm: "/assets/media/hero-jr-sm.webp",
    heroAlt: "A sunlit spiral staircase with travertine steps and curved walnut walls",
    accent: "#d5aa7d",
    intro:
      "I built and maintained the website for JR Design, an interior architecture consultancy. My work also covered search optimisation, social campaigns and printed stationery.",
    feature: artwork("/case-studies/jr-design-1.jpg", 1558, 1600, "Website · Commercial design", "JR Properties Office project on the JR Design site, with links to the gallery and renders"),
    impact: [
      { value: "End to end", label: "Website built and managed" },
      { value: "SEO", label: "Research-driven maintenance" },
      { value: "Social", label: "Campaign visuals that lift visibility" },
    ],
    sections: [
      {
        label: "Web design",
        heading: "A portfolio for interiors",
        text: "I organised the studio’s projects by category. A sequence of wide interiors and smaller details lets visitors move from a whole room to the materials and finishes within it.",
        images: [artwork("/case-studies/jr-design-3.jpg", 486, 1600, "Full landing page", "JR Design landing page from the first interior photograph to the footer")],
      },
      {
        label: "Stationery",
        heading: "The business card",
        text: "I centred the copper monogram on a black portrait card. The two rounded corners echo its curves, with the studio name and disciplines set in smaller type below.",
        images: [artwork("/assets/projects/jr-design/business-card.webp", 1200, 1500, "Business card · Front", "Black JR Design card with a copper monogram and opposite rounded corners on a pale textured surface")],
      },
      {
        label: "Social",
        heading: "New Year campaign",
        text: "For the studio’s seasonal post, I placed the greeting against the darker part of the photograph and kept the sparkler clear of the text.",
        images: [artwork("/case-studies/jr-design-2.jpg", 807, 807, "New Year greeting", "JR Design New Year social post with a lit sparkler")],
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
    n: "05",
    title: "Sarad Lash Academy",
    category: "Social Media",
    year: "2024",
    client: "Sarad Lash Academy",
    role: "Social Media Manager",
    tagline: "Social media management with weekly analytics.",
    hero: "/assets/media/hero-sarad.webp",
    heroSm: "/assets/media/hero-sarad-sm.webp",
    heroAlt: "Close-up of curled lashes and shimmering rose eyeshadow",
    accent: "#ff8bb8",
    intro:
      "I managed the academy’s social calendar, prepared images and reels for publication, and reported on reach and followers each week.",
    feature: artwork("/case-studies/sarad-lash-1.jpg", 805, 805, "Instagram · Brand portrait", "Square campaign portrait for Sarad Lash Academy"),
    impact: [
      { value: "Weekly", label: "Analytics reporting cadence" },
      { value: "Scheduled", label: "Content calendar kept and posted" },
      { value: "SEO", label: "Optimisation on every post and visual" },
    ],
    sections: [
      {
        label: "Instagram",
        heading: "Product posts",
        text: "I alternated portraits with product posts and booking reminders. In this square layout, the repeated bottles form a diagonal pattern, with one label facing the viewer in the centre.",
        images: [artwork("/case-studies/sarad-lash-2.jpg", 807, 807, "Golden Dot · Lash adhesive", "Sarad Golden Dot adhesive bottles with pink labels and rose gold caps on a mint background")],
      },
      {
        label: "Reporting",
        heading: "Who saw the posts?",
        text: "I checked how much of the audience already followed the academy. In this 30-day snapshot, the posts reached 87 followers and 29 people who didn’t follow the academy.",
        images: [artwork("/case-studies/sarad-lash-3.jpg", 490, 335, "Instagram Insights · 30-day reach", "Instagram reach split between 87 followers and 29 non-followers")],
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
    slug: "al-kabayel",
    n: "06",
    title: "Al Kabayel",
    category: "Event Graphics",
    client: "Al Kabayel",
    role: "Graphic Designer",
    tagline: "Event graphics for a counter and a 2.2 m teardrop flag.",
    hero: "/assets/media/hero-al-kabayel.webp",
    heroSm: "/assets/media/hero-al-kabayel-sm.webp",
    heroAlt: "Al Kabayel’s white emblem on a sunlit espresso flag against a blue sky",
    accent: "#dfb99d",
    intro:
      "I designed the graphics for a compact event stand. The flag carries the name above the crowd, while the counter pairs the Arabic mark with a message visitors can read as they approach.",
    models: [
      { name: "Full display", label: "Al Kabayel counter and teardrop flag", poster: "/assets/projects/al-kabayel/set.webp", src: "/models/al-kabayel/al-kabayel-set.glb" },
      { name: "Counter", label: "Al Kabayel counter with overhead sign and open shelves", poster: "/assets/projects/al-kabayel/counter.webp", src: "/models/al-kabayel/al-kabayel-counter.glb" },
      { name: "Flag", label: "Al Kabayel teardrop flag on its stand", poster: "/assets/projects/al-kabayel/flag.webp", src: "/models/al-kabayel/al-kabayel-flag.glb" },
    ],
    impact: [
      { value: "81 × 40 cm", label: "Counter footprint" },
      { value: "80 × 30 cm", label: "Overhead sign" },
      { value: "70 × 220 cm", label: "Flag and stand" },
    ],
    sections: [
      {
        label: "Signage",
        heading: "The message above the counter",
        text: "I split the line at the comma to give each half of the message the same weight. Mounting it above the counter keeps it visible when people gather at the stand.",
        images: [artwork("/assets/projects/al-kabayel/header-art.webp", 1600, 600, "Overhead panel · 80 × 30 cm", "Empowering Futures, Nurturing Communities in white on espresso")],
      },
      {
        label: "Counter",
        heading: "Front graphics and rear storage",
        text: "I kept the mark in the centre of the curved front panel, away from the edges where the surface turns. The open back shows the two storage spaces, 30 cm above the shelf and 50 cm below.",
        images: [
          artwork("/assets/projects/al-kabayel/counter-art.webp", 1296, 1280, "Front panel", "Arabic mark and Al Kabayel wordmark in white on the front panel"),
          artwork("/assets/projects/al-kabayel/back.webp", 744, 960, "Rear view · 3D", "Back of the counter showing its open shelf and sign supports"),
        ],
      },
      {
        label: "Flag",
        heading: "Following the diagonal",
        text: "I placed the Arabic mark in the widest part of the flag. The English name follows the sloping edge, using the length of the fabric for larger lettering.",
        images: [
          artwork("/assets/projects/al-kabayel/flag-art.webp", 700, 1700, "Print layout", "White Arabic mark and diagonal lettering on the flag artwork"),
          artwork("/assets/projects/al-kabayel/flag.webp", 744, 960, "On the stand · 3D", "Teardrop flag fitted to a curved pole and round base"),
        ],
      },
      {
        label: "Instagram",
        heading: "Behind the account",
        text: "While I was at Media on Click, I also worked on Al Kabayel’s Instagram account as part of the team.",
      },
    ],
    facts: [
      { label: "Role", value: "Graphic Designer" },
      { label: "Deliverables", value: "Counter graphics · Overhead sign · Teardrop flag" },
      { label: "Instagram", value: "Team project at Media on Click" },
      { label: "Models", value: "3D mockups with artwork recreated from my display drawings" },
    ],
    tools: ["Large-format graphics", "Typography", "3D visualisation"],
  },
  {
    slug: "hazar",
    n: "07",
    title: "HAZAR",
    category: "Event Backdrops",
    client: "HAZAR Haute Couture",
    role: "Graphic Designer",
    tagline: "Two red carpet backdrops for HAZAR Haute Couture.",
    hero: "/assets/media/hero-hazar.webp",
    heroSm: "/assets/media/hero-hazar-sm.webp",
    heroAlt: "An ivory satin gown sweeping across red-carpeted stairs",
    accent: "#e4b1a5",
    intro:
      "I designed two layouts for a press wall featuring HAZAR, PINX and ALOHA Boutique. Both use a blush background. What changes is which name catches your eye first.",
    modelRatio: "13 / 9",
    models: [
      { name: "Signature", label: "HAZAR signature backdrop with white repeats", poster: "/assets/projects/hazar/signature.webp", src: "/models/hazar/hazar-signature.glb" },
      { name: "Full colour", label: "HAZAR, PINX and ALOHA Boutique in alternating rows", poster: "/assets/projects/hazar/colour.webp", src: "/models/hazar/hazar-colour.glb" },
    ],
    sections: [
      {
        label: "Signature",
        heading: "One name at the centre",
        text: "I cleared a space in the pattern for a large gold HAZAR wordmark. The white logos around it keep all three names in the photograph even when someone stands in front of the centre.",
        images: [artwork("/assets/projects/hazar/signature-art.webp", 2100, 1440, "Signature · Front elevation", "Large gold HAZAR Haute Couture wordmark surrounded by small white partner logos")],
      },
      {
        label: "Full colour",
        heading: "Equal space for three brands",
        text: "In the second layout, I kept the original gold, pink and black marks and shifted the order on each row. A close portrait can still pick up all three brands along either side of the frame.",
        images: [artwork("/assets/projects/hazar/colour-art.webp", 2100, 1440, "Full colour · Front elevation", "Alternating rows of gold HAZAR, pink PINX and black ALOHA Boutique logos")],
      },
    ],
    facts: [
      { label: "Role", value: "Graphic Designer" },
      { label: "Deliverables", value: "Two step-and-repeat layouts for the red carpet" },
      { label: "Models", value: "3D mockups with artwork recreated from my backdrop designs" },
      { label: "Model scale", value: "Approx. 3.5 × 2.4 m per wall" },
    ],
    tools: ["Event graphics", "Logo placement", "3D visualisation"],
  },
];

export const GALLERY = [
  { file: "fleet.webp", title: "Office Inspirations", caption: "Fleet identity and vehicle application", tall: false },
  { file: "jr-campaign.webp", title: "JR Design", caption: "Seasonal social campaign", tall: false },
  { file: "corez-interface.webp", title: "Corez", caption: "Interface studies in motion", tall: false },
  { file: "nordic-care.webp", title: "Nordic Home Healthcare", caption: "Care services — recruitment series", tall: true },
  { file: "sarad-portrait.webp", title: "Sarad Lash Academy", caption: "Brand portrait and campaign crop", tall: false },
  { file: "jr-landing.webp", title: "JR Design", caption: "Long-form landing page direction", tall: true },
  { file: "corez-orbit.webp", title: "Corez", caption: "Spatial orbit prototype", tall: false },
  { file: "website-sections.webp", title: "Office Inspirations", caption: "Website sections and layout explorations", tall: false },
  { file: "corez-interior.webp", title: "Corez", caption: "Interior prompt study", tall: false },
  { file: "nordic-home.webp", title: "Nordic Home Healthcare", caption: "Homepage direction", tall: false },
  { file: "sarad-insights.webp", title: "Sarad Lash Academy", caption: "Audience insights — weekly reporting", tall: false },
];
