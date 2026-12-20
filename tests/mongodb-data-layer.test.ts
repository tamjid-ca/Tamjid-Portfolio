import fs from 'fs';
import os from 'os';
import path from 'path';
import mongoose from 'mongoose';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST as postContactRoute } from '@/app/api/public/contact/route';
import {
  connectToDatabase,
  DatabaseConfigurationError,
  disconnectFromDatabase,
  getDatabaseStatus,
} from '@/lib/mongodb/connection';
import { loadEnvFiles } from '@/lib/mongodb/load-env';
import { escapeRegex, stripMongoOperators } from '@/lib/security/sanitize';
import {
  certificationInputSchema,
  contactMessageInputSchema,
  educationInputSchema,
  experienceInputSchema,
  interestInputSchema,
  navigationItemInputSchema,
  profileInputSchema,
  projectInputSchema,
  resumeDocumentInputSchema,
  resumeDocumentUpdateSchema,
  siteSettingsInputSchema,
  skillInputSchema,
  socialLinkInputSchema,
  validateAndSanitize,
} from '@/lib/validation/portfolio-schemas';
import {
  AchievementModel,
  CertificationModel,
  ContactMessageModel,
  EducationModel,
  ExperienceModel,
  InterestModel,
  MediaAssetModel,
  NavigationItemModel,
  ProfileModel,
  ProjectModel,
  ResumeDocumentModel,
  SiteSettingsModel,
  SkillModel,
  SocialLinkModel,
} from '@/models';
import { seedDatabase } from '@/seed/seed-database';
import { V1_PORTFOLIO_SEED_DATA } from '@/seed/v1-portfolio-data';
import { contactService } from '@/services/contact-service';
import {
  CANONICAL_PAGE_SLUGS,
  deriveProjectCategories,
  MediaAssetInUseError,
  portfolioService,
} from '@/services/portfolio-service';
import { DEFAULT_SKILL_CATEGORIES } from '@/types/portfolio';

type StoredRecord = Record<string, unknown> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

function matchesFilter(
  record: StoredRecord,
  filter: Record<string, unknown>
): boolean {
  for (const [key, expected] of Object.entries(filter)) {
    const actual = key === '_id' ? String(record._id) : record[key];
    if (
      expected &&
      typeof expected === 'object' &&
      !Array.isArray(expected) &&
      !(expected instanceof mongoose.Types.ObjectId) &&
      !(expected instanceof Date)
    ) {
      const ops = expected as Record<string, unknown>;
      if ('$in' in ops && Array.isArray(ops.$in)) {
        const inSet = ops.$in.map((v) => String(v));
        if (!inSet.includes(String(actual))) {
          return false;
        }
      }
      continue;
    }
    if (key === '_id') {
      if (String(record._id) !== String(expected)) {
        return false;
      }
      continue;
    }
    if (record[key] !== expected) {
      return false;
    }
  }
  return true;
}

