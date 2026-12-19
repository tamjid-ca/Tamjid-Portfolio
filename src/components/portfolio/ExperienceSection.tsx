'use client';

import React from 'react';
import type {
  AchievementDTO,
  ExperienceDTO,
  ProfileDTO,
} from '@/types/portfolio';
import { IonIcon } from '@/components/ui/IonIcon';

interface ExperienceSectionProps {
  isActive: boolean;
  profile: ProfileDTO;
  experience: ExperienceDTO[];
  achievements: AchievementDTO[];
}

export function ExperienceSection({
  isActive,
  profile,
  experience,
  achievements,
}: ExperienceSectionProps) {
  const visibleExperience = [...experience]
    .filter((item) => item.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const publishedAchievements = [...achievements]
    .filter((item) => item.status === 'published')
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <section
      id="experience"
      data-page="experience"
      className={`portfolio-section experience${isActive ? ' is-active active' : ''}`}
    >
      <div className="container section-content">
        <div className="section-heading">
          <h2 className="h2 article-title">{profile.experienceHeading}</h2>
        </div>

        <div className="editorial-list">
          {visibleExperience.map((item) => {
            const titleParts = [
              item.position,
              item.company,
              item.location,
            ].filter(Boolean);
            const headingText = titleParts.join(' — ');

            return (
              <article key={item.id} className="editorial-card timeline-item">
                <div className="editorial-header">
                  <div>
                    <h3 className="timeline-item-title">
                      {item.companyUrl ? (
                        <a
                          href={item.companyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {headingText}
                        </a>
                      ) : (
                        headingText
                      )}
                    </h3>
                    {(item.company || item.location) && (
                      <p className="editorial-subtitle">
                        {[item.position, item.company, item.location]
                          .filter(Boolean)
                          .join(' • ')}
                      </p>
                    )}
                  </div>
                  <span className="editorial-date">{item.dateRange}</span>
                </div>

                <p className="editorial-description timeline-text">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>

      {publishedAchievements.length > 0 && (
        <div className="container section-content">
          <div className="section-heading">
            <h2 className="h3">{profile.achievementsHeading}</h2>
          </div>

          <div className="editorial-list">
            {publishedAchievements.map((item) => {
              const headingText = `${item.title}${item.issuer ? ` — ${item.issuer}` : ''}`;
              return (
                <article
                  key={item.id}
                  className="editorial-card timeline-item"
                >
                  <div className="editorial-header">
                    <div>
                      <h3 className="timeline-item-title">{headingText}</h3>
                      {item.issuer && (
                        <p className="editorial-subtitle">{item.issuer}</p>
                      )}
                    </div>
                    <span className="editorial-date">{item.dateDisplay}</span>
                  </div>

                  <p className="editorial-description timeline-text">
                    {item.description}
                  </p>

                  {item.verificationUrl && (
                    <div className="editorial-actions">
                      <a
                        href={item.verificationUrl}
                        className="editorial-link"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <IonIcon name="open-outline" />
                        <span>View Credential</span>
                      </a>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
