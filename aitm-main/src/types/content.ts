export type ApprovedBg = 'white' | 'off-white' | 'navy' | 'deep-navy' | 'orange';
export type ApprovedMotif = 'none' | 'wave' | 'diagonal-slash' | 'orange-hatch';

export type SectionType =
  | 'hero'
  | 'page-banner'
  | 'trust-strip'
  | 'about-snapshot'
  | 'what-we-do'
  | 'latest-news'
  | 'partners-marquee'
  | 'why-aitm'
  | 'testimonials'
  | 'documents'
  | 'cta-band'
  | 'text-image'
  | 'cards-grid'
  | 'stats-strip'
  | 'image-gallery'
  | 'faq'
  | 'logo-strip'
  | 'timeline'
  | 'mission-vision'
  | 'core-values'
  | 'positioning'
  | 'industry-verticals'
  | 'india-reach'
  | 'leadership'
  | 'apprenticeship-tabs'
  | 'apprenticeship-process'
  | 'apprenticeship-benefits'
  | 'skill-programs'
  | 'training-centers'
  | 'csr-projects'
  | 'gallery-showcase'
  | 'contact-hub'
  | 'rich-text';

export interface ImageField {
  url: string;
  alt: string;
}

export interface ButtonField {
  label: string;
  link: string;
  variant?: 'primary' | 'secondary' | 'outline-white';
}

export interface CardItem {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  link?: string;
  linkLabel?: string;
  icon?: string;
  image?: ImageField;
  points?: string[];
  metric?: string;
}

export interface PageSection {
  id: string;
  type: SectionType;
  visible: boolean;
  label?: string;
  heading?: string;
  headingAccent?: string;
  subheading?: string;
  paragraphs?: string[];
  bullets?: string[];
  buttons?: ButtonField[];
  image?: ImageField;
  background: ApprovedBg;
  motif: ApprovedMotif;
  cards?: CardItem[];
  documentIds?: string[];
  partnerTypes?: PartnerType[];
  galleryCategory?: string;
  richHtml?: string;
  adminHint?: string;
}

export interface PageSeo {
  title: string;
  description: string;
  ogImage?: string;
}

export interface PageConfig {
  id: string;
  slug: string;
  name: string;
  seo: PageSeo;
  sections: PageSection[];
}

export interface NavItem {
  id: string;
  label: string;
  path: string;
  visible: boolean;
}

export interface FooterLink {
  id: string;
  label: string;
  path: string;
}

export interface SocialLink {
  id: string;
  platform: 'facebook' | 'linkedin' | 'instagram' | 'youtube' | 'twitter';
  url: string;
  visible: boolean;
}

export interface SiteSettings {
  orgName: string;
  shortName: string;
  logoNormal: ImageField;
  logoReversed: ImageField;
  logoSubline: string;
  showLogoSubline: boolean;
  faviconUrl: string;
  primaryTagline: string;
  secondaryTagline: string;
  topBarLabel: string;
  phone: string;
  email: string;
  hours: string;
  whatsappNumber: string;
  enquireButtonLabel: string;
  enquireButtonLink: string;
  navItems: NavItem[];
  footerAbout: string;
  footerQuickLinks: FooterLink[];
  footerBadges: string[];
  copyright: string;
  socialLinks: SocialLink[];
  seoDefaults: PageSeo;
  /**
   * Stored as a SHA-256 hex digest of the 8-digit admin PIN.
   * SECURITY NOTE: For production security, migrate admin authentication
   * to Firebase Authentication + Firestore Security Rules instead of a client PIN hash.
   */
  accessCodeHash: string;
  brandAnchorLines: string[];
  brandPositioning: string;
  coreValues: { id: string; title: string; description: string }[];
  missionText: string;
  visionText: string;
  brandBookMission: string;
  brandBookVision: string;
}

export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  ctaLabel: string;
  ctaLink: string;
  image: ImageField;
  visible: boolean;
}

export interface StatItem {
  id: string;
  number: number;
  displayFormat?: 'indian' | 'standard';
  suffix: string;
  label: string;
  icon: string;
  visible: boolean;
}

export type NewsCategory = 'News' | 'New Program' | 'Batch Open' | 'Event' | 'Job Fair' | 'Workshop' | 'Achievement';

export interface NewsItem {
  id: string;
  title: string;
  slug: string;
  category: NewsCategory;
  date: string;
  location?: string;
  summary: string;
  content: string;
  coverImage: ImageField;
  extraImages: ImageField[];
  showInTicker: boolean;
  featuredOnHome: boolean;
  expiryDate?: string;
  published: boolean;
  needsUpdate?: boolean;
  metaHighlights?: string[];
}