function attachInMemoryStoreToModel<TDoc>(model: mongoose.Model<TDoc>) {
  const records = new Map<string, StoredRecord>();
  const untypedModel = model as unknown as Record<
    string,
    (...args: unknown[]) => unknown
  >;

  vi.spyOn(untypedModel, 'find').mockImplementation(((
    filter: Record<string, unknown> = {}
  ) => {
    let list = Array.from(records.values()).filter((doc) =>
      matchesFilter(doc, filter)
    );
    const chain = {
      sort(sortSpec: Record<string, 1 | -1>) {
        list = [...list].sort((a, b) => {
          for (const [field, dir] of Object.entries(sortSpec)) {
            const av = a[field] as number | Date | string;
            const bv = b[field] as number | Date | string;
            if (av < bv) return -1 * dir;
            if (av > bv) return 1 * dir;
          }
          return 0;
        });
        return chain;
      },
      async lean() {
        return list.map((item) => ({ ...item }));
      },
    };
    return chain;
  }) as (...args: unknown[]) => unknown);

  vi.spyOn(untypedModel, 'findOne').mockImplementation(((
    filter: Record<string, unknown> = {}
  ) => {
    const found =
      Array.from(records.values()).find((doc) => matchesFilter(doc, filter)) ??
      null;
    return {
      async lean() {
        return found ? { ...found } : null;
      },
    };
  }) as (...args: unknown[]) => unknown);

  vi.spyOn(untypedModel, 'findById').mockImplementation(((id: unknown) => {
    const found = records.get(String(id)) ?? null;
    return {
      async lean() {
        return found ? { ...found } : null;
      },
    };
  }) as (...args: unknown[]) => unknown);

  vi.spyOn(untypedModel, 'create').mockImplementation((async (
    docInput: Record<string, unknown>
  ) => {
    const instance = new model(docInput);
    const validationErr = instance.validateSync();
    if (validationErr) {
      throw validationErr;
    }
    const plain = instance.toObject() as unknown as StoredRecord;
    const now = new Date();
    plain._id = plain._id ?? new mongoose.Types.ObjectId();
    plain.createdAt = plain.createdAt ?? now;
    plain.updatedAt = now;
    records.set(String(plain._id), plain);
    return {
      toObject() {
        return { ...plain };
      },
    };
  }) as (...args: unknown[]) => unknown);

  vi.spyOn(untypedModel, 'findOneAndUpdate').mockImplementation(((
    filter: Record<string, unknown>,
    update: { $set?: Record<string, unknown> },
    options?: { upsert?: boolean }
  ) => {
    let existing =
      Array.from(records.values()).find((doc) => matchesFilter(doc, filter)) ??
      null;
    const patch = update.$set ?? update;

    if (!existing && options?.upsert) {
      const instance = new model({ ...filter, ...patch });
      const validationErr = instance.validateSync();
      if (validationErr) {
        throw validationErr;
      }
      const now = new Date();
      existing = {
        ...(instance.toObject() as unknown as StoredRecord),
        _id: new mongoose.Types.ObjectId(),
        createdAt: now,
        updatedAt: now,
      };
      records.set(String(existing._id), existing);
    } else if (existing) {
      existing = {
        ...existing,
        ...patch,
        updatedAt: new Date(),
      };
      records.set(String(existing._id), existing);
    }

    return {
      async lean() {
        return existing ? { ...existing } : null;
      },
    };
  }) as (...args: unknown[]) => unknown);

  vi.spyOn(untypedModel, 'findByIdAndUpdate').mockImplementation(((
    id: unknown,
    update: { $set?: Record<string, unknown> }
  ) => {
    const key = String(id);
    const existing = records.get(key) ?? null;
    const patch = update.$set ?? update;
    let updated: StoredRecord | null = null;
    if (existing) {
      updated = {
        ...existing,
        ...patch,
        updatedAt: new Date(),
      };
      records.set(key, updated);
    }
    const thenable = {
      async lean() {
        return updated ? { ...updated } : null;
      },
      then(resolve: (val: unknown) => unknown) {
        return Promise.resolve(updated).then(resolve);
      },
    };
    return thenable;
  }) as (...args: unknown[]) => unknown);

  vi.spyOn(untypedModel, 'findByIdAndDelete').mockImplementation(((
    id: unknown
  ) => {
    const key = String(id);
    const existing = records.get(key) ?? null;
    if (existing) {
      records.delete(key);
    }
    return {
      async lean() {
        return existing ? { ...existing } : null;
      },
    };
  }) as (...args: unknown[]) => unknown);

  vi.spyOn(untypedModel, 'findOneAndDelete').mockImplementation(((
    filter: Record<string, unknown>
  ) => {
    const existing =
      Array.from(records.values()).find((doc) => matchesFilter(doc, filter)) ??
      null;
    if (existing) {
      records.delete(String(existing._id));
    }
    return {
      async lean() {
        return existing ? { ...existing } : null;
      },
    };
  }) as (...args: unknown[]) => unknown);

  vi.spyOn(untypedModel, 'deleteMany').mockImplementation((async (
    filter: Record<string, unknown> = {}
  ) => {
    let deletedCount = 0;
    for (const [key, doc] of Array.from(records.entries())) {
      if (matchesFilter(doc, filter)) {
        records.delete(key);
        deletedCount += 1;
      }
    }
    return { acknowledged: true, deletedCount };
  }) as (...args: unknown[]) => unknown);

  vi.spyOn(untypedModel, 'exists').mockImplementation((async (
    filter: Record<string, unknown>
  ) => {
    const hit = Array.from(records.values()).find((doc) =>
      matchesFilter(doc, filter)
    );
    return hit ? { _id: hit._id } : null;
  }) as (...args: unknown[]) => unknown);

  return records;
}

