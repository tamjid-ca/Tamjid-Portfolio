'use client';

import React, { useState } from 'react';
import type { PortfolioDataDTO, PortfolioPageSlug } from '@/types/portfolio';
import {
  Navbar,
  getVisibleCanonicalNavigationItems,
} from '@/components/portfolio/Navbar';
import { AboutSection } from '@/components/portfolio/AboutSection';
import { EducationSection } from '@/components/portfolio/EducationSection';
import { ExperienceSection } from '@/components/portfolio/ExperienceSection';
import { PortfolioSection } from '@/components/portfolio/PortfolioSection';
import { SkillsSection } from '@/components/portfolio/SkillsSection';
import { ResumeSection } from '@/components/portfolio/ResumeSection';
import { ContactSection } from '@/components/portfolio/ContactSection';
import { AmbientBackgroundLoader } from '@/components/animations/AmbientBackgroundLoader';
import { ThemeProvider } from '@/components/theme/ThemeProvider';

interface PortfolioShellProps {
  data: PortfolioDataDTO;
}

export function PortfolioShell({ data }: PortfolioShellProps) {
  const visibleNavItems = getVisibleCanonicalNavigationItems(
    data.navigationItems ?? []
  );

  const defaultNav =
    visibleNavItems.find((item) => item.isDefault)?.slug ??
    visibleNavItems[0]?.slug ??
    'home';

  const [activePage, setActivePage] = useState<PortfolioPageSlug>(defaultNav);

  const resolvedActivePage = visibleNavItems.some(
    (item) => item.slug === activePage
  )
    ? activePage
    : defaultNav;

  const handleNavigate = (page: PortfolioPageSlug) => {
    setActivePage(page);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  };

  const isSectionActive = resolvedActivePage !== 'home';

  return (
    <ThemeProvider
      defaultTheme={data.siteSettings.defaultTheme}
      enableThemeToggle={data.siteSettings.enableThemeToggle}
    >
      <AmbientBackgroundLoader enabled={data.siteSettings.enableThreeD} />
      <a href="#main-portfolio-content" className="skip-to-content-link">
        Skip to main content
      </a>

      <div
        className={`site-shell${isSectionActive ? ' is-section-active' : ''}`}
      >
        <Navbar
          profile={data.profile}
          socialLinks={data.socialLinks ?? []}
          navigationItems={visibleNavItems}
          activePage={resolvedActivePage}
          onNavigate={handleNavigate}
        />

        <main
          className="portfolio-main main-content"
          id="main-portfolio-content"
          tabIndex={-1}
        >
          <AboutSection
            isActive={resolvedActivePage === 'about'}
            profile={data.profile}
            interests={data.interests ?? []}
          />

          <EducationSection
            isActive={resolvedActivePage === 'education'}
            profile={data.profile}
            education={data.education ?? []}
            certifications={data.certifications ?? []}
          />

          <ExperienceSection
            isActive={resolvedActivePage === 'experience'}
            profile={data.profile}
            experience={data.experience ?? []}
            achievements={data.achievements ?? []}
          />

          <PortfolioSection
            isActive={resolvedActivePage === 'portfolio'}
            profile={data.profile}
            projects={data.projects ?? []}
            categories={data.projectCategories ?? ['All']}
          />

          <SkillsSection
            isActive={resolvedActivePage === 'skills'}
            profile={data.profile}
            skills={data.skills ?? []}
            skillCategories={data.siteSettings.skillCategories}
          />

          <ResumeSection
            isActive={resolvedActivePage === 'resume'}
            profile={data.profile}
            resumeDocuments={data.resumeDocuments ?? []}
          />

          <ContactSection
            isActive={resolvedActivePage === 'contact'}
            profile={data.profile}
            siteSettings={data.siteSettings}
            socialLinks={data.socialLinks ?? []}
          />
        </main>
      </div>
    </ThemeProvider>
  );
}
