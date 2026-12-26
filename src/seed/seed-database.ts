import mongoose, { type Model } from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb/connection';
import {
  AchievementModel,
  CertificationModel,
  EducationModel,
  ExperienceModel,
  InterestModel,
  NavigationItemModel,
  ProjectModel,
  ResumeDocumentModel,
  SkillModel,
  SocialLinkModel,
} from '@/models';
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
  type OrderedCollectionRepository,
} from '@/repositories';
import { adminAuthService } from '@/services/auth-service';
import { CANONICAL_PAGE_SLUGS } from '@/services/portfolio-service';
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

const OBSOLETE_COLLECTIONS = [
  'blogposts',
  'services',
  'testimonials',
  'clientlogos',
] as const;

const LEGACY_PRE_SEEDKEY_SKILL_CATEGORIES = new Set<string>([
  'Programming',
  'Web',
  'CMS',
  'Languages & Programming',
  'Web & Frameworks',
  'Tools & Platforms',
]);

const LEGACY_PRE_SEEDKEY_SKILL_NAMES = new Set<string>([
  'Python',
  'Java',
  'C',
  'C++',
  'C / C++',
  'HTML',
  'CSS',
  'HTML & CSS',
  'JavaScript',
  'Dart',
  'Flutter',
  'Dart & Flutter',
  'WordPress',
  'Git',
  'GitHub',
  'Git & GitHub',
]);

function isLegacyPreSeedKeySkill(doc: Record<string, unknown>): boolean {
  const hasSeedKey =
    typeof doc.seedKey === 'string' && doc.seedKey.trim().length > 0;
  if (hasSeedKey) {
    return false;
  }

  const category = typeof doc.category === 'string' ? doc.category.trim() : '';
  const name = typeof doc.name === 'string' ? doc.name.trim() : '';

  return (
    LEGACY_PRE_SEEDKEY_SKILL_CATEGORIES.has(category) &&
    LEGACY_PRE_SEEDKEY_SKILL_NAMES.has(name)
  );
}

function stripId<T extends { id: string }>(item: T): Omit<T, 'id'> {
  const copy = { ...item };
  delete (copy as Partial<T>).id;
  return copy;
}

/**
 * Safely drops obsolete collections removed in Portfolio V2 if they exist.
 */
async function dropObsoleteCollections(): Promise<void> {
  const db = mongoose.connection?.db;
  if (!db || typeof db.listCollections !== 'function') {
    return;
  }

  const collections = await db.listCollections().toArray();
  const existingNames = new Set(collections.map((c) => c.name));

  for (const collectionName of OBSOLETE_COLLECTIONS) {
    if (!existingNames.has(collectionName)) {
      continue;
    }

    try {
      await db.dropCollection(collectionName);
    } catch (error) {
      const mongoErr = error as { code?: number; codeName?: string };
      if (mongoErr?.code !== 26 && mongoErr?.codeName !== 'NamespaceNotFound') {
        throw error;
      }
    }
  }
}

/**
 * Deletes any NavigationItem document with slug `'blog'` or outside CANONICAL_PAGE_SLUGS.
 */
async function purgeInvalidNavigationItems(): Promise<void> {
  const canonicalSet = new Set<string>(CANONICAL_PAGE_SLUGS);
  const existingNavItems = await NavigationItemModel.find({}).lean<
    Array<{ _id: unknown; slug?: unknown }>
  >();

  const invalidIds = existingNavItems
    .filter(
      (item) =>
        typeof item.slug !== 'string' ||
        item.slug.trim().toLowerCase() === 'blog' ||
        !canonicalSet.has(item.slug)
    )
    .map((item) => item._id);

  if (invalidIds.length > 0) {
    await NavigationItemModel.deleteMany({ _id: { $in: invalidIds } });
  }
}

interface SyncSeededCollectionOptions<TDTO extends { id: string }> {
  getMatchFilter?: (item: TDTO) => Record<string, unknown>;
  shouldPurgeLegacyDoc?: (doc: Record<string, unknown>) => boolean;
  prepareSeedInput?: (item: TDTO) => Omit<TDTO, 'id'>;
}

