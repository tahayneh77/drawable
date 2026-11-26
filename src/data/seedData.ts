import type { PortfolioItem, SiteConfig } from '../types/cms';

/* ------------------------------------------------------------------ */
/* Default site content — every field is editable in /admin            */
/* ------------------------------------------------------------------ */

export const defaultSiteConfig: SiteConfig = {
  brand: {
    name: 'Drawable Group',
    shortName: 'DG',
    tagline: 'Architecture, drawing & editorial',
  },
  navigation: [
    { label: 'Work', href: '/#work' },
    { label: 'Articles', href: '/archive?type=article' },
    { label: 'About', href: '/#about' },
    { label: 'Contact', href: '/#contact' },
  ],
  hero: {
    eyebrow: 'Architectural & Structural Drawing Sets',
    headline: 'See how your building works. Then *draw it right.*',
    summary:
      'Permit-ready architectural and structural drawing sets for extensions, remodels and small commercial work, coordinated so reviewers and builders can follow them first time.',
    primaryCta: { label: 'Start a project', href: '/#contact' },
    secondaryCta: { label: 'See the work', href: '/#work' },
    meta: [
      { label: 'Practice', value: 'Architectural & structural drawing' },
      { label: 'Focus', value: 'Residential · Small commercial' },
      { label: 'Based', value: 'Virginia, USA — working remotely' },
    ],
    showcaseItemId: '',
  },
  thesis: {
    eyebrow: 'The Issue',
    title: 'The same permit comments *keep coming back.*',
    body:
      'Most delays are not caused by the design itself. They come from drawings that disagree with each other: a beam on the framing plan that is missing from the section, a door swing that blocks an egress path, a grading note that contradicts the site plan. Each mismatch is another review round.',
    callout: 'Coordination: every sheet, note and detail in the set agrees with every other one before it is submitted.',
    cta: { label: 'Talk through your project', href: '/#contact' },
  },
  framework: {
    eyebrow: 'What It Is',
    title: "What's in your *drawing set.*",
    intro: 'Three views of the same set: the sheets you receive, the areas we check, and the phases that get you there.',
    termsTitle: 'Your Drawing Set',
    termsIntro: 'Tap each sheet group to see what it covers in a sample set.',
    terms: [
      {
        name: 'Site Plan',
        value: 'A-100',
        description: 'Where the building sits on the lot: setbacks, footprint of the proposed work, grading zones, drainage and retaining walls.',
        example: 'Example: proposed site plan with cut/fill zones and a rear concrete retaining wall.',
      },
      {
        name: 'Floor Plans',
        value: 'A-200',
        description: 'Every level of the building, existing and proposed, with walls, openings, stairs, room names and dimensions to structure.',
        example: 'Example: basement with new garage, ground floor and first floor plans.',
      },
      {
        name: 'Elevations',
        value: 'A-300',
        description: 'Each face of the building, showing heights, materials, window and door positions and roof lines.',
        example: 'Example: four exterior elevations keyed to the window schedule.',
      },
      {
        name: 'Sections',
        value: 'A-400',
        description: 'Vertical cuts through the building that show how floors, walls and roof stack up, with ceiling heights and assemblies.',
        example: 'Example: longitudinal and cross sections through the new extension.',
      },
      {
        name: 'Structural Framing',
        value: 'S-100',
        description: 'Foundations, beams, posts, joists and trusses: how loads travel from the roof to the ground, with sizes and schedules.',
        example: 'Example: W12x40 and W10x39 steel beams on HSS posts with new spread footings.',
      },
      {
        name: 'Details & Schedules',
        value: 'A-500',
        description: 'Close-up construction details plus door, window and finish schedules, so builders know exactly what to price and install.',
        example: 'Example: retaining wall section, beam-to-post connection, window schedule.',
      },
    ],
    mapTitle: 'Your Coordination Map',
    mapIntro: 'Six areas every set is checked against. Tap each point to see what we look for.',
    mapAreas: [
      { name: 'Zoning', description: 'Setbacks, height limits, lot coverage and use, checked before design starts.', score: 5 },
      { name: 'Structure', description: 'Load paths, beam and footing sizes, and framing that matches the architectural plans.', score: 5 },
      { name: 'Egress', description: 'Exit routes, stair dimensions, guards and emergency escape openings.', score: 4 },
      { name: 'Envelope', description: 'Walls, roof and openings: insulation, weather barriers and fire separations.', score: 4 },
      { name: 'Site & Drainage', description: 'Grading, retaining walls and how water moves away from the building.', score: 4 },
      { name: 'Accessibility', description: 'Clearances, thresholds and routes where accessibility rules apply.', score: 3 },
    ],
    phasesTitle: 'Your Roadmap',
    phasesIntro: 'Six phases from first visit to an approved set. Tap each one to see where the focus goes.',
    phases: [
      { code: 'P1', title: 'Survey', description: 'We measure and photograph existing conditions and collect plats, previous permits and original drawings.' },
      { code: 'P2', title: 'Brief', description: 'Your goals, budget and constraints become a written brief with a clear list of the sheets to be produced.' },
      { code: 'P3', title: 'Schematic', description: 'Plan and massing options are drawn and reviewed with you until one direction is agreed.' },
      { code: 'P4', title: 'Coordination', description: 'Architecture and structure are developed together so every sheet agrees with every other.' },
      { code: 'P5', title: 'Permit Set', description: 'The numbered, cross-referenced set is issued for submission with notes, schedules and details.' },
      { code: 'P6', title: 'Review Support', description: 'We answer plan review comments and issue clouded revisions until the permit is approved.' },
    ],
  },
  typesSection: {
    eyebrow: 'Meet The Types',
    title: 'The kinds of *projects we draw.*',
    intro: 'Most commissions fall into one of these. Tap a card to see examples from the archive.',
    items: [
      { name: 'Rear & Side Extensions', description: 'More floor area on the ground, with structure and roof lines that tie into the existing house.', href: '/archive?tag=Extension' },
      { name: 'Whole-House Remodels', description: 'Reworked layouts, removed walls and new stairs inside an existing building.', href: '/archive?tag=Remodel' },
      { name: 'Garages & ADUs', description: 'Detached and attached garages, and accessory dwelling units above or beside them.', href: '/archive?tag=Garage' },
      { name: 'Structural Retrofits', description: 'Steel beams, posts and footings that open up plans or carry new loads.', href: '/archive?category=Structural%20Engineering' },
      { name: 'Commercial Fit-Outs', description: 'Retail, café and office interiors with life-safety and accessibility plans.', href: '/archive?category=Commercial%20%26%20Retail' },
      { name: 'Change of Use', description: 'Converting a building to a new use, with egress, fire separation and code analysis.', href: '/archive?tag=Change%20of%20Use' },
      { name: 'Sloped Sites', description: 'Grading, drainage and retaining walls for difficult lots.', href: '/archive?tag=Site%20Grading' },
      { name: 'Writing & Guides', description: 'Essays and how-to guides on drawings, permits and practice.', href: '/archive?type=article' },
    ],
  },
  pillarsSection: {
    eyebrow: "How It's Built",
    title: 'How your drawing set *is built.*',
    intro: 'Three stages turn a site visit into a set that reviewers and builders can work from.',
  },
  pillars: [
    {
      number: '01',
      title: 'Survey & Brief',
      description:
        'We measure what exists, read the zoning and code constraints, and turn your goals into a written brief with a clear scope of drawings.',
    },
    {
      number: '02',
      title: 'Design & Coordination',
      description:
        'Plans, sections and elevations are developed in step with structural framing, so design intent and buildability are resolved together.',
    },
    {
      number: '03',
      title: 'Permit-Ready Documentation',
      description:
        'A numbered, cross-referenced A- and S-series set with notes, schedules and details that reviewers and contractors can follow first time.',
    },
  ],
  process: {
    stats: [
      { label: 'Disciplines', value: '2' },
      { label: 'Checked areas', value: '6' },
      { label: 'Typical turnaround', value: '2–4 wk' },
    ],
    note: 'Scope and timing are confirmed in writing before any drawing starts.',
    cta: { label: 'Start a project', href: '/#contact' },
  },
  testimonialsSection: {
    eyebrow: 'In Their Words',
    title: 'Homeowners & builders, *in their words.*',
    intro: 'Notes from the people we draw for, and highlights from recent projects.',
    items: [],
  },
  featuredSection: {
    eyebrow: 'Selected Work',
    title: 'Curated highlights from *the archive.*',
    intro: 'A small, rotating selection. The full library, with every project, case study and essay, is below.',
    limit: 5,
  },
  services: {
    eyebrow: 'Services',
    title: 'Ways to *work together.*',
    intro: 'Every project is quoted on its scope. These are the three most common starting points.',
    tiers: [
      {
        name: 'Drawing Review',
        tagline: 'A second set of eyes before you submit.',
        priceNote: 'Fixed fee',
        includes: ['Code & zoning check', 'Marked-up review of your set', 'Written list of fixes'],
        ctaLabel: 'Ask about a review',
        highlighted: false,
      },
      {
        name: 'Permit Set',
        tagline: 'Architectural drawings, ready for submission.',
        priceNote: 'Quoted on scope',
        includes: ['Code & zoning check', 'Survey of existing conditions', 'Full A-series drawing set', 'Plan review responses'],
        ctaLabel: 'Start a permit set',
        highlighted: true,
      },
      {
        name: 'Permit + Structural',
        tagline: 'Architecture and structure coordinated in one set.',
        priceNote: 'Quoted on scope',
        includes: ['Code & zoning check', 'Survey of existing conditions', 'Full A-series drawing set', 'S-series framing & foundations', 'Plan review responses'],
        ctaLabel: 'Start a full set',
        highlighted: false,
      },
    ],
  },
  archiveSection: {
    eyebrow: 'Library',
    title: 'The complete *library.*',
    intro: 'Search and filter every project, case study and article by keyword, category, tag, type and year.',
  },
  about: {
    eyebrow: 'About',
    title: 'A small studio that treats *drawings as the product.*',
    bio:
      'Drawable Group is an architectural drawing practice focused on the documents that get buildings approved and built. We work with homeowners, remodelling contractors and small developers on extensions, garages, interior reconfigurations and tenant fit-outs.\n\nOur sets are deliberately calm: consistent numbering, generous annotation and coordinated structure, so that permit reviewers and builders spend their time on the building rather than on deciphering the drawings.',
    portraitImage: '',
    stats: [
      { label: 'Drawing sets issued', value: '120+' },
      { label: 'Typical turnaround', value: '2–4 weeks' },
      { label: 'Disciplines', value: 'Arch + Structural' },
    ],
    locations: ['Virginia', 'Washington DC area', 'Remote, nationwide'],
  },
  faq: {
    eyebrow: 'Questions',
    title: 'Common *questions.*',
    items: [
      {
        question: 'What do I need to send before we start?',
        answer: 'The property address, a short description of what you want to build, and any existing drawings, surveys or previous permits you have. Photos help too.',
      },
      {
        question: 'Do you visit the site?',
        answer: 'For local projects we measure on site. Elsewhere we work from your measurements, photos and existing documents, with a checklist we provide.',
      },
      {
        question: 'Do you include structural drawings?',
        answer: 'Yes. Structural framing and foundations can be drawn alongside the architectural set, so both are coordinated in one submission.',
      },
      {
        question: 'How long does a drawing set take?',
        answer: 'Most residential sets take two to four weeks after the survey, depending on scope. The timeline is confirmed in writing before work starts.',
      },
      {
        question: 'What happens if the reviewer sends comments?',
        answer: 'Plan review responses are part of the permit set service: we answer the comments and issue clouded revisions until the permit is approved.',
      },
    ],
  },
  contact: {
    eyebrow: 'Free Conversation',
    title: 'Tell us about *your project.*',
    intro: 'Share a few details and we will reply within two working days with next steps and a scope proposal.',
    email: 'hello@drawablegroup.com',
    phone: '',
    location: 'Virginia, USA — projects nationwide',
    availability: 'Currently booking new commissions',
    topics: ['New project', 'Drawing set / permit package', 'Structural framing', 'Collaboration', 'Press / editorial', 'Other'],
    successMessage: 'Thank you — your message has been received. We will be in touch within two working days.',
  },
  footer: {
    note: 'Architectural & structural drawing sets, case studies and essays.',
    copyright: 'Drawable Group',
  },
};

