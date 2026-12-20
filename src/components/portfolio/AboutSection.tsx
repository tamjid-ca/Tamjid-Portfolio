'use client';

import React from 'react';
import type { InterestDTO, ProfileDTO } from '@/types/portfolio';
import { buildCloudinaryImageUrl } from '@/lib/cloudinary/url';
import { IonIcon } from '@/components/ui/IonIcon';

interface AboutSectionProps {
  isActive: boolean;
  profile: ProfileDTO;
  interests: InterestDTO[];
}

export function AboutSection({
  isActive,
  profile,
  interests,
}: AboutSectionProps) {
  const visibleInterests = [...interests]
    .filter((item) => item.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <section
      id="about"
      data-page="about"
      className={`portfolio-section about${isActive ? ' is-active active' : ''}`}
    >
      <div className="container section-content content-about">
        <div className="section-heading">
          <h2 className="h2 article-title">{profile.aboutHeading}</h2>
        </div>

        <div className="about-grid">
          <div className="profile-portrait avatar-box">
            <img
              src={buildCloudinaryImageUrl(profile.avatarUrl, { width: 480 })}
              alt={profile.avatarAlt}
              width={280}
              height={320}
              loading="eager"
              decoding="async"
            />
          </div>

          <div className="about-copy">
            <div className="about-text">
              {profile.aboutParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="profile-facts">
              <ul>
                <li>
                  <IonIcon name="chevron-forward-outline" />
                  <strong>Birthday:</strong>
                  <time dateTime={profile.birthdayDateTime}>
                    {profile.birthdayDisplay}
                  </time>
                </li>
                <li>
                  <IonIcon name="chevron-forward-outline" />
                  <strong>Phone:</strong>
                  <a href={profile.phoneHref} className="contact-link">
                    {profile.phone}
                  </a>
                </li>
              </ul>

              <ul>
                <li>
                  <IonIcon name="chevron-forward-outline" />
                  <strong>City:</strong>
                  <address>{profile.location}</address>
                </li>
                <li>
                  <IonIcon name="chevron-forward-outline" />
                  <strong>Email:</strong>
                  <a
                    href={`mailto:${profile.email}`}
                    className="contact-link"
                  >
                    {profile.email}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {visibleInterests.length > 0 && (
        <div className="container section-content content-interests">
          <div className="section-heading">
            <h2 id="title-interests" className="h3">
              {profile.interestsHeading}
            </h2>
          </div>

          <div className="interest-grid">
            {visibleInterests.map((interest) => (
              <div key={interest.id} className="interest-card">
                <div
                  className="icon-box"
                  style={
                    interest.iconColor
                      ? { color: interest.iconColor }
                      : undefined
                  }
                >
                  <IonIcon name={interest.iconName} />
                </div>
                <h3>{interest.title}</h3>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
