import { connectToDatabase } from '@/lib/mongodb/connection';
import {
  achievementRepository,
  certificationRepository,
  educationRepository,
  experienceRepository,
  interestRepository,
  navigationItemRepository,
  profileRepository,
  projectRepository,
  resumeDocumentRepository,
  siteSettingsRepository,
  skillRepository,
  socialLinkRepository,
} from '@/repositories';
import { adminAuthService } from '@/services/auth-service';
import { V1_PORTFOLIO_SEED_DATA } from './v1-portfolio-data';

export interface SeedResultSummary {
  siteSettingsSeeded: boolean;
  profileSeeded: boolean;
  counts: {
    socialLinks: number;
    navigationItems: number;
    interests: number;
    education: number;
    certifications: number;
    experience: number;
    achievements: number;
    projects: number;
    skills: number;
    resumeDocuments: number;
  };
}

function stripId<T extends { id: string }>(item: T): Omit<T, 'id'> {
  const copy = { ...item };
  delete (copy as Partial<T>).id;
  return copy;
}

/**
 * Idempotently seeds all V1 Tamjid Portfolio entities into MongoDB.
 * Safe to run repeatedly without duplicating or fabricating records.
 */
export async function seedDatabase(options?: {
  uri?: string;
}): Promise<SeedResultSummary> {
  await connectToDatabase({ uri: options?.uri, strict: true });

  await siteSettingsRepository.upsert(
    stripId(V1_PORTFOLIO_SEED_DATA.siteSettings)
  );
  await profileRepository.upsert(stripId(V1_PORTFOLIO_SEED_DATA.profile));

  for (const item of V1_PORTFOLIO_SEED_DATA.socialLinks) {
    await socialLinkRepository.upsertBySeedKey(item.id, stripId(item));
  }

  for (const item of V1_PORTFOLIO_SEED_DATA.navigationItems) {
    await navigationItemRepository.upsertBySeedKey(item.id, stripId(item), {
      slug: item.slug,
    });
  }

  for (const item of V1_PORTFOLIO_SEED_DATA.interests) {
    await interestRepository.upsertBySeedKey(item.id, stripId(item));
  }

  for (const item of V1_PORTFOLIO_SEED_DATA.education) {
    await educationRepository.upsertBySeedKey(item.id, stripId(item));
  }

  for (const item of V1_PORTFOLIO_SEED_DATA.certifications) {
    await certificationRepository.upsertBySeedKey(item.id, stripId(item));
  }

  for (const item of V1_PORTFOLIO_SEED_DATA.experience) {
    await experienceRepository.upsertBySeedKey(item.id, stripId(item));
  }

  for (const item of V1_PORTFOLIO_SEED_DATA.achievements) {
    await achievementRepository.upsertBySeedKey(item.id, stripId(item));
  }

  for (const item of V1_PORTFOLIO_SEED_DATA.projects) {
    await projectRepository.upsertBySeedKey(item.id, stripId(item), {
      slug: item.slug,
    });
  }

  for (const item of V1_PORTFOLIO_SEED_DATA.skills) {
    await skillRepository.upsertBySeedKey(item.id, stripId(item));
  }

  for (const item of V1_PORTFOLIO_SEED_DATA.resumeDocuments) {
    await resumeDocumentRepository.upsertBySeedKey(item.id, stripId(item));
  }

  await adminAuthService.ensureInitialAdminUser();

  return {
    siteSettingsSeeded: true,
    profileSeeded: true,
    counts: {
      socialLinks: V1_PORTFOLIO_SEED_DATA.socialLinks.length,
      navigationItems: V1_PORTFOLIO_SEED_DATA.navigationItems.length,
      interests: V1_PORTFOLIO_SEED_DATA.interests.length,
      education: V1_PORTFOLIO_SEED_DATA.education.length,
      certifications: V1_PORTFOLIO_SEED_DATA.certifications.length,
      experience: V1_PORTFOLIO_SEED_DATA.experience.length,
      achievements: V1_PORTFOLIO_SEED_DATA.achievements.length,
      projects: V1_PORTFOLIO_SEED_DATA.projects.length,
      skills: V1_PORTFOLIO_SEED_DATA.skills.length,
      resumeDocuments: V1_PORTFOLIO_SEED_DATA.resumeDocuments.length,
    },
  };
}
