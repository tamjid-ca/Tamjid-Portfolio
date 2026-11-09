import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PortfolioShell } from '@/components/portfolio/PortfolioShell';
import { V1_PORTFOLIO_SEED_DATA } from '@/seed/v1-portfolio-data';
import { POST as contactPost } from '@/app/api/public/contact/route';

describe('Phase 1 — Reference-Based Portfolio Frontend Foundation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the Hero Header, About portrait/facts, and Interests grid with authentic Tamjid data', () => {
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

    // Interests cards in About section
    expect(screen.getByText('Web Development')).toBeInTheDocument();
    expect(screen.getByText('Python & Java Programming')).toBeInTheDocument();

    // Mobile nav toggle opens and closes mobile navigation drawer
    const mobileToggle = container.querySelector('[data-mobile-nav-btn]');
    expect(mobileToggle).not.toHaveClass('active');
    fireEvent.click(mobileToggle!);
    expect(mobileToggle).toHaveClass('active');
    expect(container.querySelector('[data-mobile-nav-drawer]')).not.toBeNull();
    fireEvent.click(mobileToggle!);
    expect(mobileToggle).not.toHaveClass('active');
  });

  it('switches active sections and collapses header when navigation tabs are clicked', () => {
    const { container } = render(
      <PortfolioShell data={V1_PORTFOLIO_SEED_DATA} />
    );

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

  it('renders Education, Online Certifications, Experience, Competitions, and Skills with progress bars', () => {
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

    const skillFills = container.querySelectorAll('.skill-progress-fill');
    expect(skillFills).toHaveLength(8);
    expect(skillFills[0]).toHaveStyle({ width: '80%' });
    expect(skillFills[1]).toHaveStyle({ width: '75%' });
    expect(skillFills[2]).toHaveStyle({ width: '70%' });
    expect(skillFills[4]).toHaveStyle({ width: '90%' });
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
