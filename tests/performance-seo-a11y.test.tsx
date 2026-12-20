import fs from 'fs';
import path from 'path';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import HomePage from '@/app/(public)/page';
import { generateMetadata } from '@/app/layout';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { PortfolioShell } from '@/components/portfolio/PortfolioShell';
import { buildPortfolioStructuredData } from '@/lib/seo/structured-data';
import { V1_PORTFOLIO_SEED_DATA } from '@/seed/v1-portfolio-data';

describe('Phase 9 — Performance, SEO, Structured Data & Accessibility', () => {
  it('generates canonical sitemap.xml entries', () => {
    const entries = sitemap();
    expect(entries).toHaveLength(1);
    expect(entries[0]?.url).toContain('https://');
    expect(entries[0]?.priority).toBe(1);
    expect(entries[0]?.changeFrequency).toBe('weekly');
  });

  it('generates robots.txt rules allowing public routes and disallowing /admin and /api', () => {
    const config = robots();
    const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
    expect(rules[0]?.allow).toBe('/');
    expect(rules[0]?.disallow).toEqual(
      expect.arrayContaining(['/admin', '/admin/', '/api', '/api/'])
    );
    expect(config.sitemap).toMatch(/\/sitemap\.xml$/);
  });

  it('builds Schema.org Person, WebSite, and ItemList JSON-LD structured data and injects it on HomePage', async () => {
    const jsonLd = buildPortfolioStructuredData(V1_PORTFOLIO_SEED_DATA);
    expect(jsonLd['@context']).toBe('https://schema.org');
    expect(jsonLd['@graph']).toHaveLength(3);

    const personNode = jsonLd['@graph'][0] as {
      '@type': string;
      name: string;
      knowsAbout: string[];
    };
    expect(personNode['@type']).toBe('Person');
    expect(personNode.name).toBe('MD. Tamjid Hossain');
    expect(personNode.knowsAbout).toContain('Python');

    const pageElement = await HomePage();
    const { container } = render(pageElement);
    const ldScript = container.querySelector('script[data-json-ld="portfolio"]');
    expect(ldScript).not.toBeNull();
    expect(ldScript?.textContent).toContain('MD. Tamjid Hossain');
  });

  it('enriches generateMetadata() with canonical URL, robots, OpenGraph, and Twitter card fields', async () => {
    const meta = await generateMetadata();
    expect(meta.metadataBase).toBeInstanceOf(URL);
    expect(meta.alternates?.canonical).toBe('/');
    expect(meta.openGraph?.siteName).toBe('MD. Tamjid Hossain');
    expect(meta.twitter).toBeDefined();
  });

  it('enforces WCAG keyboard skip-link, semantic landmarks, accessible dialogs/icons, and above/below-the-fold image loading attributes', () => {
    const dataWithSkillLogo = {
      ...V1_PORTFOLIO_SEED_DATA,
      skills: V1_PORTFOLIO_SEED_DATA.skills.map((skill, index) =>
        index === 0
          ? { ...skill, logoUrl: '/assets/images/python-logo.png' }
          : skill
      ),
    };

    const { container } = render(<PortfolioShell data={dataWithSkillLogo} />);

    // Skip link & target landmark
    const skipLink = screen.getByRole('link', {
      name: /Skip to main content/i,
    });
    expect(skipLink).toHaveAttribute('href', '#main-portfolio-content');
    expect(container.querySelector('#main-portfolio-content')).not.toBeNull();

    // Semantic landmarks & no-blog navigation
    expect(container.querySelector('main')).not.toBeNull();
    expect(container.querySelector('header#header')).not.toBeNull();
    expect(
      container.querySelector('nav[aria-label="Primary Portfolio Navigation"]')
    ).not.toBeNull();
    expect(screen.queryByRole('button', { name: /Blog/i })).toBeNull();

    // Accessible resume dialog attributes & decorative icons
    const resumeDialog = container.querySelector(
      '[data-resume-modal] section[role="dialog"]'
    );
    expect(resumeDialog).toHaveAttribute('aria-modal', 'true');
    expect(resumeDialog).toHaveAttribute('aria-label', 'Document Preview');

    const ionIcons = Array.from(container.querySelectorAll('.ion-icon'));
    expect(ionIcons.length).toBeGreaterThan(0);
    for (const icon of ionIcons) {
      expect(icon).toHaveAttribute('aria-hidden', 'true');
    }

    // Image alt and loading attributes (including skill logo images)
    const allImages = Array.from(container.querySelectorAll('img'));
    expect(allImages.length).toBeGreaterThan(10);
    for (const img of allImages) {
      expect(img.hasAttribute('alt')).toBe(true);
      expect(img.getAttribute('alt')?.trim().length).toBeGreaterThan(0);
    }

    const avatarImg = container.querySelector('.avatar-box img');
    expect(avatarImg?.getAttribute('loading')).toBe('eager');

    const projectImg = container.querySelector('.project-img img');
    expect(projectImg?.getAttribute('loading')).toBe('lazy');

    const skillImg = container.querySelector('.skill-logo img');
    expect(skillImg?.getAttribute('loading')).toBe('lazy');
  });

  it('removes leftover #BLOG and skill progress bar rules from globals.css while keeping theme tokens and responsive breakpoints', () => {
    const cssPath = path.join(process.cwd(), 'src/app/globals.css');
    const css = fs.readFileSync(cssPath, 'utf8');

    expect(css).not.toMatch(/#BLOG|\.blog-posts|\.blog-post-item|\.blog-banner-box/);
    expect(css).not.toMatch(/\.skill-progress-bg|\.skill-progress-fill/);
    expect(css).toContain('[data-theme="light"]');
    expect(css).toContain('--orange-yellow-crayola');
    expect(css).toContain('--border-gradient-onyx');
    expect(css).toContain('@media (max-width: 991px)');
    expect(css).toContain('@media (max-width: 767px)');
    expect(css).toContain('@media (max-width: 359px)');
  });
});
