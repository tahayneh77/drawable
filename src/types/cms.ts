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

/** The single `siteConfig/main` document. */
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
