import { connectToDatabase } from '@/lib/mongodb/connection';
import {
  PORTFOLIO_CACHE_TAGS,
  revalidatePortfolioCache,
} from '@/lib/cache/revalidate';
import {
  achievementInputSchema,
  certificationInputSchema,
  educationInputSchema,
  experienceInputSchema,
  interestInputSchema,
  mediaAssetInputSchema,
  navigationItemInputSchema,
  profileInputSchema,
  projectInputSchema,
  reorderItemsInputSchema,
  resumeDocumentInputSchema,
  resumeDocumentUpdateSchema,
  siteSettingsInputSchema,
  skillInputSchema,
  socialLinkInputSchema,
  validateAndSanitize,
} from '@/lib/validation/portfolio-schemas';
import {
  achievementRepository,
  certificationRepository,
  educationRepository,
  experienceRepository,
  interestRepository,
  mediaAssetRepository,
  navigationItemRepository,
  profileRepository,
  projectRepository,
  resumeDocumentRepository,
  siteSettingsRepository,
  skillRepository,
  socialLinkRepository,
} from '@/repositories';
import { V1_PORTFOLIO_SEED_DATA } from '@/seed/v1-portfolio-data';
import {
  DEFAULT_SKILL_CATEGORIES,
  type AchievementDTO,
  type CertificationDTO,
  type EducationDTO,
  type ExperienceDTO,
  type InterestDTO,
  type MediaAssetDTO,
  type NavigationItemDTO,
  type PortfolioDataDTO,
  type PortfolioPageSlug,
  type ProfileDTO,
  type ProjectDTO,
  type ResumeDocumentDTO,
  type SiteSettingsDTO,
  type SkillDTO,
  type SocialLinkDTO,
} from '@/types/portfolio';

export class MediaAssetInUseError extends Error {
  public readonly references: string[];

  constructor(publicId: string, references: string[]) {
    super(
      `Cannot delete media asset "${publicId}" because it is still referenced by: ${references.join(', ')}`
    );
    this.name = 'MediaAssetInUseError';
    this.references = references;
  }
}

export const CANONICAL_PAGE_SLUGS = [
  'home',
  'about',
  'education',
  'experience',
  'portfolio',
  'skills',
  'resume',
  'contact',
] as const satisfies readonly PortfolioPageSlug[];

const CANONICAL_PAGE_SLUG_SET = new Set<string>(CANONICAL_PAGE_SLUGS);

export function filterCanonicalNavigationItems(
  items: NavigationItemDTO[]
): NavigationItemDTO[] {
  return items.filter(
    (item) =>
      typeof item.slug === 'string' &&
      item.slug.trim().toLowerCase() !== 'blog' &&
      CANONICAL_PAGE_SLUG_SET.has(item.slug)
  );
}

function normalizeSiteSettings(
  siteSettings: SiteSettingsDTO | null,
  fallbackSettings: SiteSettingsDTO
): SiteSettingsDTO {
  if (!siteSettings) {
    return fallbackSettings;
  }

  const skillCategories =
    Array.isArray(siteSettings.skillCategories) &&
    siteSettings.skillCategories.length > 0
      ? siteSettings.skillCategories
      : [...DEFAULT_SKILL_CATEGORIES];

  return {
    ...fallbackSettings,
    ...siteSettings,
    skillCategories,
  };
}

const CANONICAL_V1_CATEGORIES = [
  'All',
  'Web design',
  'Applications',
  'Web development',
];

export function deriveProjectCategories(projects: ProjectDTO[]): string[] {
  const seen = new Set<string>(['all']);
  const result: string[] = ['All'];

  for (const canonical of CANONICAL_V1_CATEGORIES.slice(1)) {
    const lower = canonical.toLowerCase();
    if (
      projects.some(
        (p) =>
          p.filterCategory.toLowerCase() === lower ||
          p.category.toLowerCase() === lower
      )
    ) {
      seen.add(lower);
      result.push(canonical);
    }
  }

  for (const project of projects) {
    const label = project.category.trim();
    const lower = label.toLowerCase();
    if (label && !seen.has(lower)) {
      seen.add(lower);
      result.push(label);
    }
  }

  return result.length > 1 ? result : [...CANONICAL_V1_CATEGORIES];
}

export function cloneSeedPortfolioData(): PortfolioDataDTO {
  return JSON.parse(JSON.stringify(V1_PORTFOLIO_SEED_DATA)) as PortfolioDataDTO;
}