describe('Phase 2 — MongoDB and Backend Foundation', () => {
  const originalEnvUri = process.env.MONGODB_URI;

  beforeEach(async () => {
    vi.restoreAllMocks();
    await disconnectFromDatabase();
  });

  afterEach(async () => {
    process.env.MONGODB_URI = originalEnvUri;
    vi.restoreAllMocks();
    await disconnectFromDatabase();
  });

  describe('1. MongoDB Connection Manager', () => {
    it('returns null gracefully when MONGODB_URI is absent in non-strict mode', async () => {
      delete process.env.MONGODB_URI;
      const conn = await connectToDatabase({ strict: false });
      expect(conn).toBeNull();
      expect(getDatabaseStatus().connected).toBe(false);
    });

    it('throws DatabaseConfigurationError when MONGODB_URI is absent in strict mode', async () => {
      delete process.env.MONGODB_URI;
      await expect(connectToDatabase({ strict: true })).rejects.toThrow(
        DatabaseConfigurationError
      );
    });

    it('caches and reuses the Mongoose connection instance across calls', async () => {
      const connectSpy = vi
        .spyOn(mongoose, 'connect')
        .mockResolvedValue(mongoose);
      Object.defineProperty(mongoose.connection, 'readyState', {
        value: 1,
        configurable: true,
      });

      const first = await connectToDatabase({
        uri: 'mongodb://127.0.0.1:27017/tamjid-test',
        strict: true,
      });
      const second = await connectToDatabase({
        uri: 'mongodb://127.0.0.1:27017/tamjid-test',
        strict: true,
      });

      expect(first).toBe(mongoose);
      expect(second).toBe(mongoose);
      expect(connectSpy).toHaveBeenCalledTimes(1);

      Object.defineProperty(mongoose.connection, 'readyState', {
        value: 0,
        configurable: true,
      });
    });

    it('loads .env.local and .env variables via loadEnvFiles for standalone CLI scripts', () => {
      const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tamjid-env-'));
      fs.writeFileSync(
        path.join(tempDir, '.env'),
        '# Comment\nSEED_TEST_URI="mongodb://127.0.0.1:27017/from-env"\nSEED_OVERRIDE=base\n',
        'utf8'
      );
      fs.writeFileSync(
        path.join(tempDir, '.env.local'),
        'export SEED_OVERRIDE=local\n',
        'utf8'
      );

      delete process.env.SEED_TEST_URI;
      delete process.env.SEED_OVERRIDE;

      loadEnvFiles(tempDir);

      expect(process.env.SEED_TEST_URI).toBe(
        'mongodb://127.0.0.1:27017/from-env'
      );
      expect(process.env.SEED_OVERRIDE).toBe('local');

      delete process.env.SEED_TEST_URI;
      delete process.env.SEED_OVERRIDE;
      fs.rmSync(tempDir, { recursive: true, force: true });
    });
  });

  describe('2. Input Sanitization & Zod Schemas', () => {
    it('strips MongoDB operator keys ($ne, $gt, $where), dotted keys, and null bytes recursively', () => {
      const maliciousPayload = {
        fullname: 'Alice\u0000',
        email: 'alice@example.com',
        $where: 'this.password.length > 0',
        'nested.operator': 'blocked',
        nested: {
          $ne: null,
          safeField: 'kept',
        },
        items: [{ $gt: 5, label: 'valid' }],
      };

      const cleaned = stripMongoOperators(maliciousPayload);
      expect(cleaned).toEqual({
        fullname: 'Alice',
        email: 'alice@example.com',
        nested: {
          safeField: 'kept',
        },
        items: [{ label: 'valid' }],
      });
      expect(escapeRegex('c++ (web) [test]?')).toBe(
        'c\\+\\+ \\(web\\) \\[test\\]\\?'
      );
    });

    it('validates all seed entities against their Zod schemas without errors', () => {
      expect(() =>
        validateAndSanitize(
          siteSettingsInputSchema,
          V1_PORTFOLIO_SEED_DATA.siteSettings
        )
      ).not.toThrow();
      expect(() =>
        validateAndSanitize(profileInputSchema, V1_PORTFOLIO_SEED_DATA.profile)
      ).not.toThrow();

      for (const link of V1_PORTFOLIO_SEED_DATA.socialLinks) {
        expect(() =>
          validateAndSanitize(socialLinkInputSchema, link)
        ).not.toThrow();
      }
      for (const nav of V1_PORTFOLIO_SEED_DATA.navigationItems) {
        expect(() =>
          validateAndSanitize(navigationItemInputSchema, nav)
        ).not.toThrow();
      }
      for (const interest of V1_PORTFOLIO_SEED_DATA.interests) {
        expect(() =>
          validateAndSanitize(interestInputSchema, interest)
        ).not.toThrow();
      }
      for (const edu of V1_PORTFOLIO_SEED_DATA.education) {
        expect(() =>
          validateAndSanitize(educationInputSchema, edu)
        ).not.toThrow();
      }
      for (const cert of V1_PORTFOLIO_SEED_DATA.certifications) {
        expect(() =>
          validateAndSanitize(certificationInputSchema, cert)
        ).not.toThrow();
      }
      for (const exp of V1_PORTFOLIO_SEED_DATA.experience) {
        expect(() =>
          validateAndSanitize(experienceInputSchema, exp)
        ).not.toThrow();
      }
      for (const skill of V1_PORTFOLIO_SEED_DATA.skills) {
        expect(() =>
          validateAndSanitize(skillInputSchema, skill)
        ).not.toThrow();
      }
      for (const project of V1_PORTFOLIO_SEED_DATA.projects) {
        expect(() =>
          validateAndSanitize(projectInputSchema, project)
        ).not.toThrow();
      }
      for (const doc of V1_PORTFOLIO_SEED_DATA.resumeDocuments) {
        expect(() =>
          validateAndSanitize(resumeDocumentInputSchema, doc)
        ).not.toThrow();
      }
    });

    it('rejects dangerous URLs and invalid payloads via Zod validation', () => {
      expect(() =>
        validateAndSanitize(socialLinkInputSchema, {
          platform: 'XSS',
          url: 'javascript:alert(1)',
          iconName: 'logo-github',
          displayOrder: 1,
          visible: true,
        })
      ).toThrow();

      expect(() =>
        validateAndSanitize(skillInputSchema, {
          name: 'Invalid Skill',
          category: 'Web',
          percentageValue: 150,
          percentageLabel: '150%',
          displayOrder: 1,
          visible: true,
        })
      ).toThrow();

      expect(() =>
        validateAndSanitize(contactMessageInputSchema, {
          fullname: { $ne: '' },
          email: 'not-an-email',
          message: 'Hello',
        })
      ).toThrow();

      // Optional Skill percentage defaults & iconName support
      const defaultSkill = validateAndSanitize(skillInputSchema, {
        name: 'TypeScript',
        category: 'Languages and Databases',
        iconName: 'code-slash-outline',
        displayOrder: 1,
        visible: true,
      });
      expect(defaultSkill.percentageValue).toBe(100);
      expect(defaultSkill.percentageLabel).toBe('');
      expect(defaultSkill.iconName).toBe('code-slash-outline');

      // Backwards compatibility when explicit percentages are provided
      const legacySkill = validateAndSanitize(skillInputSchema, {
        name: 'Python',
        category: 'Languages and Databases',
        percentageValue: 80,
        percentageLabel: '80%',
        displayOrder: 1,
        visible: true,
      });
      expect(legacySkill.percentageValue).toBe(80);
      expect(legacySkill.percentageLabel).toBe('80%');

      // SiteSettings default skillCategories
      const parsedSettings = validateAndSanitize(siteSettingsInputSchema, {
        siteTitle: 'Test',
        siteDescription: 'Test desc',
        faviconUrl: '/assets/images/icon.svg',
        mapEmbedUrl: 'https://example.com/map',
        contactFormTitle: 'Contact Form',
        contactSubmitLabel: 'Send Message',
      });
      expect(parsedSettings.skillCategories).toEqual([
        ...DEFAULT_SKILL_CATEGORIES,
      ]);

      // ResumeDocument allows empty fileUrl when content is provided, rejects empty both & scripts
      const parsedCoverLetter = validateAndSanitize(resumeDocumentInputSchema, {
        title: 'Cover Letter',
        description: 'Authentic cover letter',
        documentType: 'cover-letter',
        content: 'Dear Hiring Team, I enjoy building with Python and Java.',
        fileUrl: '',
        iconName: 'mail-outline',
        displayOrder: 2,
        visible: true,
      });
      expect(parsedCoverLetter.documentType).toBe('cover-letter');
      expect(parsedCoverLetter.fileUrl).toBe('');

      expect(() =>
        validateAndSanitize(resumeDocumentInputSchema, {
          title: 'Empty Doc',
          description: 'Missing both fileUrl and content',
          fileUrl: '',
          content: '   ',
        })
      ).toThrow();

      expect(() =>
        validateAndSanitize(resumeDocumentInputSchema, {
          title: 'XSS Doc',
          description: 'Script injection',
          content: '<script>alert(1)</script>',
        })
      ).toThrow();

      const partialResumeUpdate = validateAndSanitize(
        resumeDocumentUpdateSchema,
        { title: 'Updated Cover Letter' }
      );
      expect(partialResumeUpdate).toEqual({ title: 'Updated Cover Letter' });
    });
  });

  describe('3. Mongoose Models & Schema Indexes', () => {
    it('validates documents and registers compound indexes across all 14 portfolio models', () => {
      const models = [
        SiteSettingsModel,
        ProfileModel,
        SocialLinkModel,
        NavigationItemModel,
        InterestModel,
        EducationModel,
        CertificationModel,
        ExperienceModel,
        SkillModel,
        AchievementModel,
        ProjectModel,
        ResumeDocumentModel,
        ContactMessageModel,
        MediaAssetModel,
      ];
      expect(models).toHaveLength(14);

      const projectIndexes = ProjectModel.schema.indexes();
      expect(projectIndexes.length).toBeGreaterThanOrEqual(2);

      const contactIndexes = ContactMessageModel.schema.indexes();
      expect(contactIndexes).toEqual(
        expect.arrayContaining([
          [{ isRead: 1, createdAt: -1 }, expect.any(Object)],
        ])
      );

      const seededSkill = new SkillModel(V1_PORTFOLIO_SEED_DATA.skills[0]);
      expect(seededSkill.validateSync()).toBeUndefined();
      expect(seededSkill.percentageValue).toBe(100);
      expect(seededSkill.percentageLabel).toBe('');

      const legacySkillModel = new SkillModel({
        name: 'JavaScript',
        category: 'Languages and Databases',
        percentageValue: 90,
        percentageLabel: '60%',
        displayOrder: 1,
        visible: true,
      });
      expect(legacySkillModel.validateSync()).toBeUndefined();
      expect(legacySkillModel.percentageValue).toBe(90);
      expect(legacySkillModel.percentageLabel).toBe('60%');

      const coverLetterDoc = new ResumeDocumentModel(
        V1_PORTFOLIO_SEED_DATA.resumeDocuments[1]
      );
      expect(coverLetterDoc.validateSync()).toBeUndefined();
      expect(coverLetterDoc.documentType).toBe('cover-letter');
      expect(coverLetterDoc.fileUrl).toBe('');

      const defaultSettingsModel = new SiteSettingsModel({
        siteTitle: 'Test',
        siteDescription: 'Desc',
        faviconUrl: '/assets/images/icon.svg',
        mapEmbedUrl: 'https://example.com',
      });
      expect(defaultSettingsModel.validateSync()).toBeUndefined();
      expect(defaultSettingsModel.skillCategories).toEqual([
        ...DEFAULT_SKILL_CATEGORIES,
      ]);
    });
  });

  describe('4. Idempotent Seeding, Repositories & Services', () => {
    let stores: Record<string, Map<string, StoredRecord>>;

    beforeEach(() => {
      vi.spyOn(mongoose, 'connect').mockResolvedValue(mongoose);
      Object.defineProperty(mongoose.connection, 'readyState', {
        value: 1,
        configurable: true,
      });

      stores = {
        siteSettings: attachInMemoryStoreToModel(SiteSettingsModel),
        profile: attachInMemoryStoreToModel(ProfileModel),
        socialLinks: attachInMemoryStoreToModel(SocialLinkModel),
        navigationItems: attachInMemoryStoreToModel(NavigationItemModel),
        interests: attachInMemoryStoreToModel(InterestModel),
        education: attachInMemoryStoreToModel(EducationModel),
        certifications: attachInMemoryStoreToModel(CertificationModel),
        experience: attachInMemoryStoreToModel(ExperienceModel),
        skills: attachInMemoryStoreToModel(SkillModel),
        achievements: attachInMemoryStoreToModel(AchievementModel),
        projects: attachInMemoryStoreToModel(ProjectModel),
        resumeDocuments: attachInMemoryStoreToModel(ResumeDocumentModel),
        contactMessages: attachInMemoryStoreToModel(ContactMessageModel),
        mediaAssets: attachInMemoryStoreToModel(MediaAssetModel),
      };
    });

    afterEach(() => {
      Object.defineProperty(mongoose.connection, 'readyState', {
        value: 0,
        configurable: true,
      });
    });

    it('seeds all portfolio entities idempotently without duplicating records on repeated runs', async () => {
      const firstRun = await seedDatabase({
        uri: 'mongodb://127.0.0.1:27017/tamjid-seed-test',
      });
      const secondRun = await seedDatabase({
        uri: 'mongodb://127.0.0.1:27017/tamjid-seed-test',
      });

      expect(firstRun).toEqual(secondRun);
      expect(stores.siteSettings.size).toBe(1);
      expect(stores.profile.size).toBe(1);
      expect(stores.socialLinks.size).toBe(3);
      expect(stores.navigationItems.size).toBe(8);
      expect(stores.interests.size).toBe(8);
      expect(stores.education.size).toBe(1);
      expect(stores.certifications.size).toBe(2);
      expect(stores.experience.size).toBe(3);
      expect(stores.skills.size).toBe(V1_PORTFOLIO_SEED_DATA.skills.length);
      expect(stores.achievements.size).toBe(1);
      expect(stores.projects.size).toBe(9);
      expect(stores.resumeDocuments.size).toBe(2);

      const publicData = await portfolioService.getPublicPortfolioData();
      expect(publicData.profile.fullName).toBe('MD. Tamjid Hossain');
      expect(publicData.profile.location).toBe('Calgary, AB, Canada');
      expect(publicData.profile.birthdayDisplay).toBe('March 19, 2015');
      expect(publicData.profile.birthdayDateTime).toBe('2015-03-19');
      expect(publicData.education).toHaveLength(1);
      expect(publicData.siteSettings.skillCategories).toEqual([
        'Languages and Databases',
        'Frameworks',
        'Tools',
        'CS Fundamentals',
      ]);
      expect(publicData.interests.map((item) => item.title)).toEqual([
        'Programming',
        'Web Development',
        'Apps Development',
        'Problem Solving',
        'AI / ML',
        'Creative Projects',
        'Technology Exploration',
        'Open Source Contribution',
      ]);
      expect(
        publicData.skills.every((s) =>
          DEFAULT_SKILL_CATEGORIES.includes(s.category)
        )
      ).toBe(true);
      expect(publicData.skills[0]?.percentageValue).toBe(100);
      expect(publicData.skills[0]?.percentageLabel).toBe('');
      expect(publicData.resumeDocuments.map((d) => d.title)).toEqual([
        'Resume / CV',
        'Cover Letter',
      ]);
      expect(publicData.resumeDocuments[0]?.documentType).toBe('resume');
      expect(publicData.resumeDocuments[1]?.documentType).toBe('cover-letter');
      expect(publicData.resumeDocuments[1]?.iconName).toBe('mail-outline');
      expect(publicData.resumeDocuments[1]?.fileUrl).toBe('');
      expect(publicData.resumeDocuments[1]?.content).toContain(
        'MD. Tamjid Hossain'
      );
      expect(publicData.projects).toHaveLength(9);
      expect(publicData.projectCategories).toEqual([
        'All',
        'Web design',
        'Applications',
        'Web development',
      ]);
    });

    it('enforces no-blog canonical navigation, purges stale seeded docs while preserving admin items, drops obsolete collections, and falls back for missing skillCategories', async () => {
      expect(CANONICAL_PAGE_SLUGS).toEqual([
        'home',
        'about',
        'education',
        'experience',
        'portfolio',
        'skills',
        'resume',
        'contact',
      ]);
      expect(CANONICAL_PAGE_SLUGS).not.toContain('blog');

      // Simulate legacy DB state: 'blog' nav item, non-canonical nav item, stale seeded docs,
      // admin-created item without seedKey, and obsolete collections.
      const blogNavId = new mongoose.Types.ObjectId();
      stores.navigationItems.set(String(blogNavId), {
        _id: blogNavId,
        seedKey: 'nav-blog',
        label: 'Blog',
        slug: 'blog',
        displayOrder: 9,
        visible: true,
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const customNavId = new mongoose.Types.ObjectId();
      stores.navigationItems.set(String(customNavId), {
        _id: customNavId,
        label: 'Legacy Tab',
        slug: 'legacy-unknown',
        displayOrder: 10,
        visible: true,
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const staleResumeId = new mongoose.Types.ObjectId();
      stores.resumeDocuments.set(String(staleResumeId), {
        _id: staleResumeId,
        seedKey: 'doc-github-profile',
        title: 'GitHub Repositories & Source Code',
        description: 'Stale seed doc',
        fileUrl: 'https://github.com/tamjid-ca',
        iconName: 'logo-github',
        displayOrder: 2,
        visible: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const adminSkillId = new mongoose.Types.ObjectId();
      stores.skills.set(String(adminSkillId), {
        _id: adminSkillId,
        name: 'Custom Admin Skill',
        category: 'Tools',
        displayOrder: 99,
        visible: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Simulate legacy pre-seedKey 'Programming' skills and an existing seeded skill with stale percentageLabel
      const legacyProgIds = ['C++', 'JavaScript', 'Dart', 'CSS'].map(
        (skillName, idx) => {
          const id = new mongoose.Types.ObjectId();
          stores.skills.set(String(id), {
            _id: id,
            name: skillName,
            category: 'Programming',
            percentageValue: 40 + idx * 15,
            percentageLabel: `${40 + idx * 15}%`,
            displayOrder: 20 + idx,
            visible: true,
            createdAt: new Date(),
            updatedAt: new Date(),
          });
          return id;
        }
      );

      const staleSeededSkillId = new mongoose.Types.ObjectId();
      stores.skills.set(String(staleSeededSkillId), {
        _id: staleSeededSkillId,
        seedKey: 'skill-python',
        name: 'Python',
        category: 'Languages & Programming',
        percentageValue: 80,
        percentageLabel: '80%',
        displayOrder: 1,
        visible: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const droppedCollections: string[] = [];
      const mockDb = {
        listCollections: () => ({
          toArray: async () => [
            { name: 'blogposts' },
            { name: 'services' },
            { name: 'testimonials' },
            { name: 'projects' },
          ],
        }),
        dropCollection: async (name: string) => {
          droppedCollections.push(name);
          return true;
        },
      };
      const originalDbDescriptor = Object.getOwnPropertyDescriptor(
        mongoose.connection,
        'db'
      );
      Object.defineProperty(mongoose.connection, 'db', {
        value: mockDb,
        configurable: true,
      });

      try {
        await seedDatabase({
          uri: 'mongodb://127.0.0.1:27017/tamjid-cleanup-test',
        });
      } finally {
        if (originalDbDescriptor) {
          Object.defineProperty(mongoose.connection, 'db', originalDbDescriptor);
        } else {
          Object.defineProperty(mongoose.connection, 'db', {
            value: undefined,
            configurable: true,
          });
        }
      }

      // Obsolete collections dropped safely; valid collections untouched
      expect(droppedCollections).toEqual([
        'blogposts',
        'services',
        'testimonials',
      ]);

      // 'blog' and non-canonical nav items deleted; stale seeded doc & legacy pre-seedKey skills purged; admin-created skill preserved
      expect(stores.navigationItems.has(String(blogNavId))).toBe(false);
      expect(stores.navigationItems.has(String(customNavId))).toBe(false);
      expect(stores.resumeDocuments.has(String(staleResumeId))).toBe(false);
      for (const legacyId of legacyProgIds) {
        expect(stores.skills.has(String(legacyId))).toBe(false);
      }
      expect(stores.skills.has(String(adminSkillId))).toBe(true);
      expect(stores.skills.size).toBe(V1_PORTFOLIO_SEED_DATA.skills.length + 1);
      const updatedPythonSkill = stores.skills.get(String(staleSeededSkillId));
      expect(updatedPythonSkill?.percentageValue).toBe(100);
      expect(updatedPythonSkill?.percentageLabel).toBe('');

      // Even if a 'blog' nav item exists in DB directly, both service readers filter it out
      const injectedBlogNavId = new mongoose.Types.ObjectId();
      stores.navigationItems.set(String(injectedBlogNavId), {
        _id: injectedBlogNavId,
        label: 'Blog',
        slug: 'blog',
        displayOrder: 99,
        visible: true,
        isDefault: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Also simulate DB SiteSettings lacking skillCategories
      for (const [key, doc] of stores.siteSettings.entries()) {
        const clone = { ...doc };
        delete clone.skillCategories;
        stores.siteSettings.set(key, clone);
      }

      const publicAfter = await portfolioService.getPublicPortfolioData();
      const adminAfter = await portfolioService.getAdminPortfolioData();

      expect(
        publicAfter.navigationItems.some(
          (item) => (item.slug as string) === 'blog'
        )
      ).toBe(false);
      expect(
        adminAfter.navigationItems.some(
          (item) => (item.slug as string) === 'blog'
        )
      ).toBe(false);
      expect(publicAfter.siteSettings.skillCategories).toEqual([
        ...DEFAULT_SKILL_CATEGORIES,
      ]);
      expect(adminAfter.siteSettings.skillCategories).toEqual([
        ...DEFAULT_SKILL_CATEGORIES,
      ]);
    });

    it('supports full service CRUD, draft vs published filtering, and project reordering', async () => {
      await seedDatabase({
        uri: 'mongodb://127.0.0.1:27017/tamjid-crud-test',
      });

      // Create a draft project
      const createdDraft = await portfolioService.createProject({
        title: 'Quantum Engine',
        slug: 'quantum-engine',
        category: 'AI Systems',
        filterCategory: 'AI Systems',
        thumbnailUrl: '/assets/images/my-avatar.jpg',
        thumbnailAlt: 'quantum engine',
        liveUrl: 'https://example.com',
        featured: false,
        displayOrder: 10,
        status: 'draft',
      });

      expect(createdDraft.filterCategory).toBe('ai systems');

      // Public query excludes draft project
      const publicData = await portfolioService.getPublicPortfolioData();
      expect(publicData.projects).toHaveLength(9);

      // Admin query includes draft project
      const adminData = await portfolioService.getAdminPortfolioData();
      expect(adminData.projects).toHaveLength(10);

      // Publish the draft project
      const published = await portfolioService.updateProject(createdDraft.id, {
        status: 'published',
      });
      expect(published?.status).toBe('published');

      const publicAfterPublish =
        await portfolioService.getPublicPortfolioData();
      expect(publicAfterPublish.projects).toHaveLength(10);
      expect(
        deriveProjectCategories(publicAfterPublish.projects)
      ).toContain('AI Systems');

      // Reorder projects so the newly created project is first
      const reorderedIds = [
        createdDraft.id,
        ...publicAfterPublish.projects
          .filter((p) => p.id !== createdDraft.id)
          .map((p) => p.id),
      ];
      await portfolioService.reorderProjects({ orderedIds: reorderedIds });

      const reorderedPublic = await portfolioService.getPublicPortfolioData();
      expect(reorderedPublic.projects[0]?.id).toBe(createdDraft.id);
      expect(reorderedPublic.projects[0]?.displayOrder).toBe(1);

      // Delete the project
      const deleted = await portfolioService.deleteProject(createdDraft.id);
      expect(deleted).toBe(true);
      expect(
        (await portfolioService.getPublicPortfolioData()).projects
      ).toHaveLength(9);
    });

    it('enforces reference-safe media deletion when a MediaAsset is still used by content', async () => {
      await seedDatabase({
        uri: 'mongodb://127.0.0.1:27017/tamjid-media-test',
      });

      const asset = await portfolioService.registerMediaAsset({
        publicId: 'tamjid-portfolio/projects/hero-shot',
        url: 'http://res.cloudinary.com/demo/image/upload/tamjid-portfolio/projects/hero-shot.webp',
        secureUrl:
          'https://res.cloudinary.com/demo/image/upload/tamjid-portfolio/projects/hero-shot.webp',
        folder: 'tamjid-portfolio/projects',
        resourceType: 'image',
        format: 'webp',
        width: 1200,
        height: 800,
        bytes: 84210,
        altText: 'Hero shot',
      });

      const projectUsingAsset = await portfolioService.createProject({
        title: 'Referenced Project',
        slug: 'referenced-project',
        category: 'Web development',
        filterCategory: 'web development',
        thumbnailUrl: asset.secureUrl,
        thumbnailPublicId: asset.publicId,
        thumbnailAlt: 'Referenced',
        liveUrl: '#',
        featured: false,
        displayOrder: 10,
        status: 'published',
      });

      await expect(
        portfolioService.deleteMediaAssetSafely(asset.publicId)
      ).rejects.toThrow(MediaAssetInUseError);

      // Remove the project referencing the asset, then delete asset cleanly
      await portfolioService.deleteProject(projectUsingAsset.id);
      const removed = await portfolioService.deleteMediaAssetSafely(
        asset.publicId
      );
      expect(removed).toBe(true);
    });

    it('persists validated contact messages through contactService and POST /api/public/contact', async () => {
      const request = new Request('http://localhost:3000/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullname: 'Jane Doe',
          email: 'JANE@example.com',
          message: 'Interested in collaborating on a Python project!',
          $where: 'malicious()',
        }),
      });

      const response = await postContactRoute(request);
      expect(response.status).toBe(200);
      const payload = (await response.json()) as {
        ok: boolean;
        persisted: boolean;
        id: string;
      };
      expect(payload.ok).toBe(true);
      expect(payload.persisted).toBe(true);
      expect(stores.contactMessages.size).toBe(1);

      const invalidReq = new Request(
        'http://localhost:3000/api/public/contact',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullname: '',
            email: 'bad-email',
            message: '',
          }),
        }
      );
      const invalidRes = await postContactRoute(invalidReq);
      expect(invalidRes.status).toBe(400);
    });

    it('falls back to seed data when database is disconnected', async () => {
      Object.defineProperty(mongoose.connection, 'readyState', {
        value: 0,
        configurable: true,
      });
      delete process.env.MONGODB_URI;

      const fallbackData = await portfolioService.getPublicPortfolioData();
      expect(fallbackData.profile.fullName).toBe('MD. Tamjid Hossain');
      expect(fallbackData.projects).toHaveLength(9);

      const fallbackContact = await contactService.submitContactMessage({
        fullname: 'Offline Visitor',
        email: 'visitor@example.com',
        message: 'Testing offline fallback',
      });
      expect(fallbackContact.persisted).toBe(false);
      expect(fallbackContact.message.fullname).toBe('Offline Visitor');
    });
  });
});
