export type IonIconName =
  | 'chevron-down'
  | 'chevron-forward-outline'
  | 'mail-outline'
  | 'phone-portrait-outline'
  | 'calendar-outline'
  | 'location-outline'
  | 'logo-github'
  | 'logo-linkedin'
  | 'logo-facebook'
  | 'close-outline'
  | 'book-outline'
  | 'eye-outline'
  | 'paper-plane'
  | 'sunny-outline'
  | 'moon-outline'
  | 'code-slash-outline'
  | 'globe-outline'
  | 'hardware-chip-outline'
  | 'terminal-outline'
  | 'layers-outline'
  | 'color-palette-outline'
  | 'rocket-outline'
  | 'git-branch-outline'
  | 'document-text-outline'
  | 'link-outline'
  | 'open-outline'
  | 'information-circle-outline'
  | 'share-social-outline'
  | 'menu-outline'
  | 'trophy-outline'
  | 'ribbon-outline'
  | 'download-outline';

export type PortfolioPageSlug =
  | 'home'
  | 'about'
  | 'education'
  | 'experience'
  | 'portfolio'
  | 'skills'
  | 'resume'
  | 'contact';

export const DEFAULT_SKILL_CATEGORIES: readonly string[] = [
  'Languages and Databases',
  'Frameworks',
  'Tools',
  'CS Fundamentals',
];

export type ResumeDocumentType = 'resume' | 'cover-letter' | 'link';

export type PublicationStatus = 'published' | 'draft';
export type ThemeMode = 'dark' | 'light';

export interface SiteSettingsDTO {
  id: string;
  siteTitle: string;
  siteDescription: string;
  faviconUrl: string;
  faviconPublicId?: string;
  defaultTheme: ThemeMode;
  enableThemeToggle: boolean;
  enableThreeD: boolean;
  mapEmbedUrl: string;
  contactFormTitle: string;
  contactSubmitLabel: string;
  googleScriptWebhookUrl?: string;
  seoKeywords: string[];
  skillCategories?: string[];
  ogImageUrl?: string;
  ogImagePublicId?: string;
}

export interface ProfileDTO {
  id: string;
  fullName: string;
  professionalTitle: string;
  taglineRoles?: string[];
  avatarUrl: string;
  avatarPublicId?: string;
  avatarAlt: string;
  email: string;
  phone: string;
  phoneHref: string;
  birthdayDisplay: string;
  birthdayDateTime: string;
  location: string;
  lastUpdatedDisplay?: string;
  showContactsLabel: string;
  aboutHeading: string;
  aboutParagraphs: string[];
  interestsHeading: string;
  educationHeading: string;
  certificationsHeading: string;
  experienceHeading: string;
  achievementsHeading: string;
  portfolioHeading: string;
  skillsHeading: string;
  resumeHeading: string;
  contactHeading: string;
}

export interface SocialLinkDTO {
  id: string;
  platform: string;
  url: string;
  iconName: IonIconName;
  displayOrder: number;
  visible: boolean;
}

export interface NavigationItemDTO {
  id: string;
  label: string;
  slug: PortfolioPageSlug;
  displayOrder: number;
  visible: boolean;
  isDefault: boolean;
}

export interface InterestDTO {
  id: string;
  title: string;
  iconName: IonIconName;
  iconColor?: string;
  displayOrder: number;
  visible: boolean;
}

export interface EducationDTO {
  id: string;
  institution: string;
  degree?: string;
  department?: string;
  dateRange: string;
  description: string;
  websiteUrl?: string;
  logoUrl?: string;
  logoPublicId?: string;
  displayOrder: number;
  visible: boolean;
}

export interface CertificationDTO {
  id: string;
  title: string;
  issuer: string;
  dateDisplay?: string;
  imageUrl?: string;
  imagePublicId?: string;
  imageAlt?: string;
  verificationUrl?: string;
  displayOrder: number;
  status: PublicationStatus;
}

export interface ExperienceDTO {
  id: string;
  position: string;
  company?: string;
  companyUrl?: string;
  employmentType?: string;
  location?: string;
  dateRange: string;
  isCurrent?: boolean;
  description: string;
  responsibilities?: string[];
  technologies?: string[];
  logoUrl?: string;
  logoPublicId?: string;
  displayOrder: number;
  visible: boolean;
}

export interface SkillDTO {
  id: string;
  name: string;
  category: string;
  percentageValue?: number;
  percentageLabel?: string;
  iconName?: IonIconName | string;
  logoUrl?: string;
  logoPublicId?: string;
  displayOrder: number;
  visible: boolean;
}

export interface AchievementDTO {
  id: string;
  title: string;
  issuer: string;
  dateDisplay: string;
  description: string;
  certificateImageUrl?: string;
  certificatePublicId?: string;
  verificationUrl?: string;
  displayOrder: number;
  status: PublicationStatus;
}

export interface ProjectDTO {
  id: string;
  title: string;
  slug: string;
  category: string;
  filterCategory: string;
  shortDescription?: string;
  fullDescription?: string;
  thumbnailUrl: string;
  thumbnailPublicId?: string;
  thumbnailAlt: string;
  gallery?: string[];
  technologies?: string[];
  liveUrl: string;
  githubUrl?: string;
  featured: boolean;
  displayOrder: number;
  status: PublicationStatus;
}

export interface ResumeDocumentDTO {
  id: string;
  title: string;
  description: string;
  documentType?: ResumeDocumentType;
  content?: string;
  fileUrl: string;
  filePublicId?: string;
  downloadUrl?: string;
  iconName: IonIconName;
  displayOrder: number;
  visible: boolean;
}

export interface ContactMessageDTO {
  id: string;
  fullname: string;
  email: string;
  message: string;
  isRead: boolean;
  ipHash?: string;
  createdAt: string;
}

export interface MediaAssetDTO {
  id: string;
  publicId: string;
  assetId?: string;
  url: string;
  secureUrl: string;
  folder: string;
  resourceType: 'image' | 'video' | 'raw';
  format: string;
  width?: number;
  height?: number;
  bytes: number;
  altText: string;
  createdAt: string;
  referencedBy?: string[];
}

export interface PortfolioDataDTO {
  siteSettings: SiteSettingsDTO;
  profile: ProfileDTO;
  socialLinks: SocialLinkDTO[];
  navigationItems: NavigationItemDTO[];
  interests: InterestDTO[];
  education: EducationDTO[];
  certifications: CertificationDTO[];
  experience: ExperienceDTO[];
  achievements: AchievementDTO[];
  projects: ProjectDTO[];
  projectCategories: string[];
  skills: SkillDTO[];
  resumeDocuments: ResumeDocumentDTO[];
}