export interface ProgramItem {
  id: string;
  name: string;
  slug: string;
  sector: string;
  duration: string;
  eligibility: string;
  certification: string;
  feeStipend: string;
  linkedScheme: string;
  summary: string;
  description: string;
  coverImage: ImageField;
  galleryImages: ImageField[];
  modules: string[];
  outcomes: string[];
  visible: boolean;
}

export interface ApprenticeshipScheme {
  id: string;
  anchor: string;
  code: string;
  name: string;
  shortDescription: string;
  overview: string;
  logo: ImageField;
  highlights: string[];
  eligibility: string;
  duration: string;
  stipendInfo: string;
  candidateBenefits: string[];
  employerBenefits: string[];
  visible: boolean;
}

export interface CsrProject {
  id: string;
  slug: string;
  title: string;
  description: string;
  fullContent: string;
  location: string;
  date: string;
  beneficiaries: string;
  partnerOrg: string;
  coverImage: ImageField;
  galleryImages: ImageField[];
  visible: boolean;
}

export interface GalleryItem {
  id: string;
  url: string;
  alt: string;
  caption: string;
  category: string;
  albumId?: string;
  eventName?: string;
  date?: string;
  visible: boolean;
}

export interface GalleryAlbum {
  id: string;
  title: string;
  description: string;
  coverImage: ImageField;
  date?: string;
  visible: boolean;
}

export type PartnerType = 'Industry' | 'Government' | 'Certification' | 'CSR';

export interface PartnerItem {
  id: string;
  name: string;
  logo: ImageField;
  website: string;
  type: PartnerType;
  visible: boolean;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  company: string;
  quote: string;
  photo: ImageField;
  visible: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  designation: string;
  bio: string;
  photo: ImageField;
  visible: boolean;
}

export interface TimelineItem {
  id: string;
  year: string;
  title: string;
  description: string;
  image?: ImageField;
  visible: boolean;
}

export interface IndustryVertical {
  id: string;
  name: string;
  trainedCount: string;
  icon: string;
  visible: boolean;
}

export interface IndiaStateReach {
  id: string;
  state: string;
  centersCount: number;
  candidatesTrained: string;
  cities: string[];
  mapX: number; // percentage coordinate on SVG map
  mapY: number;
  visible: boolean;
}

export interface DocumentItem {
  id: string;
  title: string;
  category: string;
  fileType: 'PDF' | 'JPEG' | 'PNG';
  fileSize: string;
  description: string;
  url: string;
  thumbnail?: ImageField;
  visible: boolean;
}

export interface OfficeLocation {
  id: string;
  name: string;
  isHeadOffice: boolean;
  address: string;
  phones: string[];
  emails: string[];
  hours: string;
  gpsUrl: string;
  mapEmbedUrl: string;
  visible: boolean;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  visible: boolean;
}

export type EnquiryType =
  | 'Apprenticeship'
  | 'Skill Development'
  | 'CSR'
  | 'Corporate Partnership'
  | 'Other';

export interface EnquiryItem {
  id: string;
  full_name: string;
  email: string;
  mobile_number: string;
  city?: string;
  subject: string;
  enquiry_type: EnquiryType;
  message: string;
  sourcePage: string;
  createdAt: string;
  read: boolean;
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  alt: string;
  uploadedAt: string;
}

export interface ActivityLogItem {
  id: string;
  action: string;
  timestamp: string;
  section: string;
}

export interface VerificationFlag {
  id: string;
  topic: string;
  detail: string;
  resolved: boolean;
}

export interface SiteContent {
  version: number;
  updatedAt: string;
  settings: SiteSettings;
  pages: Record<string, PageConfig>;
  heroSlides: HeroSlide[];
  stats: StatItem[];
  news: NewsItem[];
  programs: ProgramItem[];
  apprenticeshipSchemes: ApprenticeshipScheme[];
  apprenticeshipBenefits: string[];
  apprenticeshipProcessSteps: { id: string; step: string; title: string; description: string }[];
  csrProjects: CsrProject[];
  gallery: GalleryItem[];
  galleryCategories: string[];
  galleryAlbums: GalleryAlbum[];
  partners: PartnerItem[];
  testimonials: TestimonialItem[];
  team: TeamMember[];
  timeline: TimelineItem[];
  industryVerticals: IndustryVertical[];
  indiaReachTotalLabel: string;
  indiaReach: IndiaStateReach[];
  documents: DocumentItem[];
  offices: OfficeLocation[];
  faqs: FaqItem[];
  enquiries: EnquiryItem[];
  mediaLibrary: MediaAsset[];
  activityLog: ActivityLogItem[];
  verificationFlags: VerificationFlag[];
}
