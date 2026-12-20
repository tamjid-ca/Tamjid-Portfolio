import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PortfolioShell } from '@/components/portfolio/PortfolioShell';
import { ResumeSection } from '@/components/portfolio/ResumeSection';
import { SkillsSection } from '@/components/portfolio/SkillsSection';
import { V1_PORTFOLIO_SEED_DATA } from '@/seed/v1-portfolio-data';
import { POST as contactPost } from '@/app/api/public/contact/route';
import type { PortfolioPageSlug } from '@/types/portfolio';

describe('Phase 1 — Reference-Based Portfolio Frontend Foundation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the Hero Header, About portrait/facts, and all 8 requested Interests cleanly', () => {
    const { container } = render(
      <PortfolioShell data={V1_PORTFOLIO_SEED_DATA} />
    );

    expect(
      screen.getByRole('heading', { name: 'MD. Tamjid Hossain', level: 1 })
    ).toBeInTheDocument();
    expect(screen.getByText('IT enthusiast')).toBeInTheDocument();
    expect(
      screen.getAllByText('mdtamjidhossain.ca@gmail.com').length
    ).toBeGreaterThan(0);
    expect(screen.getAllByText('123456789').length).toBeGreaterThan(0);
    expect(screen.getByText('March 19, 2015')).toBeInTheDocument();
    expect(screen.getAllByText('Calgary, AB, Canada').length).toBeGreaterThan(0);

    // Exact 8 Interests cards in About section
    const interestTitles = Array.from(
      container.querySelectorAll('.interest-grid .interest-card h3')
    ).map((el) => el.textContent?.trim());
    expect(interestTitles).toEqual([
      'Programming',
      'Web Development',
      'Apps Development',
      'Problem Solving',
      'AI / ML',
      'Creative Projects',
      'Technology Exploration',
      'Open Source Contribution',
    ]);

    // Mobile nav toggle opens and closes mobile navigation drawer
    const mobileToggle = container.querySelector('[data-mobile-nav-btn]');
    expect(mobileToggle).not.toHaveClass('active');
    fireEvent.click(mobileToggle!);
    expect(mobileToggle).toHaveClass('active');
    expect(container.querySelector('[data-mobile-nav-drawer]')).not.toBeNull();
    fireEvent.click(mobileToggle!);
    expect(mobileToggle).not.toHaveClass('active');
  });

  it('switches active sections, enforces canonical no-blog navigation, and collapses header when tabs are clicked', () => {
    const dataWithLegacyNav = {
      ...V1_PORTFOLIO_SEED_DATA,
      navigationItems: [
        ...V1_PORTFOLIO_SEED_DATA.navigationItems,
        {
          id: 'nav-blog-legacy',
          label: 'Blog',
          slug: 'blog' as unknown as PortfolioPageSlug,
          displayOrder: 9,
          visible: true,
          isDefault: false,
        },
        {
          id: 'nav-unknown-legacy',
          label: 'Legacy Unknown',
          slug: 'legacy-unknown' as unknown as PortfolioPageSlug,
          displayOrder: 10,
          visible: true,
          isDefault: false,
        },
      ],
    };

    const { container } = render(<PortfolioShell data={dataWithLegacyNav} />);

    // Desktop nav only renders canonical 8 items (no Blog)
    const desktopNavLabels = Array.from(
      container.querySelectorAll('[data-nav-link]')
    ).map((el) => el.textContent?.trim());
    expect(desktopNavLabels).toEqual([
      'Home',
      'About',
      'Education',
      'Experience',
      'Projects',
      'Skills',
      'Resume',
      'Contact',
    ]);
    expect(screen.queryByRole('button', { name: 'Blog' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Legacy Unknown' })).toBeNull();

    // Mobile drawer also filters out Blog and non-canonical slugs
    fireEvent.click(container.querySelector('[data-mobile-nav-btn]')!);
    const mobileNavLabels = Array.from(
      container.querySelectorAll('[data-mobile-nav-link]')
    ).map((el) => el.textContent?.trim());
    expect(mobileNavLabels).toEqual(desktopNavLabels);
    fireEvent.click(container.querySelector('[data-mobile-nav-btn]')!);

    const siteShell = container.querySelector('.site-shell');
    const aboutSection = container.querySelector('section[data-page="about"]');
    const educationSection = container.querySelector(
      'section[data-page="education"]'
    );
    const experienceSection = container.querySelector(
      'section[data-page="experience"]'
    );
    const portfolioSection = container.querySelector(
      'section[data-page="portfolio"]'
    );
    const skillsSection = container.querySelector(
      'section[data-page="skills"]'
    );
    const resumeSection = container.querySelector(
      'section[data-page="resume"]'
    );
    const contactSection = container.querySelector(
      'section[data-page="contact"]'
    );

    // Default active view is 'home' (hero full-screen, no section active)
    expect(siteShell).not.toHaveClass('is-section-active');
    expect(aboutSection).not.toHaveClass('active');

    fireEvent.click(screen.getByRole('button', { name: 'About' }));
    expect(siteShell).toHaveClass('is-section-active');
    expect(aboutSection).toHaveClass('active');
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);

    fireEvent.click(screen.getByRole('button', { name: 'Education' }));
    expect(educationSection).toHaveClass('active');
    expect(aboutSection).not.toHaveClass('active');

    fireEvent.click(screen.getByRole('button', { name: 'Experience' }));
    expect(experienceSection).toHaveClass('active');

    fireEvent.click(screen.getByRole('button', { name: 'Projects' }));
    expect(portfolioSection).toHaveClass('active');

    fireEvent.click(screen.getByRole('button', { name: 'Skills' }));
    expect(skillsSection).toHaveClass('active');

    fireEvent.click(screen.getByRole('button', { name: 'Resume' }));
    expect(resumeSection).toHaveClass('active');

    fireEvent.click(screen.getByRole('button', { name: 'Contact' }));
    expect(contactSection).toHaveClass('active');

    // Clicking Home returns to hero mode
    fireEvent.click(screen.getByRole('button', { name: 'Home' }));
    expect(siteShell).not.toHaveClass('is-section-active');
  });

  it('opens and closes the Project Details modal dialog with project stack and links', () => {
    const { container } = render(
      <PortfolioShell data={V1_PORTFOLIO_SEED_DATA} />
    );

    const modalContainer = container.querySelector('[data-project-modal]');
    expect(modalContainer).not.toHaveClass('active');

    const detailButtons = container.querySelectorAll(
      '[data-project-detail-btn]'
    );
    expect(detailButtons).toHaveLength(9);

    // Click second project (Orizon)
    fireEvent.click(detailButtons[1]!);
    expect(modalContainer).toHaveClass('active');

    const modalTitle = container.querySelector('[data-modal-title]');
    expect(modalTitle?.textContent).toBe('Orizon');

    // Close via Escape key
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(modalContainer).not.toHaveClass('active');

    // Reopen and close via close button
    fireEvent.click(detailButtons[2]!);
    expect(modalContainer).toHaveClass('active');
    expect(modalTitle?.textContent).toBe('Fundo');

    const closeBtn = container.querySelector('[data-modal-close-btn]');
    fireEvent.click(closeBtn!);
    expect(modalContainer).not.toHaveClass('active');
  });

  it('renders Education, Online Certifications, Experience, Competitions, and categorized Skills without progress bars', () => {
    const { container } = render(
      <PortfolioShell data={V1_PORTFOLIO_SEED_DATA} />
    );

    expect(
      screen.getByText(/ALCA — Grade 5 — Technology & Programming Track/i)
    ).toBeInTheDocument();
    expect(screen.getByText('2021 — 2026')).toBeInTheDocument();
    expect(screen.getAllByText(/Creative director/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Art director/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Web designer/i).length).toBeGreaterThan(0);

    // Verify categorized skills structure and absence of progress bars/percentages
    const panelHeadings = Array.from(
      container.querySelectorAll('.skill-groups .skill-panel h3')
    ).map((el) => el.textContent?.trim());
    expect(panelHeadings).toEqual([
      'Languages and Databases',
      'Frameworks',
      'Tools',
      'CS Fundamentals',
    ]);

    const skillTiles = container.querySelectorAll('.skill-items .skill-item');
    expect(skillTiles).toHaveLength(V1_PORTFOLIO_SEED_DATA.skills.length);
    expect(container.querySelectorAll('.skill-logo')).toHaveLength(
      V1_PORTFOLIO_SEED_DATA.skills.length
    );
    expect(container.querySelectorAll('.skill-label')).toHaveLength(
      V1_PORTFOLIO_SEED_DATA.skills.length
    );

    expect(container.querySelectorAll('.skill-progress-bg')).toHaveLength(0);
    expect(container.querySelectorAll('.skill-progress-fill')).toHaveLength(0);
    expect(container.querySelectorAll('.skill-items data')).toHaveLength(0);
  });

  it('orders skill panels by siteSettings.skillCategories and appends custom admin categories', () => {
    const { container } = render(
      <SkillsSection
        isActive
        profile={V1_PORTFOLIO_SEED_DATA.profile}
        skillCategories={[
          'Tools',
          'Languages and Databases',
          'Frameworks',
          'CS Fundamentals',
        ]}
        skills={[
          ...V1_PORTFOLIO_SEED_DATA.skills,
          {
            id: 'skill-custom-cloud',
            name: 'Docker',
            category: 'Cloud & DevOps',
            iconName: 'layers-outline',
            displayOrder: 99,
            visible: true,
          },
        ]}
      />
    );

    const panelHeadings = Array.from(
      container.querySelectorAll('.skill-groups .skill-panel h3')
    ).map((el) => el.textContent?.trim());
    expect(panelHeadings).toEqual([
      'Tools',
      'Languages and Databases',
      'Frameworks',
      'CS Fundamentals',
      'Cloud & DevOps',
    ]);
    expect(screen.getByText('Docker')).toBeInTheDocument();
  });

  it('renders Resume & Cover Letter cards, supports iframe and formatted content previews, and hides invalid #/empty links', () => {
    const { container } = render(
      <PortfolioShell data={V1_PORTFOLIO_SEED_DATA} />
    );

    const cards = container.querySelectorAll('.document-grid .document-card');
    expect(cards).toHaveLength(2);

    const resumeCard = cards[0] as HTMLElement;
    const coverLetterCard = cards[1] as HTMLElement;

    // Resume card has both Preview and valid Open document link
    expect(within(resumeCard).getByText('Resume / CV')).toBeInTheDocument();
    expect(
      within(resumeCard).getByRole('button', { name: /Preview/i })
    ).toBeInTheDocument();
    expect(
      within(resumeCard).getByRole('link', { name: /Open document/i })
    ).toHaveAttribute('href', 'https://github.com/tamjid-ca');

    // Cover Letter card has Preview button and NO broken Open document link
    expect(
      within(coverLetterCard).getByText('Cover Letter')
    ).toBeInTheDocument();
    expect(
      within(coverLetterCard).getByRole('button', { name: /Preview/i })
    ).toBeInTheDocument();
    expect(
      within(coverLetterCard).queryByRole('link', { name: /Open document/i })
    ).toBeNull();

    // Clicking Preview on Cover Letter opens modal with multi-paragraph content and NO iframe
    const modal = container.querySelector('[data-resume-modal]') as HTMLElement;
    expect(modal).not.toHaveClass('active');

    fireEvent.click(
      within(coverLetterCard).getByRole('button', { name: /Preview/i })
    );
    expect(modal).toHaveClass('active');

    const contentViewer = modal.querySelector('[data-resume-content]');
    expect(contentViewer).not.toBeNull();
    expect(contentViewer?.querySelectorAll('p').length).toBeGreaterThanOrEqual(4);
    expect(contentViewer?.textContent).toContain(
      'Dear Hiring Team or Collaborator,'
    );
    expect(modal.querySelector('iframe.document-frame')).toBeNull();
    expect(
      within(modal).queryByRole('link', { name: /Open Full Resource/i })
    ).toBeNull();

    // Close via Escape, then Preview Resume / CV with iframe + Open Full Resource
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(modal).not.toHaveClass('active');

    fireEvent.click(
      within(resumeCard).getByRole('button', { name: /Preview/i })
    );
    expect(modal).toHaveClass('active');
    const iframe = modal.querySelector('iframe.document-frame');
    expect(iframe).not.toBeNull();
    expect(iframe).toHaveAttribute('src', 'https://github.com/tamjid-ca');
    expect(
      within(modal).getByRole('link', { name: /Open Full Resource/i })
    ).toHaveAttribute('href', 'https://github.com/tamjid-ca');

    fireEvent.click(container.querySelector('[data-resume-modal-close]')!);
    expect(modal).not.toHaveClass('active');
  });

  it('hides invalid # URLs and supports local /... PDF iframe previews cleanly in ResumeSection', () => {
    const { container } = render(
      <ResumeSection
        isActive
        profile={V1_PORTFOLIO_SEED_DATA.profile}
        resumeDocuments={[
          {
            id: 'doc-hash-inline',
            title: 'Inline Statement',
            description: 'Inline letter with # placeholder URL.',
            documentType: 'cover-letter',
            content: 'First paragraph.\n\nSecond paragraph.',
            fileUrl: '#',
            iconName: 'mail-outline',
            displayOrder: 1,
            visible: true,
          },
          {
            id: 'doc-local-pdf',
            title: 'Local CV PDF',
            description: 'Hosted locally under /assets.',
            documentType: 'resume',
            fileUrl: '/assets/tamjid-cv.pdf',
            iconName: 'document-text-outline',
            displayOrder: 2,
            visible: true,
          },
        ]}
      />
    );

    const cards = container.querySelectorAll('.document-card');
    expect(
      within(cards[0] as HTMLElement).queryByRole('link', {
        name: /Open document/i,
      })
    ).toBeNull();
    const localLink = within(cards[1] as HTMLElement).getByRole('link', {
      name: /Open document/i,
    });
    expect(localLink).toHaveAttribute('href', '/assets/tamjid-cv.pdf');
    expect(localLink).not.toHaveAttribute('target');

    fireEvent.click(
      within(cards[0] as HTMLElement).getByRole('button', { name: /Preview/i })
    );
    const modal = container.querySelector('[data-resume-modal]') as HTMLElement;
    expect(modal.querySelector('iframe')).toBeNull();
    expect(modal.querySelectorAll('[data-resume-content] p')).toHaveLength(2);

    fireEvent.click(
      within(cards[1] as HTMLElement).getByRole('button', { name: /Preview/i })
    );
    expect(modal.querySelector('iframe.document-frame')).toHaveAttribute(
      'src',
      '/assets/tamjid-cv.pdf'
    );
  });

  it('filters Projects via both desktop filter buttons and mobile select dropdown', () => {
    const { container } = render(
      <PortfolioShell data={V1_PORTFOLIO_SEED_DATA} />
    );

    const getActiveProjects = () =>
      container.querySelectorAll('.project-item.active');

    // All 9 projects active initially
    expect(getActiveProjects()).toHaveLength(9);

    // Filter by Web design via desktop filter button
    const filterButtons = container.querySelectorAll('[data-filter-btn]');
    const webDesignBtn = Array.from(filterButtons).find(
      (btn) => btn.textContent === 'Web design'
    );
    fireEvent.click(webDesignBtn!);
    expect(getActiveProjects()).toHaveLength(3);

    // Filter by Applications via mobile custom dropdown
    const selectToggle = container.querySelector('[data-select]');
    fireEvent.click(selectToggle!);
    expect(selectToggle).toHaveClass('active');

    const selectItems = container.querySelectorAll('[data-select-item]');
    const appsSelectBtn = Array.from(selectItems).find(
      (btn) => btn.textContent === 'Applications'
    );
    fireEvent.click(appsSelectBtn!);
    expect(selectToggle).not.toHaveClass('active');
    expect(getActiveProjects()).toHaveLength(2);

    // Filter by Web development
    const webDevBtn = Array.from(filterButtons).find(
      (btn) => btn.textContent === 'Web development'
    );
    fireEvent.click(webDevBtn!);
    expect(getActiveProjects()).toHaveLength(4);
  });

  it('validates Contact form inputs and submits to /api/public/contact', async () => {
    const fetchSpy = vi
      .spyOn(global, 'fetch')
      .mockResolvedValue(
        new Response(JSON.stringify({ ok: true }), { status: 200 })
      );
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    const { container } = render(
      <PortfolioShell data={V1_PORTFOLIO_SEED_DATA} />
    );

    const submitBtn = container.querySelector(
      '[data-form-btn]'
    ) as HTMLButtonElement;
    expect(submitBtn).toBeDisabled();

    fireEvent.change(screen.getByPlaceholderText('Full name'), {
      target: { value: 'John Doe' },
    });
    expect(submitBtn).toBeDisabled();

    fireEvent.change(screen.getByPlaceholderText('Email address'), {
      target: { value: 'john@example.com' },
    });
    expect(submitBtn).toBeDisabled();

    fireEvent.change(screen.getByPlaceholderText('Your Message'), {
      target: { value: 'Hello Tamjid!' },
    });
    expect(submitBtn).not.toBeDisabled();

    fireEvent.submit(container.querySelector('[data-form]')!);

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        '/api/public/contact',
        expect.objectContaining({
          method: 'POST',
        })
      );
    });

    expect(alertSpy).toHaveBeenCalledWith('Message sent successfully!');
    fetchSpy.mockRestore();
    alertSpy.mockRestore();
  });

  it('validates /api/public/contact route handler payloads', async () => {
    const badReq = new Request('http://localhost:3000/api/public/contact', {
      method: 'POST',
      body: JSON.stringify({
        fullname: '',
        email: 'not-an-email',
        message: '',
      }),
    });
    const badRes = await contactPost(badReq);
    expect(badRes.status).toBe(400);

    const goodReq = new Request('http://localhost:3000/api/public/contact', {
      method: 'POST',
      body: JSON.stringify({
        fullname: 'Jane Doe',
        email: 'jane@example.com',
        message: 'Great portfolio!',
      }),
    });
    const goodRes = await contactPost(goodReq);
    expect(goodRes.status).toBe(200);
  });
});
