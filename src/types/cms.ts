/* ------------------------------------------------------------------ */
/* Drawable Group CMS — shared types                                   */
/* ------------------------------------------------------------------ */

export const ITEM_TYPES = ['project', 'case-study', 'article'] as const;
export type ItemType = (typeof ITEM_TYPES)[number];

export const ITEM_TYPE_LABELS: Record<ItemType, string> = {
  project: 'Project',
  'case-study': 'Case Study',
  article: 'Article',
};

export const ITEM_STATUSES = ['published', 'draft'] as const;
export type ItemStatus = (typeof ITEM_STATUSES)[number];

export interface ExternalLink {
  label: string;
  url: string;
}

/** A single entry in `portfolioItems/{id}`. */
export interface PortfolioItem {
  id: string;
  title: string;
  type: ItemType;
  category: string;
  tags: string[];
  year: number;
  clientOrContext: string;
  featured: boolean;
  status: ItemStatus;
  readTimeMinutes: number;
  summary: string;
  /** `/assets/...` path or full URL */
  coverImage: string;
  /** `/assets/...` paths or full URLs */
  galleryImages: string[];
  /** Primary external link, e.g. a Google Drive PDF archive */
  externalUrl: string;
  /** Optional additional links */
  externalLinks?: ExternalLink[];
  /** Plain-text narrative. Blank lines = paragraphs, "Heading:" / "## Heading" = subheads, "- " = bullets */
  body: string;
  createdAt?: number;
  updatedAt?: number;
}

export interface LinkItem {
  label: string;
  href: string;
}

export interface MetaPair {
  label: string;
  value: string;
}

export interface Pillar {
  number: string;
  title: string;
  description: string;
}

/** A tappable term in the "What's in your drawing set" strip. */
export interface FrameworkTerm {
  name: string;
  /** Short label shown large, e.g. "A-100" or "Coordinated" */
  value: string;
  description: string;
  /** Example / metric line shown under the description */
  example: string;
}

/** A clickable area on the radial map (score 1–5). */
export interface MapArea {
  name: string;
  description: string;
  score: number;
}

/** A clickable step in the phased roadmap strip (P1–P6 etc.). */
export interface Phase {
  code: string;
  title: string;
  description: string;
}

export interface TypeCard {
  name: string;
  description: string;
  /** Optional link, e.g. /archive?category=… or /archive?tag=… (counts are derived from it) */
  href: string;
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  context: string;
}

export interface ServiceTier {
  name: string;
  tagline: string;
  priceNote: string;
  includes: string[];
  ctaLabel: string;
  highlighted: boolean;
}

export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * The single `siteConfig/main` document.
 * Section fields added in the redesign are merged onto defaults when read,
 * so older documents keep working.
 * Titles may wrap words in *asterisks* to render them in the accent style.
 */
export interface SiteConfig {
  brand: {
    name: string;
    shortName: string;
    tagline: string;
  };
  navigation: LinkItem[];
  hero: {
    eyebrow: string;
    headline: string;
    summary: string;
    primaryCta: LinkItem;
    secondaryCta: LinkItem;
    meta: MetaPair[];
    /** Item ID shown in the hero showcase ('' = latest featured item) */
    showcaseItemId: string;
  };
  thesis: {
    eyebrow: string;
    title: string;
    body: string;
    callout: string;
    cta: LinkItem;
  };
  framework: {
    eyebrow: string;
    title: string;
    intro: string;
    termsTitle: string;
    termsIntro: string;
    terms: FrameworkTerm[];
    mapTitle: string;
    mapIntro: string;
    mapAreas: MapArea[];
    phasesTitle: string;
    phasesIntro: string;
    phases: Phase[];
  };
  typesSection: {
    eyebrow: string;
    title: string;
    intro: string;
    items: TypeCard[];
  };
  process: {
    stats: MetaPair[];
    note: string;
    cta: LinkItem;
  };
  testimonialsSection: {
    eyebrow: string;
    title: string;
    intro: string;
    /** Leave empty to show project highlights from featured items instead */
    items: Testimonial[];
  };
  services: {
    eyebrow: string;
    title: string;
    intro: string;
    tiers: ServiceTier[];
  };
  faq: {
    eyebrow: string;
    title: string;
    items: FaqItem[];
  };
  pillarsSection: {
    eyebrow: string;
    title: string;
    intro: string;
  };
  pillars: Pillar[];
  featuredSection: {
    eyebrow: string;
    title: string;
    intro: string;
    limit: number;
  };
  archiveSection: {
    eyebrow: string;
    title: string;
    intro: string;
  };
  about: {
    eyebrow: string;
    title: string;
    bio: string;
    portraitImage: string;
    stats: MetaPair[];
    /** Location / context tags shown above the story */
    locations: string[];
  };
  contact: {
    eyebrow: string;
    title: string;
    intro: string;
    email: string;
    phone: string;
    location: string;
    availability: string;
    topics: string[];
    successMessage: string;
  };
  footer: {
    note: string;
    copyright: string;
  };
  updatedAt?: number;
}

export const INQUIRY_STATUSES = ['new', 'reviewed', 'archived'] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  new: 'New',
  reviewed: 'Reviewed',
  archived: 'Archived',
};

export interface InquiryInput {
  name: string;
  email: string;
  topic: string;
  message: string;
}

/** A document in `inquiries/{id}`. */
export interface Inquiry extends InquiryInput {
  id: string;
  status: InquiryStatus;
  createdAt: number;
}

/** Where the data currently on screen came from. */
export type DataSource = 'firestore' | 'seed' | 'local';
