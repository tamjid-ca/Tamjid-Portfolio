'use client';

import React from 'react';
import type {
  CertificationDTO,
  EducationDTO,
  ProfileDTO,
} from '@/types/portfolio';
import { buildCloudinaryImageUrl } from '@/lib/cloudinary/url';
import { IonIcon } from '@/components/ui/IonIcon';

interface EducationSectionProps {
  isActive: boolean;
  profile: ProfileDTO;
  education: EducationDTO[];
  certifications: CertificationDTO[];
}

export function EducationSection({
  isActive,
  profile,
  education,
  certifications,
}: EducationSectionProps) {
  const visibleEducation = [...education]
    .filter((item) => item.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const visibleCertifications = [...certifications]
    .filter((item) => item.status === 'published')
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <section
      id="education"
      data-page="education"
      className={`portfolio-section education${isActive ? ' is-active active' : ''}`}
    >
      <div className="container section-content">
        <div className="section-heading">
          <h2 className="h2 article-title">{profile.educationHeading}</h2>
        </div>

        <div className="education-grid">
          {visibleEducation.map((item) => {
            const titleParts = [
              item.institution,
              item.degree,
              item.department,
            ].filter(Boolean);
            const headingText = titleParts.join(' — ');

            return (
              <article key={item.id} className="education-card timeline-item">
                {item.logoUrl ? (
                  <div className="education-cover">
                    <img
                      src={buildCloudinaryImageUrl(item.logoUrl, {
                        width: 480,
                      })}
                      alt={item.institution}
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="education-cover education-cover-placeholder">
                    <div className="icon-box">
                      <IonIcon name="book-outline" />
                    </div>
                    <span className="education-badge">{item.institution}</span>
                  </div>
                )}

                <div className="education-body">
                  <h3 className="education-institution timeline-item-title">
                    {item.websiteUrl ? (
                      <a
                        href={item.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {headingText}
                      </a>
                    ) : (
                      headingText
                    )}
                  </h3>
                  <p className="education-degree">
                    <em>{item.degree}</em>
                    {item.department ? ` (${item.department})` : ''}
                  </p>
                  <h4 className="education-period">
                    <span>{item.dateRange}</span>
                  </h4>
                  <p className="education-description timeline-text">
                    {item.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {visibleCertifications.length > 0 && (
        <div className="container section-content">
          <div className="section-heading">
            <h2 className="h3">{profile.certificationsHeading}</h2>
          </div>

          <div className="certificate-grid">
            {visibleCertifications.map((cert) => (
              <article key={cert.id} className="certificate-card">
                <div className="certificate-visual">
                  {cert.imageUrl ? (
                    <img
                      src={buildCloudinaryImageUrl(cert.imageUrl, {
                        width: 560,
                      })}
                      alt={cert.imageAlt || cert.title}
                      loading="lazy"
                    />
                  ) : (
                    <div className="certificate-placeholder">
                      <div className="icon-box">
                        <IonIcon name="ribbon-outline" />
                      </div>
                      <span className="certificate-issuer-tag">
                        {cert.issuer}
                      </span>
                    </div>
                  )}
                </div>

                <div className="certificate-caption">
                  <div className="certificate-info">
                    <h4>{cert.title}</h4>
                    <p className="certificate-meta">
                      {cert.issuer}
                      {cert.dateDisplay ? ` • ${cert.dateDisplay}` : ''}
                    </p>
                  </div>

                  {cert.verificationUrl && (
                    <a
                      href={cert.verificationUrl}
                      className="certificate-link"
                      aria-label={`Open ${cert.title} certificate`}
                      target={
                        cert.verificationUrl.startsWith('http')
                          ? '_blank'
                          : undefined
                      }
                      rel={
                        cert.verificationUrl.startsWith('http')
                          ? 'noopener noreferrer'
                          : undefined
                      }
                    >
                      <IonIcon name="link-outline" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