/* ------------------------------------------------------------------ */
/* Seed portfolio items                                                 */
/* ------------------------------------------------------------------ */

export const seedItems: PortfolioItem[] = [
  {
    id: 'dg-proj-001-oxfordshire-residence-extension',
    title: 'Residential Remodel, Rear Extension & Garage — Great Falls, VA',
    type: 'project',
    category: 'Residential Architecture',
    tags: ['Residential', 'Extension', 'Remodel', 'Structural Framing', 'Site Grading', '2026'],
    year: 2026,
    clientOrContext: 'Top Line for Remodeling and Reinvention LLC — Karim Osman Elberier',
    featured: true,
    status: 'published',
    readTimeMinutes: 5,
    summary:
      'Architectural and structural drawing set (ARCH-01 to ARCH-07) for a two-story brick and frame residence in Great Falls, VA, covering proposed extensions, new garage, floor plans, elevations, sections, site grading/retaining wall, and structural framing.',
    coverImage: '/assets/projects/dg-proj-001/cover.jpg',
    galleryImages: [
      '/assets/projects/dg-proj-001/a03-proposed-site-plan.jpg',
      '/assets/projects/dg-proj-001/a07-ground-floor-plan.jpg',
      '/assets/projects/dg-proj-001/a08-first-floor-plan.jpg',
      '/assets/projects/dg-proj-001/a10-elevations.jpg',
    ],
    externalUrl: '',
    body:
      'Project Overview:\nArchitectural and structural plan sets for a residential remodeling, vertical/rear expansion, and garage addition at 10209 Oxfordshire Rd, Great Falls, VA (Fairfax County).\n\nArchitectural Scope (A-Series):\n- Site plans and proposed extension footprints, including cut/fill grading zones and rear concrete retaining wall details (referencing UCINV-2026-00042).\n- Proposed basement (with new garage and unfinished basement area), ground floor (entry hall, living room, dining, kitchen, pantry, family room, spiral stair), and first floor plans.\n- Exterior elevations, building sections, and life safety plans.\n\nStructural Scope (S-Series):\n- Structural general notes, foundation plan and schedules, ground and first floor framing plans, basement and ground steel beams/posts (W12x40, W10x39, A500/A513 tubes), roof trusses, and construction details.',
  },
  {
    id: 'dg-proj-002-mclean-kitchen-rear-addition',
    title: 'Kitchen & Family Room Rear Addition — McLean, VA',
    type: 'project',
    category: 'Residential Architecture',
    tags: ['Residential', 'Addition', 'Kitchen', 'Permit Set', 'Wood Framing'],
    year: 2025,
    clientOrContext: 'Private homeowner',
    featured: true,
    status: 'published',
    readTimeMinutes: 4,
    summary:
      'A single-storey 480 sq ft rear addition opening a 1970s split-level onto the garden, with a new kitchen, family room and a flush beam replacing the original rear bearing wall.',
    coverImage: '/assets/projects/dg-proj-002/cover.jpg',
    galleryImages: ['/assets/projects/dg-proj-002/a02-existing-plan.jpg', '/assets/projects/dg-proj-002/a04-proposed-plan.jpg'],
    externalUrl: '',
    body:
      'Brief:\nThe owners wanted a kitchen that faced the garden rather than the street, without losing the character of the original split-level.\n\nApproach:\nWe removed the rear bearing wall and replaced it with a flush LVL beam on new posts, letting the addition read as one continuous room. The roof pitch follows the existing eave line to keep the massing low from the neighbours.\n\nDrawing Set:\n- A-001 to A-006: existing/proposed plans, elevations and a full building section.\n- S-101: foundation and framing plan with beam and header schedule.\n- Window, door and finish schedules coordinated with the contractor’s procurement list.',
  },
  {
    id: 'dg-cs-003-retail-tenant-fitout-arlington',
    title: 'From Shell to Storefront: A Retail Tenant Fit-Out in 9 Weeks',
    type: 'case-study',
    category: 'Commercial & Retail',
    tags: ['Commercial', 'Tenant Fit-Out', 'Life Safety', 'Accessibility', 'Fast Track'],
    year: 2025,
    clientOrContext: 'Independent specialty retailer',
    featured: true,
    status: 'published',
    readTimeMinutes: 7,
    summary:
      'How a phased drawing release, early life-safety review and an accessibility-first layout took a 2,100 sq ft retail shell from lease signature to opening day in nine weeks.',
    coverImage: '/assets/projects/dg-cs-003/cover.jpg',
    galleryImages: ['/assets/projects/dg-cs-003/life-safety-plan.jpg', '/assets/projects/dg-cs-003/reflected-ceiling.jpg'],
    externalUrl: '',
    body:
      'The Challenge:\nThe tenant had a fixed opening date tied to a seasonal launch and a landlord work letter that left the space as a cold shell.\n\nWhat We Did:\n- Issued the demolition and partition package first so framing could start while MEP coordination continued.\n- Front-loaded the life-safety plan (occupant load, egress widths, exit signage) to de-risk plan review.\n- Designed the sales floor around a 60-inch turning circle and accessible fitting room, then laid fixtures around it.\n\nOutcome:\nThe permit was approved with one round of comments, and the store opened on schedule. The phased-release template is now our default for commercial fit-outs.',
  },
  {
    id: 'dg-proj-004-steel-beam-basement-opening',
    title: 'Steel Beam & Post Retrofit for an Open-Plan Basement',
    type: 'project',
    category: 'Structural Engineering',
    tags: ['Structural Framing', 'Steel', 'Basement', 'Retrofit', 'Remodel'],
    year: 2024,
    clientOrContext: 'Remodeling contractor partner',
    featured: false,
    status: 'published',
    readTimeMinutes: 3,
    summary:
      'Replacing two interior bearing walls with a W10 steel beam and HSS posts on new spread footings to create a single open basement living space.',
    coverImage: '/assets/projects/dg-proj-004/cover.jpg',
    galleryImages: ['/assets/projects/dg-proj-004/s-201-beam-detail.jpg'],
    externalUrl: '',
    body:
      'Scope:\nStructural drawings for removing two basement bearing walls under a two-storey frame house.\n\nKey Elements:\n- Temporary shoring sequence drawn on sheet so the contractor could price it accurately.\n- W10x26 beam with HSS 4x4 posts bearing on new 30-inch square footings.\n- Beam-to-joist connection and post base details issued at 1-1/2" = 1\'-0".',
  },
  {
    id: 'dg-art-005-how-to-read-a-permit-drawing-set',
    title: 'How to Read a Permit Drawing Set (Without Being an Architect)',
    type: 'article',
    category: 'Design Writing',
    tags: ['Guide', 'Permit Set', 'Homeowners', 'Drawing Conventions'],
    year: 2025,
    clientOrContext: 'Drawable Journal',
    featured: true,
    status: 'published',
    readTimeMinutes: 6,
    summary:
      'A plain-language tour through cover sheets, sheet numbering, plans, sections and details — so homeowners can review their own drawings with confidence.',
    coverImage: '/assets/articles/dg-art-005/cover.jpg',
    galleryImages: [],
    externalUrl: '',
    body:
      'Start With the Cover Sheet:\nThe cover sheet is the table of contents. It lists every sheet, the code editions used and the project data — lot area, zoning, occupancy and construction type.\n\nUnderstand the Numbering:\nA-series sheets are architectural; S-series are structural. Within each series, lower numbers are general (notes, site) and higher numbers get progressively more detailed.\n\nFollow the Callouts:\n- A circle with a number over a sheet reference points to a detail drawn elsewhere.\n- Section marks show where an imaginary cut is taken through the building, and which way you are looking.\n- Door and window tags link each opening to a schedule.\n\nAsk the Right Questions:\nCheck that rooms are where you expect, ceiling heights are noted, and that anything you discussed (outlets, built-ins, finishes) is actually on paper.',
  },
  {
    id: 'dg-proj-006-townhouse-interior-reconfiguration',
    title: 'Townhouse Interior Reconfiguration — Alexandria, VA',
    type: 'project',
    category: 'Interior Architecture',
    tags: ['Interior', 'Remodel', 'Residential', 'Stair', 'Historic District'],
    year: 2024,
    clientOrContext: 'Private homeowner',
    featured: false,
    status: 'published',
    readTimeMinutes: 4,
    summary:
      'Reworking a narrow 1890s townhouse around a relocated stair to gain a second bathroom and a light-filled study, within historic district guidelines.',
    coverImage: '/assets/projects/dg-proj-006/cover.jpg',
    galleryImages: ['/assets/projects/dg-proj-006/a-201-sections.jpg', '/assets/projects/dg-proj-006/stair-detail.jpg'],
    externalUrl: '',
    body:
      'Context:\nAt just 15 feet wide, every inch of the plan mattered. The original stair cut the house in two and left the rear rooms dark.\n\nDesign Moves:\n- Rotated and relocated the stair to the party wall, freeing the centre of the plan.\n- Added a roof light over the new stair to bring daylight three floors down.\n- Kept all street-facing fabric untouched so the work could be approved administratively.',
  },
  {
    id: 'dg-cs-007-sloped-lot-retaining-strategy',
    title: 'Building on a Slope: Retaining Wall & Grading Strategy for a Garage Addition',
    type: 'case-study',
    category: 'Site & Landscape',
    tags: ['Site Grading', 'Retaining Wall', 'Garage', 'Drainage', 'Residential'],
    year: 2023,
    clientOrContext: 'Design-build contractor',
    featured: true,
    status: 'published',
    readTimeMinutes: 6,
    summary:
      'Balancing cut and fill, drainage and a cantilevered concrete retaining wall to tuck a two-car garage into a steep rear yard without exporting soil off-site.',
    coverImage: '/assets/projects/dg-cs-007/cover.jpg',
    galleryImages: ['/assets/projects/dg-cs-007/grading-plan.jpg', '/assets/projects/dg-cs-007/wall-section.jpg'],
    externalUrl: '',
    body:
      'Problem:\nA nine-foot grade change across the footprint and a tight budget that ruled out hauling soil away.\n\nStrategy:\n- Set the garage slab so that cut volumes roughly matched the fill needed for the new driveway.\n- Designed a cantilevered concrete retaining wall with a perforated drain and clean stone backfill.\n- Graded the yard to direct surface water away from the house and the neighbouring lot.\n\nResult:\nNet soil export was close to zero, and the wall detail has since been reused on two further projects.',
  },
  {
    id: 'dg-art-008-why-sheet-numbering-matters',
    title: 'Why Sheet Numbering Is a Design Decision',
    type: 'article',
    category: 'Design Writing',
    tags: ['Essay', 'Drawing Conventions', 'Documentation', 'Practice'],
    year: 2024,
    clientOrContext: 'Drawable Journal',
    featured: false,
    status: 'published',
    readTimeMinutes: 4,
    summary:
      'A short essay on how consistent numbering, cross-references and sheet order quietly determine how fast a project gets approved and built.',
    coverImage: '/assets/articles/dg-art-008/cover.jpg',
    galleryImages: [],
    externalUrl: '',
    body:
      'Drawings are read far more often than they are drawn. Reviewers, estimators, framers and inspectors each navigate the set looking for one answer.\n\nNumbering is Navigation:\nWhen sheet numbers follow a predictable logic, readers stop hunting and start checking. That saves days in review and hours on site.\n\nOur Convention:\n- General → plans → elevations → sections → details, in every series.\n- Every callout references a sheet that exists, and every detail is called out at least once.\n- Revisions are clouded, numbered and logged on the cover sheet.',
  },
  {
    id: 'dg-proj-009-detached-garage-studio-adu',
    title: 'Detached Garage with Studio Above (ADU) — Fairfax County, VA',
    type: 'project',
    category: 'Residential Architecture',
    tags: ['Garage', 'ADU', 'New Build', 'Wood Framing', 'Residential'],
    year: 2023,
    clientOrContext: 'Private homeowner',
    featured: false,
    status: 'published',
    readTimeMinutes: 3,
    summary:
      'A two-bay detached garage with a 420 sq ft studio apartment above, designed to meet accessory dwelling unit setbacks and height limits.',
    coverImage: '/assets/projects/dg-proj-009/cover.jpg',
    galleryImages: ['/assets/projects/dg-proj-009/elevations.jpg'],
    externalUrl: '',
    body:
      'Scope:\nFull architectural and structural set for a new accessory building.\n\nHighlights:\n- Dormered roof keeps the ridge under the height limit while giving full headroom upstairs.\n- Engineered floor trusses span the garage bays with no interior posts.\n- Separate utility metering and a fire-rated assembly between garage and dwelling unit.',
  },
  {
    id: 'dg-proj-010-cafe-shopfront-renewal',
    title: 'Café Shopfront & Interior Renewal',
    type: 'project',
    category: 'Commercial & Retail',
    tags: ['Commercial', 'Shopfront', 'Interior', 'Hospitality', 'Accessibility'],
    year: 2022,
    clientOrContext: 'Neighbourhood café operator',
    featured: false,
    status: 'published',
    readTimeMinutes: 3,
    summary:
      'A new glazed shopfront, accessible entrance and reorganised counter layout that increased seating by a third in an 850 sq ft unit.',
    coverImage: '/assets/projects/dg-proj-010/cover.jpg',
    galleryImages: [],
    externalUrl: '',
    body:
      'Brief:\nMore seats, a step-free entrance and a counter that could serve a queue without blocking the door.\n\nSolution:\n- Replaced the stepped entrance with a gently sloped threshold and a wider single-leaf door.\n- Moved the counter to the long wall, creating a clear queuing line.\n- Banquette seating along the shopfront added twelve covers.',
  },
  {
    id: 'dg-art-011-as-built-survey-checklist',
    title: 'The As-Built Survey Checklist We Use on Every Project',
    type: 'article',
    category: 'Permit & Code',
    tags: ['Guide', 'Survey', 'Documentation', 'Practice', 'Remodel'],
    year: 2022,
    clientOrContext: 'Drawable Journal',
    featured: false,
    status: 'published',
    readTimeMinutes: 5,
    summary:
      'The measurements, photographs and structural observations we record on site before drawing a single line, and why each one matters later.',
    coverImage: '/assets/articles/dg-art-011/cover.jpg',
    galleryImages: [],
    externalUrl: '',
    body:
      'Before You Measure:\nCollect the plat, any previous permits and the original drawings if they exist. They tell you where to look harder.\n\nOn Site:\n- Overall dimensions, wall thicknesses and floor-to-floor heights on every level.\n- Joist direction, size and spacing wherever they can be seen.\n- Window and door sizes, sill and head heights.\n- Locations of the main panel, water heater, furnace and plumbing stacks.\n- Photos of every elevation and every room, in a consistent order.\n\nBack at the Desk:\nDraw the existing conditions the same day, while questions can still be answered with a quick call.',
  },
  {
    id: 'dg-cs-012-office-to-residential-life-safety',
    title: 'Office-to-Residential Conversion: Solving Egress and Fire Separation',
    type: 'case-study',
    category: 'Permit & Code',
    tags: ['Change of Use', 'Life Safety', 'Egress', 'Fire Separation', 'Commercial'],
    year: 2021,
    clientOrContext: 'Small developer',
    featured: false,
    status: 'published',
    readTimeMinutes: 8,
    summary:
      'Converting a two-storey 1980s office building into four apartments meant re-planning egress, fire separations and sound isolation around the existing structure.',
    coverImage: '/assets/projects/dg-cs-012/cover.jpg',
    galleryImages: ['/assets/projects/dg-cs-012/code-analysis.jpg', '/assets/projects/dg-cs-012/unit-plans.jpg'],
    externalUrl: '',
    body:
      'Starting Point:\nA single open office floor plate with one interior stair and no fire separations.\n\nCode Strategy:\n- Reclassified the building and documented the change of use on a dedicated code analysis sheet.\n- Added an exterior second exit stair so every unit has two means of egress.\n- One-hour fire-rated separations between units, with rated door assemblies and sealed penetrations.\n\nDelivery:\nThe life-safety plan and code analysis were reviewed in a pre-application meeting, which removed two rounds of formal comments.',
  },
  {
    id: 'dg-art-013-designing-for-contractors',
    title: 'Designing for the People Who Build It',
    type: 'article',
    category: 'Design Writing',
    tags: ['Essay', 'Construction', 'Collaboration', 'Practice'],
    year: 2021,
    clientOrContext: 'Drawable Journal',
    featured: false,
    status: 'published',
    readTimeMinutes: 4,
    summary:
      'Notes on drawing for framers, masons and site supervisors: fewer surprises, clearer intent, and details that respect how work is actually sequenced on site.',
    coverImage: '/assets/articles/dg-art-013/cover.jpg',
    galleryImages: [],
    externalUrl: '',
    body:
      'A drawing set is a set of instructions for people with limited time and plenty of experience.\n\nWhat Contractors Value:\n- Dimensions to structure, not just to finishes.\n- One source of truth for each piece of information.\n- Details drawn in the order they will be built.\n\nWhy It Matters:\nEvery question answered on paper is a phone call, a delay or a change order that never happens.',
  },
];

/** Fields shown in the importer template. */
export const importTemplateItem: PortfolioItem = {
  id: 'dg-proj-099-example-entry',
  title: 'Example Project Title — City, State',
  type: 'project',
  category: 'Residential Architecture',
  tags: ['Residential', 'Extension'],
  year: 2026,
  clientOrContext: 'Client or context',
  featured: false,
  status: 'draft',
  readTimeMinutes: 4,
  summary: 'One or two sentences describing the work.',
  coverImage: '/assets/projects/dg-proj-099/cover.jpg',
  galleryImages: ['/assets/projects/dg-proj-099/a01.jpg', '/assets/projects/dg-proj-099/a02.jpg'],
  externalUrl: 'https://drive.google.com/file/d/FILE_ID/view',
  externalLinks: [{ label: 'Full drawing set (PDF)', url: 'https://drive.google.com/file/d/FILE_ID/view' }],
  body: 'Overview:\nParagraph text.\n\nScope:\n- Bullet one\n- Bullet two',
};