/**
 * Purges stale seeded docs whose `seedKey` is no longer present in `V1_PORTFOLIO_SEED_DATA`
 * (plus any matched legacy pre-`seedKey` seeded docs, while preserving genuine admin-created items),
 * then idempotently upserts canonical items.
 */
async function syncSeededCollection<
  TDTO extends { id: string; displayOrder: number },
  TDoc,
>(
  model: Model<TDoc>,
  repository: OrderedCollectionRepository<TDTO, Omit<TDTO, 'id'>>,
  items: ReadonlyArray<TDTO>,
  options: SyncSeededCollectionOptions<TDTO> = {}
): Promise<void> {
  const validKeys = new Set(items.map((item) => item.id));
  const docs = await model
    .find({})
    .lean<Array<Record<string, unknown> & { _id: unknown; seedKey?: unknown }>>();

  const staleIds = docs
    .filter((doc) => {
      if (typeof doc.seedKey === 'string' && doc.seedKey.trim().length > 0) {
        return !validKeys.has(doc.seedKey);
      }
      return Boolean(options.shouldPurgeLegacyDoc?.(doc));
    })
    .map((doc) => doc._id);

  if (staleIds.length > 0) {
    await model.deleteMany({ _id: { $in: staleIds } });
  }

  for (const item of items) {
    const input = options.prepareSeedInput
      ? options.prepareSeedInput(item)
      : stripId(item);
    await repository.upsertBySeedKey(
      item.id,
      input,
      options.getMatchFilter ? options.getMatchFilter(item) : undefined
    );
  }
}

/**
 * Idempotently seeds all V1 Tamjid Portfolio entities into MongoDB.
 * Safe to run repeatedly without duplicating or fabricating records.
 */
export async function seedDatabase(options?: {
  uri?: string;
}): Promise<SeedResultSummary> {
  await connectToDatabase({ uri: options?.uri, strict: true });

  await dropObsoleteCollections();
  await purgeInvalidNavigationItems();

  await siteSettingsRepository.upsert(
    stripId(V1_PORTFOLIO_SEED_DATA.siteSettings)
  );
  await profileRepository.upsert(stripId(V1_PORTFOLIO_SEED_DATA.profile));

  await syncSeededCollection(
    SocialLinkModel,
    socialLinkRepository,
    V1_PORTFOLIO_SEED_DATA.socialLinks
  );
  await syncSeededCollection(
    NavigationItemModel,
    navigationItemRepository,
    V1_PORTFOLIO_SEED_DATA.navigationItems,
    { getMatchFilter: (item) => ({ slug: item.slug }) }
  );
  await syncSeededCollection(
    InterestModel,
    interestRepository,
    V1_PORTFOLIO_SEED_DATA.interests
  );
  await syncSeededCollection(
    EducationModel,
    educationRepository,
    V1_PORTFOLIO_SEED_DATA.education
  );
  await syncSeededCollection(
    CertificationModel,
    certificationRepository,
    V1_PORTFOLIO_SEED_DATA.certifications
  );
  await syncSeededCollection(
    ExperienceModel,
    experienceRepository,
    V1_PORTFOLIO_SEED_DATA.experience
  );
  await syncSeededCollection(
    AchievementModel,
    achievementRepository,
    V1_PORTFOLIO_SEED_DATA.achievements
  );
  await syncSeededCollection(
    ProjectModel,
    projectRepository,
    V1_PORTFOLIO_SEED_DATA.projects,
    { getMatchFilter: (item) => ({ slug: item.slug }) }
  );
  await syncSeededCollection(
    SkillModel,
    skillRepository,
    V1_PORTFOLIO_SEED_DATA.skills,
    {
      shouldPurgeLegacyDoc: isLegacyPreSeedKeySkill,
      prepareSeedInput: (item) => ({
        ...stripId(item),
        percentageValue: item.percentageValue ?? 100,
        percentageLabel: item.percentageLabel ?? '',
      }),
    }
  );
  await syncSeededCollection(
    ResumeDocumentModel,
    resumeDocumentRepository,
    V1_PORTFOLIO_SEED_DATA.resumeDocuments
  );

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
