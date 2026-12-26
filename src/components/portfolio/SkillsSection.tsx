'use client';

import React from 'react';
import {
  DEFAULT_SKILL_CATEGORIES,
  type IonIconName,
  type ProfileDTO,
  type SkillDTO,
} from '@/types/portfolio';
import { buildCloudinaryImageUrl } from '@/lib/cloudinary/url';
import { IonIcon } from '@/components/ui/IonIcon';

interface SkillsSectionProps {
  isActive: boolean;
  profile: ProfileDTO;
  skills: SkillDTO[];
  skillCategories?: string[];
}

const VALID_SKILL_ICONS = new Set<IonIconName>([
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

function resolveSkillIconName(iconName?: string): IonIconName {
  const trimmed = iconName?.trim() as IonIconName | undefined;
  if (trimmed && VALID_SKILL_ICONS.has(trimmed)) {
    return trimmed;
  }
  return 'code-slash-outline';
}

function groupSkillsByCategory(
  skills: SkillDTO[],
  configuredCategories?: string[]
): Array<[string, SkillDTO[]]> {
  const visibleSkills = [...skills]
    .filter((item) => item.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const orderedCategories = (
    configuredCategories && configuredCategories.length > 0
      ? configuredCategories
      : DEFAULT_SKILL_CATEGORIES
  )
    .map((category) => category.trim())
    .filter(Boolean);

  const canonicalNameByLower = new Map<string, string>();
  for (const category of orderedCategories) {
    const lower = category.toLowerCase();
    if (!canonicalNameByLower.has(lower)) {
      canonicalNameByLower.set(lower, category);
    }
  }

  const groupedByLower = new Map<
    string,
    { label: string; items: SkillDTO[] }
  >();

  for (const skill of visibleSkills) {
    const rawCategory = skill.category?.trim() || 'Core Skills';
    const lower = rawCategory.toLowerCase();
    const displayLabel = canonicalNameByLower.get(lower) ?? rawCategory;
    const entry = groupedByLower.get(lower);

    if (entry) {
      entry.items.push(skill);
    } else {
      groupedByLower.set(lower, {
        label: displayLabel,
        items: [skill],
      });
    }
  }

  const result: Array<[string, SkillDTO[]]> = [];
  const emittedLower = new Set<string>();

  for (const category of orderedCategories) {
    const lower = category.toLowerCase();
    if (emittedLower.has(lower)) continue;
    const group = groupedByLower.get(lower);
    if (group && group.items.length > 0) {
      result.push([group.label, group.items]);
      emittedLower.add(lower);
    }
  }

  for (const [lower, group] of groupedByLower.entries()) {
    if (!emittedLower.has(lower) && group.items.length > 0) {
      result.push([group.label, group.items]);
    }
  }

  return result;
}

export function SkillsSection({
  isActive,
  profile,
  skills,
  skillCategories,
}: SkillsSectionProps) {
  const skillGroups = groupSkillsByCategory(skills, skillCategories);

  return (
    <section
      id="skills"
      data-page="skills"
      className={`portfolio-section skills${isActive ? ' is-active active' : ''}`}
    >
      <div className="container section-content content-skills">
        <div className="section-heading">
          <h2 id="title-skills" className="h2 article-title">
            {profile.skillsHeading}
          </h2>
        </div>

        <div className="skill-groups">
          {skillGroups.map(([category, categorySkills]) => (
            <div key={category} className="skill-panel">
              <h3>{category}</h3>

              <ul className="skill-items">
                {categorySkills.map((skill) => (
                  <li key={skill.id} className="skill-item">
                    {skill.logoUrl ? (
                      <span className="skill-logo">
                        <img
                          src={buildCloudinaryImageUrl(skill.logoUrl, {
                            width: 96,
                          })}
                          alt={skill.name}
                          width={24}
                          height={24}
                          loading="lazy"
                        />
                      </span>
                    ) : (
                      <span className="skill-logo skill-icon-badge">
                        <IonIcon name={resolveSkillIconName(skill.iconName)} />
                      </span>
                    )}

                    <span className="skill-label">{skill.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
