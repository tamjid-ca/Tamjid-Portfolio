'use client';

import React, { useState, useEffect, useCallback } from 'react';
import type { ProfileDTO, ProjectDTO } from '@/types/portfolio';
import { buildCloudinaryImageUrl } from '@/lib/cloudinary/url';
import { IonIcon } from '@/components/ui/IonIcon';

interface PortfolioSectionProps {
  isActive: boolean;
  profile: ProfileDTO;
  projects: ProjectDTO[];
  categories: string[];
}

export function PortfolioSection({
  isActive,
  profile,
  projects,
  categories,
}: PortfolioSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectLabel, setSelectLabel] = useState<string>('Select category');
  const [isSelectOpen, setIsSelectOpen] = useState<boolean>(false);
  const [activeProject, setActiveProject] = useState<ProjectDTO | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const publishedProjects = [...projects]
    .filter((project) => project.status === 'published')
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const handleFilterSelect = (categoryLabel: string) => {
    const normalized = categoryLabel.toLowerCase();
    setSelectedCategory(normalized);
    setSelectLabel(categoryLabel);
    setIsSelectOpen(false);
  };

  const openProjectModal = (project: ProjectDTO) => {
    setActiveProject(project);
    setIsModalOpen(true);
  };

  const closeProjectModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeProjectModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen, closeProjectModal]);

  const displayedProject = activeProject;

  return (
    <section
      id="portfolio"
      data-page="portfolio"
      className={`portfolio-section portfolio${isActive ? ' is-active active' : ''}`}
    >
      <div className="container section-content">
        <div className="section-heading">
          <h2 className="h2 article-title">{profile.portfolioHeading}</h2>
        </div>

        <ul className="project-filters filter-list">
          {categories.map((category) => {
            const isCategoryActive =
              selectedCategory === category.toLowerCase();
            return (
              <li key={category} className="filter-item">
                <button
                  type="button"
                  className={isCategoryActive ? 'active is-active' : undefined}
                  data-filter-btn
                  onClick={() => handleFilterSelect(category)}
                >
                  {category}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="filter-select-box">
          <button
            type="button"
            className={`filter-select${isSelectOpen ? ' active' : ''}`}
            data-select
            aria-expanded={isSelectOpen}
            onClick={() => setIsSelectOpen((prev) => !prev)}
          >
            <div className="select-value" data-selecct-value>
              {selectLabel}
            </div>

            <div className="select-icon">
              <IonIcon name="chevron-down" />
            </div>
          </button>

          <ul className="select-list">
            {categories.map((category) => (
              <li key={category} className="select-item">
                <button
                  type="button"
                  data-select-item
                  onClick={() => handleFilterSelect(category)}
                >
                  {category}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <ul className="project-grid project-list">
          {publishedProjects.map((project) => {
            const matchesFilter =
              selectedCategory === 'all' ||
              project.filterCategory.toLowerCase() === selectedCategory;

            return (
              <li
                key={project.id}
                className={`project-card project-item${matchesFilter ? ' active' : ''}`}
                data-filter-item
                data-category={project.filterCategory}
              >
                <div className="project-card-header">
                  <h3 className="project-title">{project.title}</h3>
                  <p className="project-category">{project.category}</p>
                </div>

                <div className="project-visual project-img">
                  <img
                    src={buildCloudinaryImageUrl(project.thumbnailUrl, {
                      width: 640,
                    })}
                    alt={project.thumbnailAlt}
                    loading="lazy"
                  />

                  <div className="project-overlay">
                    <button
                      type="button"
                      className="project-trigger"
                      data-project-detail-btn
                      aria-label={`Open ${project.title} project details`}
                      onClick={() => openProjectModal(project)}
                    >
                      <IonIcon name="information-circle-outline" />
                    </button>

                    {project.liveUrl && project.liveUrl !== '#' && (
                      <a
                        href={project.liveUrl}
                        className="project-trigger"
                        aria-label={`Visit ${project.title}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <IonIcon name="open-outline" />
                      </a>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div
        className={`modal-container${isModalOpen ? ' active' : ''}`}
        data-modal-container
        data-project-modal
      >
        <div
          className={`overlay${isModalOpen ? ' active' : ''}`}
          data-overlay
          onClick={closeProjectModal}
        />

        <section
          className="project-dialog-panel"
          role="dialog"
          aria-modal="true"
          aria-label="Project Details"
        >
          <div className="dialog-header">
            <h2 data-modal-title>{displayedProject?.title ?? ''}</h2>
            <button
              type="button"
              className="dialog-close modal-close-btn"
              data-modal-close-btn
              aria-label="Close modal"
              onClick={closeProjectModal}
            >
              <IonIcon name="close-outline" />
            </button>
          </div>

          <div className="dialog-body">
            {displayedProject && (
              <>
                <div className="dialog-visual">
                  <img
                    src={buildCloudinaryImageUrl(
                      displayedProject.thumbnailUrl,
                      { width: 800 }
                    )}
                    alt={displayedProject.thumbnailAlt}
                    loading="lazy"
                  />
                </div>

                <p className="project-stack">
                  <strong>Category:</strong> {displayedProject.category}
                  {displayedProject.technologies &&
                    displayedProject.technologies.length > 0 && (
                      <>
                        {' '}
                        | <strong>Tech Stack:</strong>{' '}
                        {displayedProject.technologies.join(', ')}
                      </>
                    )}
                </p>

                <div className="project-links">
                  {displayedProject.liveUrl &&
                    displayedProject.liveUrl !== '#' && (
                      <a
                        href={displayedProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="button button-primary"
                      >
                        <IonIcon name="open-outline" />
                        <span>Live URL</span>
                      </a>
                    )}
                  {displayedProject.githubUrl && (
                    <a
                      href={displayedProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="button button-secondary"
                    >
                      <IonIcon name="logo-github" />
                      <span>GitHub</span>
                    </a>
                  )}
                </div>

                {(displayedProject.fullDescription ||
                  displayedProject.shortDescription) && (
                  <p className="dialog-description" data-modal-text>
                    {displayedProject.fullDescription ||
                      displayedProject.shortDescription}
                  </p>
                )}
              </>
            )}
          </div>
        </section>
      </div>
    </section>
  );
}