export const portfolioService = {
  async getPublicPortfolioData(): Promise<PortfolioDataDTO> {
    const conn = await connectToDatabase({ strict: false });
    if (!conn) {
      return cloneSeedPortfolioData();
    }

    try {
      const [
        siteSettings,
        profile,
        socialLinks,
        navigationItems,
        interests,
        education,
        certifications,
        experience,
        achievements,
        projects,
        skills,
        resumeDocuments,
      ] = await Promise.all([
        siteSettingsRepository.get(),
        profileRepository.get(),
        socialLinkRepository.findPublic(),
        navigationItemRepository.findPublic(),
        interestRepository.findPublic(),
        educationRepository.findPublic(),
        certificationRepository.findPublic(),
        experienceRepository.findPublic(),
        achievementRepository.findPublic(),
        projectRepository.findPublic(),
        skillRepository.findPublic(),
        resumeDocumentRepository.findPublic(),
      ]);

      if (!siteSettings || !profile) {
        return cloneSeedPortfolioData();
      }

      const fallback = cloneSeedPortfolioData();
      const filteredNavItems = filterCanonicalNavigationItems(navigationItems);

      return {
        siteSettings: normalizeSiteSettings(
          siteSettings,
          fallback.siteSettings
        ),
        profile: {
          ...fallback.profile,
          ...profile,
        },
        socialLinks,
        navigationItems:
          filteredNavItems.length > 0
            ? filteredNavItems
            : filterCanonicalNavigationItems(fallback.navigationItems),
        interests,
        education,
        certifications,
        experience,
        achievements,
        projects,
        projectCategories: deriveProjectCategories(projects),
        skills,
        resumeDocuments,
      };
    } catch {
      return cloneSeedPortfolioData();
    }
  },

  async getAdminPortfolioData(): Promise<PortfolioDataDTO> {
    const conn = await connectToDatabase({ strict: false });
    if (!conn) {
      return cloneSeedPortfolioData();
    }

    const [
      siteSettings,
      profile,
      socialLinks,
      navigationItems,
      interests,
      education,
      certifications,
      experience,
      achievements,
      projects,
      skills,
      resumeDocuments,
    ] = await Promise.all([
      siteSettingsRepository.get(),
      profileRepository.get(),
      socialLinkRepository.findAll(),
      navigationItemRepository.findAll(),
      interestRepository.findAll(),
      educationRepository.findAll(),
      certificationRepository.findAll(),
      experienceRepository.findAll(),
      achievementRepository.findAll(),
      projectRepository.findAll(),
      skillRepository.findAll(),
      resumeDocumentRepository.findAll(),
    ]);

    const fallback = cloneSeedPortfolioData();
    const filteredNavItems = filterCanonicalNavigationItems(navigationItems);

    return {
      siteSettings: normalizeSiteSettings(siteSettings, fallback.siteSettings),
      profile: profile
        ? {
            ...fallback.profile,
            ...profile,
          }
        : fallback.profile,
      socialLinks,
      navigationItems:
        filteredNavItems.length > 0
          ? filteredNavItems
          : filterCanonicalNavigationItems(fallback.navigationItems),
      interests,
      education,
      certifications,
      experience,
      achievements,
      projects,
      projectCategories: deriveProjectCategories(projects),
      skills,
      resumeDocuments,
    };
  },

  async updateSiteSettings(rawInput: unknown): Promise<SiteSettingsDTO> {
    const validated = validateAndSanitize(siteSettingsInputSchema, rawInput);
    const updated = await siteSettingsRepository.upsert(validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.SETTINGS]);
    return updated;
  },

  async updateProfile(rawInput: unknown): Promise<ProfileDTO> {
    const validated = validateAndSanitize(profileInputSchema, rawInput);
    const updated = await profileRepository.upsert(validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.PROFILE]);
    return updated;
  },

  async createSocialLink(rawInput: unknown): Promise<SocialLinkDTO> {
    const validated = validateAndSanitize(socialLinkInputSchema, rawInput);
    const created = await socialLinkRepository.create(validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.PROFILE]);
    return created;
  },

  async updateSocialLink(
    id: string,
    rawInput: unknown
  ): Promise<SocialLinkDTO | null> {
    const validated = validateAndSanitize(
      socialLinkInputSchema.partial(),
      rawInput
    );
    const updated = await socialLinkRepository.updateById(id, validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.PROFILE]);
    return updated;
  },

  async deleteSocialLink(id: string): Promise<boolean> {
    const deleted = await socialLinkRepository.deleteById(id);
    if (deleted) {
      revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.PROFILE]);
    }
    return deleted;
  },

  async createNavigationItem(rawInput: unknown): Promise<NavigationItemDTO> {
    const validated = validateAndSanitize(navigationItemInputSchema, rawInput);
    const created = await navigationItemRepository.create(validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.SETTINGS]);
    return created;
  },

  async updateNavigationItem(
    id: string,
    rawInput: unknown
  ): Promise<NavigationItemDTO | null> {
    const validated = validateAndSanitize(
      navigationItemInputSchema.partial(),
      rawInput
    );
    const updated = await navigationItemRepository.updateById(id, validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.SETTINGS]);
    return updated;
  },

  async deleteNavigationItem(id: string): Promise<boolean> {
    const deleted = await navigationItemRepository.deleteById(id);
    if (deleted) {
      revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.SETTINGS]);
    }
    return deleted;
  },

  async createInterest(rawInput: unknown): Promise<InterestDTO> {
    const validated = validateAndSanitize(interestInputSchema, rawInput);
    const created = await interestRepository.create(validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.ABOUT]);
    return created;
  },

  async updateInterest(
    id: string,
    rawInput: unknown
  ): Promise<InterestDTO | null> {
    const validated = validateAndSanitize(
      interestInputSchema.partial(),
      rawInput
    );
    const updated = await interestRepository.updateById(id, validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.ABOUT]);
    return updated;
  },

  async deleteInterest(id: string): Promise<boolean> {
    const deleted = await interestRepository.deleteById(id);
    if (deleted) {
      revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.ABOUT]);
    }
    return deleted;
  },

  async createEducation(rawInput: unknown): Promise<EducationDTO> {
    const validated = validateAndSanitize(educationInputSchema, rawInput);
    const created = await educationRepository.create(validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.EDUCATION]);
    return created;
  },

  async updateEducation(
    id: string,
    rawInput: unknown
  ): Promise<EducationDTO | null> {
    const validated = validateAndSanitize(
      educationInputSchema.partial(),
      rawInput
    );
    const updated = await educationRepository.updateById(id, validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.EDUCATION]);
    return updated;
  },

  async deleteEducation(id: string): Promise<boolean> {
    const deleted = await educationRepository.deleteById(id);
    if (deleted) {
      revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.EDUCATION]);
    }
    return deleted;
  },

  async createCertification(rawInput: unknown): Promise<CertificationDTO> {
    const validated = validateAndSanitize(certificationInputSchema, rawInput);
    const created = await certificationRepository.create(validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.EDUCATION]);
    return created;
  },

  async updateCertification(
    id: string,
    rawInput: unknown
  ): Promise<CertificationDTO | null> {
    const validated = validateAndSanitize(
      certificationInputSchema.partial(),
      rawInput
    );
    const updated = await certificationRepository.updateById(id, validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.EDUCATION]);
    return updated;
  },

  async deleteCertification(id: string): Promise<boolean> {
    const deleted = await certificationRepository.deleteById(id);
    if (deleted) {
      revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.EDUCATION]);
    }
    return deleted;
  },

  async createExperience(rawInput: unknown): Promise<ExperienceDTO> {
    const validated = validateAndSanitize(experienceInputSchema, rawInput);
    const created = await experienceRepository.create(validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.EXPERIENCE]);
    return created;
  },

  async updateExperience(
    id: string,
    rawInput: unknown
  ): Promise<ExperienceDTO | null> {
    const validated = validateAndSanitize(
      experienceInputSchema.partial(),
      rawInput
    );
    const updated = await experienceRepository.updateById(id, validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.EXPERIENCE]);
    return updated;
  },

  async deleteExperience(id: string): Promise<boolean> {
    const deleted = await experienceRepository.deleteById(id);
    if (deleted) {
      revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.EXPERIENCE]);
    }
    return deleted;
  },

  async createSkill(rawInput: unknown): Promise<SkillDTO> {
    const validated = validateAndSanitize(skillInputSchema, rawInput);
    const created = await skillRepository.create(validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.SKILLS]);
    return created;
  },

  async updateSkill(id: string, rawInput: unknown): Promise<SkillDTO | null> {
    const validated = validateAndSanitize(skillInputSchema.partial(), rawInput);
    const updated = await skillRepository.updateById(id, validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.SKILLS]);
    return updated;
  },

  async deleteSkill(id: string): Promise<boolean> {
    const deleted = await skillRepository.deleteById(id);
    if (deleted) {
      revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.SKILLS]);
    }
    return deleted;
  },

  async createAchievement(rawInput: unknown): Promise<AchievementDTO> {
    const validated = validateAndSanitize(achievementInputSchema, rawInput);
    const created = await achievementRepository.create(validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.EXPERIENCE]);
    return created;
  },

  async updateAchievement(
    id: string,
    rawInput: unknown
  ): Promise<AchievementDTO | null> {
    const validated = validateAndSanitize(
      achievementInputSchema.partial(),
      rawInput
    );
    const updated = await achievementRepository.updateById(id, validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.EXPERIENCE]);
    return updated;
  },

  async deleteAchievement(id: string): Promise<boolean> {
    const deleted = await achievementRepository.deleteById(id);
    if (deleted) {
      revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.EXPERIENCE]);
    }
    return deleted;
  },

  async createProject(rawInput: unknown): Promise<ProjectDTO> {
    const validated = validateAndSanitize(projectInputSchema, rawInput);
    const created = await projectRepository.create({
      ...validated,
      filterCategory: validated.filterCategory.toLowerCase(),
    });
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.PROJECTS]);
    return created;
  },

  async updateProject(
    id: string,
    rawInput: unknown
  ): Promise<ProjectDTO | null> {
    const validated = validateAndSanitize(
      projectInputSchema.partial(),
      rawInput
    );
    if (validated.filterCategory) {
      validated.filterCategory = validated.filterCategory.toLowerCase();
    }
    const updated = await projectRepository.updateById(id, validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.PROJECTS]);
    return updated;
  },

  async deleteProject(id: string): Promise<boolean> {
    const deleted = await projectRepository.deleteById(id);
    if (deleted) {
      revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.PROJECTS]);
    }
    return deleted;
  },

  async reorderProjects(rawInput: unknown): Promise<void> {
    const { orderedIds } = validateAndSanitize(
      reorderItemsInputSchema,
      rawInput
    );
    await projectRepository.reorder(orderedIds);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.PROJECTS]);
  },

  async createResumeDocument(rawInput: unknown): Promise<ResumeDocumentDTO> {
    const validated = validateAndSanitize(resumeDocumentInputSchema, rawInput);
    const created = await resumeDocumentRepository.create(validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.RESUME]);
    return created;
  },

  async updateResumeDocument(
    id: string,
    rawInput: unknown
  ): Promise<ResumeDocumentDTO | null> {
    const validated = validateAndSanitize(resumeDocumentUpdateSchema, rawInput);
    const updated = await resumeDocumentRepository.updateById(id, validated);
    revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.RESUME]);
    return updated;
  },

  async deleteResumeDocument(id: string): Promise<boolean> {
    const deleted = await resumeDocumentRepository.deleteById(id);
    if (deleted) {
      revalidatePortfolioCache([PORTFOLIO_CACHE_TAGS.RESUME]);
    }
    return deleted;
  },

  async reorderCollection(
    collection:
      | 'socialLinks'
      | 'navigationItems'
      | 'interests'
      | 'education'
      | 'certifications'
      | 'experience'
      | 'skills'
      | 'achievements'
      | 'projects'
      | 'resumeDocuments',
    rawInput: unknown
  ): Promise<void> {
    const { orderedIds } = validateAndSanitize(
      reorderItemsInputSchema,
      rawInput
    );
    const repoMap = {
      socialLinks: socialLinkRepository,
      navigationItems: navigationItemRepository,
      interests: interestRepository,
      education: educationRepository,
      certifications: certificationRepository,
      experience: experienceRepository,
      skills: skillRepository,
      achievements: achievementRepository,
      projects: projectRepository,
      resumeDocuments: resumeDocumentRepository,
    } as const;

    await repoMap[collection].reorder(orderedIds);
    revalidatePortfolioCache();
  },

  async registerMediaAsset(rawInput: unknown): Promise<MediaAssetDTO> {
    const validated = validateAndSanitize(mediaAssetInputSchema, rawInput);
    return mediaAssetRepository.upsertByPublicId(validated);
  },

  async deleteMediaAssetSafely(publicId: string): Promise<boolean> {
    const cleanedId = publicId.trim();
    if (!cleanedId) {
      return false;
    }
    const references =
      await mediaAssetRepository.findAssetReferences(cleanedId);
    if (references.length > 0) {
      throw new MediaAssetInUseError(cleanedId, references);
    }
    return mediaAssetRepository.deleteByPublicId(cleanedId);
  },
};
