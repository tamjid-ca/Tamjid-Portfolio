import { notFound } from 'next/navigation';
import React from 'react';
import {
  AdminDashboardClient,
  type AdminTabKey,
} from '@/components/admin/AdminDashboardClient';
import { contactService } from '@/services/contact-service';
import { cloudinaryMediaService } from '@/services/media-service';
import { portfolioService } from '@/services/portfolio-service';

export const dynamic = 'force-dynamic';

const SECTION_TO_TAB: Record<string, AdminTabKey> = {
  overview: 'dashboard',
  dashboard: 'dashboard',
  profile: 'profile',
  about: 'about',
  interests: 'about',
  education: 'education',
  certifications: 'education',
  experience: 'experience',
  achievements: 'experience',
  competitions: 'experience',
  projects: 'projects',
  portfolio: 'projects',
  skills: 'skills',
  resume: 'resume',
  links: 'resume',
  'cover-letter': 'resume',
  navigation: 'navigation',
  socials: 'navigation',
  'social-links': 'navigation',
  media: 'media',
  messages: 'messages',
  contact: 'messages',
  appearance: 'settings',
  settings: 'settings',
};

export default async function AdminSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const resolvedTab = SECTION_TO_TAB[section.toLowerCase()];

  if (!resolvedTab) {
    notFound();
  }

  const [data, messages, mediaAssets] = await Promise.all([
    portfolioService.getAdminPortfolioData(),
    contactService.listMessages(),
    cloudinaryMediaService.listAssets(),
  ]);

  return (
    <AdminDashboardClient
      initialData={data}
      initialMessages={messages}
      initialMediaAssets={mediaAssets}
      initialTab={resolvedTab}
    />
  );
}
