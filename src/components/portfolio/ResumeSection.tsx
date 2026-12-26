'use client';

import React, { useState, useEffect, useCallback } from 'react';
import type { ProfileDTO, ResumeDocumentDTO } from '@/types/portfolio';
import { IonIcon } from '@/components/ui/IonIcon';

interface ResumeSectionProps {
  isActive: boolean;
  profile: ProfileDTO;
  resumeDocuments: ResumeDocumentDTO[];
}

function isValidDocumentUrl(url?: string): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed === '#') return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    (trimmed.startsWith('/') && !trimmed.startsWith('//'))
  );
}

function isExternalHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://');
}

function parseDocumentParagraphs(content?: string): string[] {
  if (!content) return [];
  return content
    .split(/\r?\n\r?\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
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
  const displayedFileUrl = isValidDocumentUrl(displayedDoc?.fileUrl)
    ? displayedDoc.fileUrl.trim()
    : null;
  const displayedDownloadUrl = isValidDocumentUrl(displayedDoc?.downloadUrl)
    ? displayedDoc.downloadUrl.trim()
    : null;
  const displayedContentParagraphs = parseDocumentParagraphs(
    displayedDoc?.content
  );
  const showDistinctDownloadAction =
    displayedDownloadUrl !== null && displayedDownloadUrl !== displayedFileUrl;

  return (
    <section
      id="links"
      data-page="resume"
      className={`portfolio-section resume${isActive ? ' is-active active' : ''}`}
    >
      <div className="container section-content content-links">
        <div className="section-heading">
          <h2 id="title-links" className="h2 article-title">
            {profile.resumeHeading}
          </h2>
        </div>

        <div className="document-grid">
          {visibleDocuments.map((doc) => {
            const validFileUrl = isValidDocumentUrl(doc.fileUrl)
              ? doc.fileUrl.trim()
              : null;
            const validDownloadUrl = isValidDocumentUrl(doc.downloadUrl)
              ? doc.downloadUrl.trim()
              : null;
            const hasInlineContent =
              parseDocumentParagraphs(doc.content).length > 0;
            const canPreview = validFileUrl !== null || hasInlineContent;

            return (
              <article key={doc.id} className="document-card">
                <div className="document-card-header">
                  <div className="document-icon icon-box">
                    <IonIcon name={doc.iconName} />
                  </div>
                  <h3>{doc.title}</h3>
                </div>

                <p>{doc.description}</p>

                {(canPreview || validFileUrl || validDownloadUrl) && (
                  <div className="document-actions">
                    {canPreview && (
                      <button
                        type="button"
                        className="button button-secondary document-preview-link"
                        data-resume-preview-btn
                        onClick={() => openPreview(doc)}
                      >
                        <IonIcon name="eye-outline" />
                        <span>Preview</span>
                      </button>
                    )}

                    {validFileUrl && (
                      <a
                        href={validFileUrl}
                        className="button button-primary document-action"
                        target={
                          isExternalHttpUrl(validFileUrl) ? '_blank' : undefined
                        }
                        rel={
                          isExternalHttpUrl(validFileUrl)
                            ? 'noopener noreferrer'
                            : undefined
                        }
                      >
                        <IonIcon name="open-outline" />
                        <span>Open document</span>
                      </a>
                    )}

                    {!validFileUrl && validDownloadUrl && (
                      <a
                        href={validDownloadUrl}
                        className="button button-primary document-action"
                        target={
                          isExternalHttpUrl(validDownloadUrl)
                            ? '_blank'
                            : undefined
                        }
                        rel={
                          isExternalHttpUrl(validDownloadUrl)
                            ? 'noopener noreferrer'
                            : undefined
                        }
                      >
                        <IonIcon name="download-outline" />
                        <span>Download</span>
                      </a>
                    )}
                  </div>
                )}
              </article>
            );
          })}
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
            <h2>{displayedDoc?.title ?? 'Document Preview'}</h2>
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

                {displayedContentParagraphs.length > 0 && (
                  <div
                    className="document-content-viewer"
                    data-resume-content
                  >
                    {displayedContentParagraphs.map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>
                )}

                {displayedFileUrl && (
                  <div className="document-frame-shell">
                    <iframe
                      src={displayedFileUrl}
                      title={`${displayedDoc.title} preview`}
                      className="document-frame"
                      loading="lazy"
                    />
                  </div>
                )}

                {(displayedFileUrl || showDistinctDownloadAction) && (
                  <div className="document-actions">
                    {displayedFileUrl && (
                      <a
                        href={displayedFileUrl}
                        className="button button-primary"
                        target={
                          isExternalHttpUrl(displayedFileUrl)
                            ? '_blank'
                            : undefined
                        }
                        rel={
                          isExternalHttpUrl(displayedFileUrl)
                            ? 'noopener noreferrer'
                            : undefined
                        }
                      >
                        <IonIcon name="open-outline" />
                        <span>Open Full Resource</span>
                      </a>
                    )}

                    {showDistinctDownloadAction && displayedDownloadUrl && (
                      <a
                        href={displayedDownloadUrl}
                        className="button button-secondary"
                        target={
                          isExternalHttpUrl(displayedDownloadUrl)
                            ? '_blank'
                            : undefined
                        }
                        rel={
                          isExternalHttpUrl(displayedDownloadUrl)
                            ? 'noopener noreferrer'
                            : undefined
                        }
                      >
                        <IonIcon name="download-outline" />
                        <span>Download</span>
                      </a>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </div>
    </section>
  );
}
