'use client';

import React, { useState, useEffect } from 'react';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { IonIcon } from '@/components/ui/IonIcon';
import type {
  NavigationItemDTO,
  PortfolioPageSlug,
  ProfileDTO,
  SocialLinkDTO,
} from '@/types/portfolio';

export const CANONICAL_PORTFOLIO_SLUGS = [
  'home',
  'about',
  'education',
  'experience',
  'portfolio',
  'skills',
  'resume',
  'contact',
] as const satisfies readonly PortfolioPageSlug[];

const CANONICAL_PORTFOLIO_SLUG_SET = new Set<string>(CANONICAL_PORTFOLIO_SLUGS);

/**
 * Filters navigation items to visible, canonical portfolio sections,
 * excluding removed legacy slugs such as "blog".
 */
export function getVisibleCanonicalNavigationItems(
  items: NavigationItemDTO[]
): NavigationItemDTO[] {
  return [...items]
    .filter((item) => {
      const normalizedSlug =
        typeof item.slug === 'string' ? item.slug.trim().toLowerCase() : '';
      return (
        item.visible &&
        normalizedSlug !== 'blog' &&
        CANONICAL_PORTFOLIO_SLUG_SET.has(normalizedSlug)
      );
    })
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

interface NavbarProps {
  profile: ProfileDTO;
  socialLinks: SocialLinkDTO[];
  navigationItems: NavigationItemDTO[];
  activePage: PortfolioPageSlug;
  onNavigate: (page: PortfolioPageSlug) => void;
}

export function Navbar({
  profile,
  socialLinks,
  navigationItems,
  activePage,
  onNavigate,
}: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [roleIndex, setRoleIndex] = useState(0);

  const visibleItems = getVisibleCanonicalNavigationItems(navigationItems);

  const visibleSocials = [...socialLinks]
    .filter((link) => link.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const roles =
    profile.taglineRoles && profile.taglineRoles.length > 0
      ? profile.taglineRoles
      : [profile.professionalTitle];

  useEffect(() => {
    if (roles.length <= 1) return;
    const interval = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }, 3200);
    return () => window.clearInterval(interval);
  }, [roles.length]);

  const handleSelectPage = (slug: PortfolioPageSlug) => {
    onNavigate(slug);
    setIsMobileMenuOpen(false);
  };

  return (
    <header
      id="header"
      className={`home-header${activePage !== 'home' ? ' is-compact' : ''}`}
    >
      <div className="container header-container">
        <div className="header-brand-row">
          <h1 className="home-name">
            <button
              type="button"
              className="home-name-btn"
              onClick={() => handleSelectPage('home')}
            >
              {profile.fullName}
            </button>
          </h1>

          <div className="mobile-header-controls">
            <button
              type="button"
              className={`mobile-nav-toggle${isMobileMenuOpen ? ' active' : ''}`}
              data-mobile-nav-btn
              aria-expanded={isMobileMenuOpen}
              aria-label="Toggle navigation menu"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            >
              <IonIcon
                name={isMobileMenuOpen ? 'close-outline' : 'menu-outline'}
              />
            </button>
          </div>
        </div>

        <p className="home-role">
          I&apos;m{' '}
          <span className="home-role-highlight" data-hero-role>
            {profile.professionalTitle}
          </span>
          {roles.length > 1 && activePage === 'home' && (
            <span className="home-role-sub" aria-live="polite">
              {' '}
              • {roles[roleIndex % roles.length]}
            </span>
          )}
        </p>

        <nav
          className="desktop-navigation navbar"
          aria-label="Primary Portfolio Navigation"
        >
          <ul className="nav-list navbar-list">
            {visibleItems.map((item) => {
              const isActive = activePage === item.slug;
              return (
                <li key={item.id} className="navbar-item">
                  <button
                    type="button"
                    className={`nav-link navbar-link${isActive ? ' is-active active' : ''}`}
                    data-nav-link
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleSelectPage(item.slug)}
                  >
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
            <li className="navbar-item navbar-theme-item">
              <ThemeToggle />
            </li>
          </ul>
        </nav>

        {isMobileMenuOpen && (
          <nav
            className="mobile-navigation-drawer"
            data-mobile-nav-drawer
            aria-label="Mobile Portfolio Navigation"
          >
            <ul className="mobile-nav-list">
              {visibleItems.map((item) => {
                const isActive = activePage === item.slug;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`nav-link${isActive ? ' is-active active' : ''}`}
                      data-mobile-nav-link
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => handleSelectPage(item.slug)}
                    >
                      <span>{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        <div className="social-links" aria-label="Social links">
          {visibleSocials.map((social) => (
            <a
              key={social.id}
              href={social.url}
              className="social-link"
              aria-label={social.platform}
              target={social.url.startsWith('http') ? '_blank' : undefined}
              rel={
                social.url.startsWith('http')
                  ? 'noopener noreferrer'
                  : undefined
              }
            >
              <IonIcon name={social.iconName} />
            </a>
          ))}
          <a
            href={`mailto:${profile.email}`}
            className="social-link"
            aria-label="Email"
          >
            <IonIcon name="mail-outline" />
          </a>
        </div>

        <div className="site-stats">
          <p>
            <strong>Last Updated:</strong> {profile.lastUpdatedDisplay}
          </p>
        </div>
      </div>
    </header>
  );
}
