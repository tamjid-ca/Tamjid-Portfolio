import { z } from 'zod';
import { stripMongoOperators } from '@/lib/security/sanitize';
import { DEFAULT_SKILL_CATEGORIES } from '@/types/portfolio';

export const ionIconNameSchema = z.enum([
  'chevron-down',
  'chevron-forward-outline',
  'mail-outline',
  'phone-portrait-outline',
  'calendar-outline',
  'location-outline',
  'logo-github',
  'logo-linkedin',
  'logo-facebook',
  'close-outline',
  'book-outline',
  'eye-outline',
  'paper-plane',
  'sunny-outline',
  'moon-outline',
  'code-slash-outline',
  'globe-outline',
  'hardware-chip-outline',
  'terminal-outline',
  'layers-outline',
  'color-palette-outline',
  'rocket-outline',
  'git-branch-outline',
  'document-text-outline',
  'link-outline',
  'open-outline',
  'information-circle-outline',
  'share-social-outline',
  'menu-outline',
  'trophy-outline',
  'ribbon-outline',
  'download-outline',
]);

export const portfolioPageSlugSchema = z.enum([
  'home',
  'about',
  'education',
  'experience',
  'portfolio',
  'skills',
  'resume',
  'contact',
]);

export const publicationStatusSchema = z.enum(['published', 'draft']);

const safeUrlOrPathSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (val) =>
      val === '' ||
      val === '#' ||
      val.startsWith('/') ||
      val.startsWith('http://') ||
      val.startsWith('https://') ||
      val.startsWith('mailto:') ||
      val.startsWith('tel:'),
    {
      message:
        'Must be a valid relative path (/...), anchor (#), or http(s)/mailto/tel URL.',
    }
  );

export const siteSettingsInputSchema = z.object({
  siteTitle: z.string().trim().min(1).max(160),
  siteDescription: z.string().trim().min(1).max(600),
  faviconUrl: safeUrlOrPathSchema,
  faviconPublicId: z.string().trim().max(255).optional(),
  defaultTheme: z.enum(['dark', 'light']).default('dark'),
  enableThemeToggle: z.boolean().default(true),
  enableThreeD: z.boolean().default(true),
  mapEmbedUrl: safeUrlOrPathSchema,
  contactFormTitle: z.string().trim().min(1).max(120),
  contactSubmitLabel: z.string().trim().min(1).max(80),
  googleScriptWebhookUrl: safeUrlOrPathSchema.optional().default(''),
  seoKeywords: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
  skillCategories: z
    .array(z.string().trim().min(1).max(80))
    .max(20)
    .optional()
    .default([...DEFAULT_SKILL_CATEGORIES]),
  ogImageUrl: safeUrlOrPathSchema.optional(),
});

export const profileInputSchema = z.object({
  fullName: z.string().trim().min(1).max(140),
  professionalTitle: z.string().trim().min(1).max(140),
  taglineRoles: z.array(z.string().trim().min(1).max(100)).max(12).optional(),
  avatarUrl: safeUrlOrPathSchema,
  avatarPublicId: z.string().trim().max(255).optional(),
  avatarAlt: z.string().trim().min(1).max(160),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().min(1).max(60),
  phoneHref: safeUrlOrPathSchema,
  birthdayDisplay: z.string().trim().min(1).max(80),
  birthdayDateTime: z.string().trim().min(1).max(40),
  location: z.string().trim().min(1).max(120),
  lastUpdatedDisplay: z.string().trim().max(80).optional().default('November 2026'),
  showContactsLabel: z.string().trim().min(1).max(60).default('Show Contacts'),
  aboutHeading: z.string().trim().min(1).max(100).default('About'),
  aboutParagraphs: z.array(z.string().trim().min(1).max(2000)).min(1).max(15),
  interestsHeading: z.string().trim().min(1).max(100).default('Interests'),
  educationHeading: z.string().trim().min(1).max(100).default('Education'),
  certificationsHeading: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .default('Online Certification'),
  experienceHeading: z.string().trim().min(1).max(100).default('Experience'),
  achievementsHeading: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .default('Competitions & Achievements'),
  portfolioHeading: z.string().trim().min(1).max(100).default('Projects'),
  skillsHeading: z.string().trim().min(1).max(100).default('Skills'),
  resumeHeading: z.string().trim().min(1).max(100).default('Resume & Links'),
  contactHeading: z.string().trim().min(1).max(100).default('Contact'),
});

