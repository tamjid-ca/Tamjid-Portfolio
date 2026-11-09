'use client';

import React from 'react';
import type { ProfileDTO, SkillDTO } from '@/types/portfolio';
import { buildCloudinaryImageUrl } from '@/lib/cloudinary/url';
import { IonIcon } from '@/components/ui/IonIcon';

interface SkillsSectionProps {
  isActive: boolean;
  profile: ProfileDTO;
  skills: SkillDTO[];
}

export function SkillsSection({
  isActive,
  profile,
  skills,
}: SkillsSectionProps) {
  const visibleSkills = [...skills]
    .filter((item) => item.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const groupedMap = new Map<string, SkillDTO[]>();
  for (const skill of visibleSkills) {
    const categoryKey = skill.category?.trim() || 'Core Skills';
    const existing = groupedMap.get(categoryKey) ?? [];
    existing.push(skill);
    groupedMap.set(categoryKey, existing);
  }

  const skillGroups = Array.from(groupedMap.entries());

  return (
    <section
      id="skills"
      data-page="skills"
      className={`portfolio-section skills${isActive ? ' is-active active' : ''}`}
    >
      <div className="container section-content">
        <div className="section-heading">
          <h2 className="h2 article-title">{profile.skillsHeading}</h2>
        </div>

        <div className="skill-groups">
          {skillGroups.map(([category, categorySkills]) => (
            <div key={category} className="skill-panel">
              <h3>{category}</h3>

              <ul className="skill-items skills-list">
                {categorySkills.map((skill) => (
                  <li key={skill.id} className="skill-item skills-item">
                    <div className="skill-item-top">
                      <div className="skill-item-brand">
                        {skill.logoUrl ? (
                          <img
                            src={buildCloudinaryImageUrl(skill.logoUrl, {
                              width: 96,
                            })}
                            alt={skill.name}
                            width={32}
                            height={32}
                            loading="lazy"
                          />
                        ) : (
                          <span className="skill-icon-badge">
                            <IonIcon name="code-slash-outline" />
                          </span>
                        )}
                      </div>

                      <div className="title-wrapper">
                        <h5 className="h5">{skill.name}</h5>
                        <data value={skill.percentageValue}>
                          {skill.percentageLabel}
                        </data>
                      </div>
                    </div>

                    <div className="skill-progress-bg">
                      <div
                        className="skill-progress-fill"
                        style={{ width: `${skill.percentageValue}%` }}
                      />
                    </div>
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
