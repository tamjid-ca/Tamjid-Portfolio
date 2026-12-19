'use client';

import React, { useState, useEffect, useCallback } from 'react';
import type { ProfileDTO, ResumeDocumentDTO } from '@/types/portfolio';
import { IonIcon } from '@/components/ui/IonIcon';

interface ResumeSectionProps {
  isActive: boolean;
  profile: ProfileDTO;
  resumeDocuments: ResumeDocumentDTO[];
}

export function ResumeSection({
  isActive,
  profile,
  resumeDocuments,
}: ResumeSectionProps) {
  const [activeDoc, setActiveDoc] = useState<ResumeDocumentDTO | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const visibleDocuments = [...resumeDocuments]
    .filter((doc) => doc.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const openPreview = (doc: ResumeDocumentDTO) => {
    setActiveDoc(doc);
    setIsPreviewOpen(true);
  };

  const closePreview = useCallback(() => {
    setIsPreviewOpen(false);
  }, []);

  useEffect(() => {
    if (!isPreviewOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closePreview();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPreviewOpen, closePreview]);

  const displayedDoc = activeDoc ?? visibleDocuments[0] ?? null;

  return (
    <section
      id="links"
      data-page="resume"
      className={`portfolio-section resume${isActive ? ' is-active active' : ''}`}
    >
      <div className="container section-content">
        <div className="section-heading">
          <h2 className="h2 article-title">{profile.resumeHeading}</h2>
        </div>

        <div className="document-grid">
          {visibleDocuments.map((doc) => (
            <article key={doc.id} className="document-card">
              <div className="document-icon icon-box">
                <IonIcon name={doc.iconName} />
              </div>

              <h3>{doc.title}</h3>
              <p>{doc.description}</p>

              <div className="document-actions">
                <button
                  type="button"
                  className="button button-secondary"
                  data-resume-preview-btn
                  onClick={() => openPreview(doc)}
                >
                  Preview
                </button>
                <a
                  href={doc.fileUrl}
                  className="button button-primary"
                  target={doc.fileUrl.startsWith('http') ? '_blank' : undefined}
                  rel={
                    doc.fileUrl.startsWith('http')
                      ? 'noopener noreferrer'
                      : undefined
                  }
                >
                  Open document
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div
        className={`modal-container${isPreviewOpen ? ' active' : ''}`}
        data-resume-modal
      >
        <div
          className={`overlay${isPreviewOpen ? ' active' : ''}`}
          onClick={closePreview}
        />

        <section
          className="project-dialog-panel resume-dialog-panel"
          role="dialog"
          aria-modal="true"
          aria-label="Document Preview"
        >
          <div className="dialog-header">
            <h2>{displayedDoc?.title ?? 'Resume Preview'}</h2>
            <button
              type="button"
              className="dialog-close modal-close-btn"
              data-resume-modal-close
              aria-label="Close preview"
              onClick={closePreview}
            >
              <IonIcon name="close-outline" />
            </button>
          </div>

          <div className="dialog-body">
            {displayedDoc && (
              <>
                <p className="dialog-description">{displayedDoc.description}</p>
                {displayedDoc.fileUrl.endsWith('.pdf') ||
                displayedDoc.fileUrl.startsWith('http') ? (
                  <div className="document-frame-shell">
                    <iframe
                      src={displayedDoc.fileUrl}
                      title={`${displayedDoc.title} preview`}
                      className="document-frame"
                      loading="lazy"
                    />
                  </div>
                ) : null}
                <div className="document-actions">
                  <a
                    href={displayedDoc.fileUrl}
                    className="button button-primary"
                    target={
                      displayedDoc.fileUrl.startsWith('http')
                        ? '_blank'
                        : undefined
                    }
                    rel={
                      displayedDoc.fileUrl.startsWith('http')
                        ? 'noopener noreferrer'
                        : undefined
                    }
                  >
                    <IonIcon name="open-outline" />
                    <span>Open Full Resource</span>
                  </a>
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </section>
  );
}