export const socialLinkInputSchema = z.object({
  platform: z.string().trim().min(1).max(80),
  url: safeUrlOrPathSchema,
  iconName: ionIconNameSchema,
  displayOrder: z.number().int().min(0).default(0),
  visible: z.boolean().default(true),
});

export const navigationItemInputSchema = z.object({
  label: z.string().trim().min(1).max(60),
  slug: portfolioPageSlugSchema,
  displayOrder: z.number().int().min(0).default(0),
  visible: z.boolean().default(true),
  isDefault: z.boolean().default(false),
});

export const interestInputSchema = z.object({
  title: z.string().trim().min(1).max(120),
  iconName: ionIconNameSchema.default('code-slash-outline'),
  iconColor: z.string().trim().max(40).optional(),
  displayOrder: z.number().int().min(0).default(0),
  visible: z.boolean().default(true),
});

export const educationInputSchema = z.object({
  institution: z.string().trim().max(160),
  degree: z.string().trim().max(160).optional(),
  department: z.string().trim().max(160).optional(),
  dateRange: z.string().trim().max(80),
  description: z.string().trim().max(1200),
  websiteUrl: safeUrlOrPathSchema.optional(),
  logoUrl: safeUrlOrPathSchema.optional(),
  logoPublicId: z.string().trim().max(255).optional(),
  displayOrder: z.number().int().min(0).default(0),
  visible: z.boolean().default(true),
});

export const certificationInputSchema = z.object({
  title: z.string().trim().min(1).max(180),
  issuer: z.string().trim().min(1).max(160),
  dateDisplay: z.string().trim().max(80).optional().default(''),
  imageUrl: safeUrlOrPathSchema.optional().default(''),
  imagePublicId: z.string().trim().max(255).optional(),
  imageAlt: z.string().trim().max(160).optional().default(''),
  verificationUrl: safeUrlOrPathSchema.optional(),
  displayOrder: z.number().int().min(0).default(0),
  status: publicationStatusSchema.default('published'),
});

export const experienceInputSchema = z.object({
  position: z.string().trim().min(1).max(160),
  company: z.string().trim().max(160).optional(),
  companyUrl: safeUrlOrPathSchema.optional(),
  employmentType: z.string().trim().max(80).optional(),
  location: z.string().trim().max(120).optional(),
  dateRange: z.string().trim().max(80),
  isCurrent: z.boolean().optional().default(false),
  description: z.string().trim().max(1500).default(''),
  responsibilities: z.array(z.string().trim().max(400)).max(20).optional(),
  technologies: z.array(z.string().trim().max(80)).max(30).optional(),
  logoUrl: safeUrlOrPathSchema.optional(),
  logoPublicId: z.string().trim().max(255).optional(),
  displayOrder: z.number().int().min(0).default(0),
  visible: z.boolean().default(true),
});

export const skillInputSchema = z.object({
  name: z.string().trim().min(1).max(100),
  category: z.string().trim().min(1).max(100),
  percentageValue: z.number().min(0).max(100).optional().default(100),
  percentageLabel: z.string().trim().max(20).optional().default(''),
  iconName: z.union([ionIconNameSchema, z.string().trim().max(80)]).optional(),
  logoUrl: safeUrlOrPathSchema.optional(),
  logoPublicId: z.string().trim().max(255).optional(),
  displayOrder: z.number().int().min(0).default(0),
  visible: z.boolean().default(true),
});

export const achievementInputSchema = z.object({
  title: z.string().trim().min(1).max(180),
  issuer: z.string().trim().min(1).max(160),
  dateDisplay: z.string().trim().min(1).max(80),
  description: z.string().trim().max(1000).default(''),
  certificateImageUrl: safeUrlOrPathSchema.optional(),
  certificatePublicId: z.string().trim().max(255).optional(),
  verificationUrl: safeUrlOrPathSchema.optional(),
  displayOrder: z.number().int().min(0).default(0),
  status: publicationStatusSchema.default('published'),
});

export const projectInputSchema = z.object({
  title: z.string().trim().min(1).max(160),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message: 'Slug must contain lowercase letters, numbers, and hyphens.',
    }),
  category: z.string().trim().min(1).max(80),
  filterCategory: z.string().trim().min(1).max(80),
  shortDescription: z.string().trim().max(400).optional(),
  fullDescription: z.string().trim().max(4000).optional(),
  thumbnailUrl: safeUrlOrPathSchema,
  thumbnailPublicId: z.string().trim().max(255).optional(),
  thumbnailAlt: z.string().trim().min(1).max(160),
  gallery: z.array(safeUrlOrPathSchema).max(15).optional(),
  technologies: z.array(z.string().trim().max(80)).max(30).optional(),
  liveUrl: safeUrlOrPathSchema,
  githubUrl: safeUrlOrPathSchema.optional(),
  featured: z.boolean().default(false),
  displayOrder: z.number().int().min(0).default(0),
  status: publicationStatusSchema.default('published'),
});

const noScriptTag = (val: string) =>
  !/<\s*\/?\s*script\b/i.test(val) && !/javascript\s*:/i.test(val);

export const resumeDocumentTypeSchema = z.enum([
  'resume',
  'cover-letter',
  'link',
]);

export const resumeDocumentBaseSchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(400),
  documentType: resumeDocumentTypeSchema.optional().default('link'),
  content: z
    .string()
    .trim()
    .max(10000)
    .refine(noScriptTag, 'Invalid characters in document content.')
    .optional(),
  fileUrl: safeUrlOrPathSchema.optional().default(''),
  filePublicId: z.string().trim().max(255).optional(),
  downloadUrl: safeUrlOrPathSchema.optional(),
  iconName: ionIconNameSchema.default('document-text-outline'),
  displayOrder: z.number().int().min(0).default(0),
  visible: z.boolean().default(true),
});

export const resumeDocumentUpdateSchema = resumeDocumentBaseSchema.partial();

export const resumeDocumentInputSchema = resumeDocumentBaseSchema.refine(
  (data) =>
    (typeof data.fileUrl === 'string' && data.fileUrl.trim().length > 0) ||
    (typeof data.content === 'string' && data.content.trim().length > 0),
  {
    message: 'Either a file URL or document content must be provided.',
    path: ['fileUrl'],
  }
);

export const contactMessageInputSchema = z.object({
  fullname: z
    .string()
    .trim()
    .min(1, 'Full name is required.')
    .max(140)
    .refine(noScriptTag, 'Invalid characters in full name.'),
  email: z.string().trim().email('Valid email address is required.').max(200),
  message: z
    .string()
    .trim()
    .min(1, 'Message is required.')
    .max(4000)
    .refine(noScriptTag, 'Invalid characters in message.'),
});

export const mediaAssetInputSchema = z.object({
  publicId: z.string().trim().min(1).max(255),
  assetId: z.string().trim().max(120).optional(),
  url: safeUrlOrPathSchema,
  secureUrl: safeUrlOrPathSchema,
  folder: z.string().trim().min(1).max(180).default('tamjid-portfolio'),
  resourceType: z.enum(['image', 'video', 'raw']).default('image'),
  format: z.string().trim().min(1).max(40),
  width: z.number().int().nonnegative().optional(),
  height: z.number().int().nonnegative().optional(),
  bytes: z.number().int().nonnegative(),
  altText: z.string().trim().max(200).default(''),
});

export const reorderItemsInputSchema = z.object({
  orderedIds: z.array(z.string().trim().min(1).max(100)).min(1).max(200),
});

export type SiteSettingsInput = z.infer<typeof siteSettingsInputSchema>;
export type ProfileInput = z.infer<typeof profileInputSchema>;
export type SocialLinkInput = z.infer<typeof socialLinkInputSchema>;
export type NavigationItemInput = z.infer<typeof navigationItemInputSchema>;
export type InterestInput = z.infer<typeof interestInputSchema>;
export type EducationInput = z.infer<typeof educationInputSchema>;
export type CertificationInput = z.infer<typeof certificationInputSchema>;
export type ExperienceInput = z.infer<typeof experienceInputSchema>;
export type SkillInput = z.infer<typeof skillInputSchema>;
export type AchievementInput = z.infer<typeof achievementInputSchema>;
export type ProjectInput = z.infer<typeof projectInputSchema>;
export type ResumeDocumentInput = z.infer<typeof resumeDocumentInputSchema>;
export type ContactMessageInput = z.infer<typeof contactMessageInputSchema>;
export type MediaAssetInput = z.infer<typeof mediaAssetInputSchema>;

/**
 * Strips any MongoDB operator keys (`$`, `.`) from `rawInput` and parses it
 * against the supplied Zod schema.
 */
export function validateAndSanitize<TSchema extends z.ZodTypeAny>(
  schema: TSchema,
  rawInput: unknown
): z.output<TSchema> {
  const sanitized = stripMongoOperators(rawInput);
  return schema.parse(sanitized);
}
