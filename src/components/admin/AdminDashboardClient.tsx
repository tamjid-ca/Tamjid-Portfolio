'use client';

import {
  ArrowDown,
  ArrowUp,
  Award,
  Briefcase,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileText,
  FolderKanban,
  GraduationCap,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Save,
  Settings,
  Sparkles,
  UserCheck,
  Wrench,
  X,
   AlertCircle,
} from 'lucide-react';
import Link from 'next/link';
import React, { useState } from 'react';
import { buildCloudinaryImageUrl } from '@/lib/cloudinary/url';
import { cn } from '@/lib/utils';
import type {
  ContactMessageDTO,
  IonIconName,
  MediaAssetDTO,
  PortfolioDataDTO,
  PortfolioPageSlug,
  ProjectDTO,
  PublicationStatus,
  ThemeMode,
} from '@/types/portfolio';
import {
  ConfirmDeleteButton,
  EmptyState,
  FormGrid,
  ItemList,
  ItemRow,
  PUBLICATION_STATUS_OPTIONS,
  SelectField,
  TextAreaField,
  TextField,
} from './AdminFormPrimitives';
import {
  CloudinaryImageField,
  CloudinaryMediaLibraryPanel,
} from './CloudinaryMediaPicker';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './ui/card';
import { Separator } from './ui/separator';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from './ui/sheet';

export type AdminTabId =
  | 'dashboard'
  | 'profile'
  | 'about'
  | 'education'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'resume'
  | 'navigation'
  | 'media'
  | 'messages'
  | 'settings';

export type AdminTabKey = AdminTabId;

interface AdminDashboardClientProps {
  adminEmail?: string;
  initialData?: PortfolioDataDTO;
  initialPortfolio?: PortfolioDataDTO;
  initialMessages: ContactMessageDTO[];
  initialMediaAssets: MediaAssetDTO[];
  initialTab?: AdminTabId;
}

const ADMIN_TABS: Array<{
  id: AdminTabId;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'dashboard',
    label: 'Overview',
    description: 'Portfolio metrics, content health & quick navigation',
    icon: LayoutDashboard,
  },
  {
    id: 'profile',
    label: 'Profile & Hero',
    description: 'Identity, hero tagline roles, biography & contact facts',
    icon: UserCheck,
  },
  {
    id: 'about',
    label: 'About & Interests',
    description: 'Manage interest cards & focus areas in the About section',
    icon: Sparkles,
  },
  {
    id: 'education',
    label: 'Education & Certifications',
    description: 'Academic institutions and verified online certifications',
    icon: GraduationCap,
  },
  {
    id: 'experience',
    label: 'Experience & Competitions',
    description: 'Professional experience and competition/award highlights',
    icon: Briefcase,
  },
  {
    id: 'projects',
    label: 'Projects',
    description: 'Showcase projects, tech stack, images & category filters',
    icon: FolderKanban,
  },
  {
    id: 'skills',
    label: 'Skills',
    description: 'Categorized technical skills, logos & proficiency bars',
    icon: Wrench,
  },
  {
    id: 'resume',
    label: 'Resume & Links',
    description: 'Downloadable CV documents, preview links & resources',
    icon: FileText,
  },
  {
    id: 'navigation',
    label: 'Navigation & Socials',
    description: 'Header navigation tabs and social profile links',
    icon: Compass,
  },
  {
    id: 'media',
    label: 'Cloudinary Media',
    description: 'Direct device image upload, gallery search & cloud deletion',
    icon: ImageIcon,
  },
  {
    id: 'messages',
    label: 'Contact Inbox',
    description: 'Visitor messages submitted through the contact form',
    icon: Inbox,
  },
  {
    id: 'settings',
    label: 'Site & Appearance',
    description: 'SEO metadata, theme defaults, 3D backdrop & map config',
    icon: Settings,
  },
];

const ION_ICON_OPTIONS: Array<{ value: IonIconName; label: string }> = [
  { value: 'code-slash-outline', label: 'Code / Software' },
  { value: 'globe-outline', label: 'Globe / Web' },
  { value: 'hardware-chip-outline', label: 'Hardware / AI Chip' },
  { value: 'terminal-outline', label: 'Terminal / CLI' },
  { value: 'layers-outline', label: 'Layers / Architecture' },
  { value: 'color-palette-outline', label: 'Design / UI Palette' },
  { value: 'rocket-outline', label: 'Rocket / Innovation' },
  { value: 'git-branch-outline', label: 'Git / Open Source' },
  { value: 'document-text-outline', label: 'Document / Resume' },
  { value: 'link-outline', label: 'External Link' },
  { value: 'trophy-outline', label: 'Trophy / Competition' },
  { value: 'ribbon-outline', label: 'Ribbon / Certificate' },
  { value: 'book-outline', label: 'Book / Education' },
  { value: 'logo-github', label: 'GitHub' },
  { value: 'logo-linkedin', label: 'LinkedIn' },
  { value: 'logo-facebook', label: 'Facebook' },
];

const THEME_OPTIONS: Array<{ value: ThemeMode; label: string }> = [
  { value: 'dark', label: 'Dark (Smoky Black / Onyx)' },
  { value: 'light', label: 'Light (Warm Ivory / Gold)' },
];

const NAV_SLUG_OPTIONS: Array<{ value: PortfolioPageSlug; label: string }> = [
  { value: 'home', label: 'home (Hero)' },
  { value: 'about', label: 'about (About & Interests)' },
  { value: 'education', label: 'education (Education & Certifications)' },
  { value: 'experience', label: 'experience (Experience & Competitions)' },
  { value: 'portfolio', label: 'portfolio (Projects)' },
  { value: 'skills', label: 'skills (Skills)' },
  { value: 'resume', label: 'resume (Resume & Links)' },
  { value: 'contact', label: 'contact (Contact)' },
];

export function AdminDashboardClient({
  adminEmail = 'admin@tamjid.dev',
  initialData,
  initialPortfolio,
  initialMessages,
  initialMediaAssets,
  initialTab = 'dashboard',
}: AdminDashboardClientProps) {
  const resolvedInitialPortfolio = (initialData ??
    initialPortfolio)!;
  const [activeTab, setActiveTab] = useState<AdminTabId>(initialTab);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [portfolio, setPortfolio] =
    useState<PortfolioDataDTO>(resolvedInitialPortfolio);
  const [messages, setMessages] =
    useState<ContactMessageDTO[]>(initialMessages);
  const [mediaAssets, setMediaAssets] =
    useState<MediaAssetDTO[]>(initialMediaAssets);

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  // 1. Profile & Hero Form State
  const [profileForm, setProfileForm] = useState(() => ({
    ...resolvedInitialPortfolio.profile,
    aboutParagraphsText:
      resolvedInitialPortfolio.profile.aboutParagraphs.join('\n\n'),
    taglineRolesText: (
      resolvedInitialPortfolio.profile.taglineRoles ?? []
    ).join(', '),
  }));

  // 2. Site Settings Form State
  const [settingsForm, setSettingsForm] = useState(
    () => resolvedInitialPortfolio.siteSettings
  );

  // 3. New Interest Form State
  const [newInterest, setNewInterest] = useState<{
    title: string;
    iconName: IonIconName;
  }>({
    title: '',
    iconName: 'code-slash-outline',
  });

  // 4. New Education Form State
  const [newEducation, setNewEducation] = useState({
    institution: '',
    degree: '',
    department: '',
    dateRange: '',
    description: '',
    websiteUrl: '',
    logoUrl: '',
    logoPublicId: undefined as string | undefined,
  });

  // 5. New Certification Form State
  const [newCertification, setNewCertification] = useState({
    title: '',
    issuer: '',
    issueDate: '',
    credentialUrl: '',
    imageUrl: '',
    imagePublicId: undefined as string | undefined,
    imageAlt: '',
  });

  // 6. New Experience Form State
  const [newExperience, setNewExperience] = useState({
    position: '',
    company: '',
    location: '',
    dateRange: '',
    description: '',
    companyUrl: '',
  });

  // 7. New Achievement / Competition Form State
  const [newAchievement, setNewAchievement] = useState({
    title: '',
    issuer: '',
    dateDisplay: '',
    description: '',
    certificateUrl: '',
    status: 'published' as PublicationStatus,
  });

  // 8. New & Edit Project Form State
  const [newProject, setNewProject] = useState({
    title: '',
    slug: '',
    category: 'Web development',
    filterCategory: 'web development',
    summary: '',
    techStackText: '',
    thumbnailUrl: '/assets/images/project-1.jpg',
    thumbnailPublicId: undefined as string | undefined,
    thumbnailAlt: '',
    liveUrl: '#',
    githubUrl: '',
    status: 'published' as PublicationStatus,
  });

  const [editingProject, setEditingProject] = useState<{
    id: string;
    title: string;
    slug: string;
    category: string;
    filterCategory: string;
    summary: string;
    techStackText: string;
    thumbnailUrl: string;
    thumbnailPublicId?: string;
    thumbnailAlt: string;
    liveUrl: string;
    githubUrl: string;
    status: PublicationStatus;
    displayOrder: number;
  } | null>(null);

  // 9. New Skill Form State
  const [newSkill, setNewSkill] = useState({
    name: '',
    category: 'Languages & Frameworks',
    percentageValue: 80,
    logoUrl: '',
    logoPublicId: undefined as string | undefined,
  });

  // 10. New Resume Document Form State
  const [newResumeDoc, setNewResumeDoc] = useState<{
    title: string;
    description: string;
    fileUrl: string;
    iconName: IonIconName;
  }>({
    title: '',
    description: '',
    fileUrl: '',
    iconName: 'document-text-outline',
  });

  // 11. New Social Link Form State
  const [newSocialLink, setNewSocialLink] = useState<{
    platform: string;
    url: string;
    iconName: IonIconName;
  }>({
    platform: '',
    url: '',
    iconName: 'logo-github',
  });

  const registerMediaAssetLocally = (asset: MediaAssetDTO) => {
    setMediaAssets((prev) => [
      asset,
      ...prev.filter((item) => item.id !== asset.id),
    ]);
  };

  const refreshPortfolioSnapshot = async () => {
    const res = await fetch('/api/admin/portfolio');
    if (res.ok) {
      const json = (await res.json()) as { data?: PortfolioDataDTO };
      if (json.data) {
        setPortfolio(json.data);
      }
    }
  };

  const handleLogout = async () => {
    setIsBusy(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      if (typeof window !== 'undefined') {
        window.location.assign('/admin/login');
      }
    } finally {
      setIsBusy(false);
    }
  };

  const runMutation = async (
    action: () => Promise<Response>,
    successMsg: string
  ) => {
    setIsBusy(true);
    setFeedback(null);
    try {
      const response = await action();
      const json = (await response.json()) as {
        error?: string;
        data?: unknown;
      };
      if (!response.ok) {
        throw new Error(json.error ?? 'Operation failed.');
      }
      await refreshPortfolioSnapshot();
      setFeedback({ type: 'success', message: successMsg });
      return json;
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Operation failed.',
      });
      return null;
    } finally {
      setIsBusy(false);
    }
  };

  const handleReorder = async (
    collection:
      | 'socialLinks'
      | 'navigationItems'
      | 'interests'
      | 'education'
      | 'certifications'
      | 'experience'
      | 'skills'
      | 'achievements'
      | 'projects'
      | 'resumeDocuments',
    currentIds: string[],
    index: number,
    direction: 'up' | 'down'
  ) => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= currentIds.length) return;

    const reordered = [...currentIds];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    await runMutation(
      () =>
        fetch('/api/admin/portfolio', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'reorder',
            collection,
            orderedIds: reordered,
          }),
        }),
      `Updated ${collection} display order.`
    );
  };

  const handleDeleteEntity = async (entity: string, id: string) => {
    await runMutation(
      () =>
        fetch('/api/admin/portfolio', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ entity, id }),
        }),
      `Deleted ${entity} item.`
    );
  };

  // Save Profile
  const handleSaveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    const paragraphs = profileForm.aboutParagraphsText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    const taglineRoles = profileForm.taglineRolesText
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean);

    await runMutation(
      () =>
        fetch('/api/admin/portfolio', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'profile',
            payload: {
              fullName: profileForm.fullName,
              professionalTitle: profileForm.professionalTitle,
              taglineRoles,
              lastUpdatedDisplay: profileForm.lastUpdatedDisplay,
              avatarUrl: profileForm.avatarUrl,
              avatarPublicId: profileForm.avatarPublicId,
              avatarAlt: profileForm.avatarAlt,
              email: profileForm.email,
              phone: profileForm.phone,
              phoneHref: profileForm.phoneHref,
              birthdayDisplay: profileForm.birthdayDisplay,
              birthdayDateTime: profileForm.birthdayDateTime,
              location: profileForm.location,
              showContactsLabel: profileForm.showContactsLabel,
              aboutHeading: profileForm.aboutHeading,
              aboutParagraphs:
                paragraphs.length > 0
                  ? paragraphs
                  : profileForm.aboutParagraphs,
              interestsHeading: profileForm.interestsHeading,
              educationHeading: profileForm.educationHeading,
              certificationsHeading: profileForm.certificationsHeading,
              experienceHeading: profileForm.experienceHeading,
              achievementsHeading: profileForm.achievementsHeading,
              portfolioHeading: profileForm.portfolioHeading,
              skillsHeading: profileForm.skillsHeading,
              resumeHeading: profileForm.resumeHeading,
              contactHeading: profileForm.contactHeading,
            },
          }),
        }),
      'Profile and hero details updated.'
    );
  };

  // Save Site Settings
  const handleSaveSettings = async (event: React.FormEvent) => {
    event.preventDefault();
    await runMutation(
      () =>
        fetch('/api/admin/portfolio', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'siteSettings',
            payload: settingsForm,
          }),
        }),
      'Site & appearance settings updated.'
    );
  };

  // Create Interest
  const handleCreateInterest = async (event: React.FormEvent) => {
    event.preventDefault();
    const res = await runMutation(
      () =>
        fetch('/api/admin/portfolio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'interests',
            payload: {
              ...newInterest,
              displayOrder: portfolio.interests.length + 1,
              visible: true,
            },
          }),
        }),
      'Added new interest card.'
    );
    if (res) {
      setNewInterest({ title: '', iconName: 'code-slash-outline' });
    }
  };

  // Create Education
  const handleCreateEducation = async (event: React.FormEvent) => {
    event.preventDefault();
    const res = await runMutation(
      () =>
        fetch('/api/admin/portfolio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'education',
            payload: {
              institution: newEducation.institution,
              degree: newEducation.degree || undefined,
              department: newEducation.department || undefined,
              dateRange: newEducation.dateRange,
              description: newEducation.description,
              websiteUrl: newEducation.websiteUrl || undefined,
              logoUrl: newEducation.logoUrl || undefined,
              logoPublicId: newEducation.logoPublicId || undefined,
              displayOrder: portfolio.education.length + 1,
              visible: true,
            },
          }),
        }),
      'Added education entry.'
    );
    if (res) {
      setNewEducation({
        institution: '',
        degree: '',
        department: '',
        dateRange: '',
        description: '',
        websiteUrl: '',
        logoUrl: '',
        logoPublicId: undefined,
      });
    }
  };

  // Create Certification
  const handleCreateCertification = async (event: React.FormEvent) => {
    event.preventDefault();
    const res = await runMutation(
      () =>
        fetch('/api/admin/portfolio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'certifications',
            payload: {
              title: newCertification.title,
              issuer: newCertification.issuer,
              dateDisplay: newCertification.issueDate || undefined,
              verificationUrl: newCertification.credentialUrl || '#',
              imageUrl: newCertification.imageUrl || undefined,
              imagePublicId: newCertification.imagePublicId || undefined,
              imageAlt:
                newCertification.imageAlt || newCertification.title,
              displayOrder: portfolio.certifications.length + 1,
              status: 'published',
            },
          }),
        }),
      'Added online certification.'
    );
    if (res) {
      setNewCertification({
        title: '',
        issuer: '',
        issueDate: '',
        credentialUrl: '',
        imageUrl: '',
        imagePublicId: undefined,
        imageAlt: '',
      });
    }
  };

  // Create Experience
  const handleCreateExperience = async (event: React.FormEvent) => {
    event.preventDefault();
    const res = await runMutation(
      () =>
        fetch('/api/admin/portfolio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'experience',
            payload: {
              position: newExperience.position,
              company: newExperience.company || undefined,
              location: newExperience.location || undefined,
              dateRange: newExperience.dateRange,
              description: newExperience.description,
              companyUrl: newExperience.companyUrl || undefined,
              isCurrent: false,
              displayOrder: portfolio.experience.length + 1,
              visible: true,
            },
          }),
        }),
      'Added experience entry.'
    );
    if (res) {
      setNewExperience({
        position: '',
        company: '',
        location: '',
        dateRange: '',
        description: '',
        companyUrl: '',
      });
    }
  };

  // Create Achievement / Competition
  const handleCreateAchievement = async (event: React.FormEvent) => {
    event.preventDefault();
    const res = await runMutation(
      () =>
        fetch('/api/admin/portfolio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'achievements',
            payload: {
              title: newAchievement.title,
              issuer: newAchievement.issuer,
              dateDisplay: newAchievement.dateDisplay,
              description: newAchievement.description,
              verificationUrl: newAchievement.certificateUrl || undefined,
              displayOrder: portfolio.achievements.length + 1,
              status: newAchievement.status,
            },
          }),
        }),
      'Added competition / achievement entry.'
    );
    if (res) {
      setNewAchievement({
        title: '',
        issuer: '',
        dateDisplay: '',
        description: '',
        certificateUrl: '',
        status: 'published',
      });
    }
  };

  // Create Project
  const handleCreateProject = async (event: React.FormEvent) => {
    event.preventDefault();
    const slug =
      newProject.slug.trim() ||
      newProject.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    const techStack = newProject.techStackText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await runMutation(
      () =>
        fetch('/api/admin/portfolio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'projects',
            payload: {
              title: newProject.title,
              slug,
              category: newProject.category,
              filterCategory:
                newProject.filterCategory ||
                newProject.category.toLowerCase(),
              shortDescription: newProject.summary || undefined,
              fullDescription: newProject.summary || undefined,
              technologies: techStack.length > 0 ? techStack : undefined,
              thumbnailUrl: newProject.thumbnailUrl,
              thumbnailPublicId: newProject.thumbnailPublicId,
              thumbnailAlt: newProject.thumbnailAlt || newProject.title,
              liveUrl: newProject.liveUrl || '#',
              githubUrl: newProject.githubUrl || undefined,
              featured: false,
              displayOrder: portfolio.projects.length + 1,
              status: newProject.status,
            },
          }),
        }),
      'Created new project.'
    );
    if (res) {
      setNewProject({
        title: '',
        slug: '',
        category: 'Web development',
        filterCategory: 'web development',
        summary: '',
        techStackText: '',
        thumbnailUrl: '/assets/images/project-1.jpg',
        thumbnailPublicId: undefined,
        thumbnailAlt: '',
        liveUrl: '#',
        githubUrl: '',
        status: 'published',
      });
    }
  };

  // Save Edited Project
  const handleSaveEditedProject = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingProject) return;

    const techStack = editingProject.techStackText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await runMutation(
      () =>
        fetch('/api/admin/portfolio', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'projects',
            id: editingProject.id,
            payload: {
              title: editingProject.title,
              slug: editingProject.slug,
              category: editingProject.category,
              filterCategory:
                editingProject.filterCategory ||
                editingProject.category.toLowerCase(),
              shortDescription: editingProject.summary || undefined,
              fullDescription: editingProject.summary || undefined,
              technologies: techStack,
              thumbnailUrl: editingProject.thumbnailUrl,
              thumbnailPublicId: editingProject.thumbnailPublicId,
              thumbnailAlt:
                editingProject.thumbnailAlt || editingProject.title,
              liveUrl: editingProject.liveUrl || '#',
              githubUrl: editingProject.githubUrl || undefined,
              displayOrder: editingProject.displayOrder,
              status: editingProject.status,
            },
          }),
        }),
      `Updated project "${editingProject.title}".`
    );
    if (res) {
      setEditingProject(null);
    }
  };

  const handleToggleProjectStatus = async (project: ProjectDTO) => {
    const nextStatus: PublicationStatus =
      project.status === 'published' ? 'draft' : 'published';
    await runMutation(
      () =>
        fetch('/api/admin/portfolio', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'projects',
            id: project.id,
            payload: { status: nextStatus },
          }),
        }),
      `Project "${project.title}" marked as ${nextStatus}.`
    );
  };

  // Create Skill
  const handleCreateSkill = async (event: React.FormEvent) => {
    event.preventDefault();
    const pct = Math.max(0, Math.min(100, Number(newSkill.percentageValue)));
    const res = await runMutation(
      () =>
        fetch('/api/admin/portfolio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'skills',
            payload: {
              name: newSkill.name,
              category: newSkill.category || 'Core Skills',
              percentageValue: pct,
              percentageLabel: `${pct}%`,
              logoUrl: newSkill.logoUrl || undefined,
              logoPublicId: newSkill.logoPublicId || undefined,
              displayOrder: portfolio.skills.length + 1,
              visible: true,
            },
          }),
        }),
      'Added new skill.'
    );
    if (res) {
      setNewSkill({
        name: '',
        category: 'Languages & Frameworks',
        percentageValue: 80,
        logoUrl: '',
        logoPublicId: undefined,
      });
    }
  };

  // Create Resume Document
  const handleCreateResumeDoc = async (event: React.FormEvent) => {
    event.preventDefault();
    const res = await runMutation(
      () =>
        fetch('/api/admin/portfolio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'resumeDocuments',
            payload: {
              ...newResumeDoc,
              displayOrder: portfolio.resumeDocuments.length + 1,
              visible: true,
            },
          }),
        }),
      'Added resume / document link.'
    );
    if (res) {
      setNewResumeDoc({
        title: '',
        description: '',
        fileUrl: '',
        iconName: 'document-text-outline',
      });
    }
  };

  // Create Social Link
  const handleCreateSocialLink = async (event: React.FormEvent) => {
    event.preventDefault();
    const res = await runMutation(
      () =>
        fetch('/api/admin/portfolio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'socialLinks',
            payload: {
              ...newSocialLink,
              displayOrder: portfolio.socialLinks.length + 1,
              visible: true,
            },
          }),
        }),
      'Added social link.'
    );
    if (res) {
      setNewSocialLink({
        platform: '',
        url: '',
        iconName: 'logo-github',
      });
    }
  };

  // Contact Inbox handlers
  const handleToggleMessageRead = async (msg: ContactMessageDTO) => {
    setIsBusy(true);
    try {
      const response = await fetch('/api/admin/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: msg.id, isRead: !msg.isRead }),
      });
      if (response.ok) {
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, isRead: !m.isRead } : m))
        );
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    setIsBusy(true);
    try {
      const response = await fetch('/api/admin/messages', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (response.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== id));
        setFeedback({ type: 'success', message: 'Deleted contact message.' });
      }
    } finally {
      setIsBusy(false);
    }
  };

  const unreadMessageCount = messages.filter((m) => !m.isRead).length;
  const publishedProjectsCount = portfolio.projects.filter(
    (p) => p.status === 'published'
  ).length;
  const activeTabMeta =
    ADMIN_TABS.find((t) => t.id === activeTab) ?? ADMIN_TABS[0];

  const renderSidebarNav = (onSelect?: () => void) => (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-4">
        <div className="px-2">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">
            Tamjid Portfolio CMS
          </p>
          <p className="mt-1 truncate text-xs text-muted-foreground">
            {adminEmail}
          </p>
        </div>

        <Separator />

        <nav
          className="flex flex-col gap-1"
          aria-label="Admin CMS Sections"
        >
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  onSelect?.();
                }}
                className={cn(
                  'flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors',
                  isSelected
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                )}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="size-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </span>
                {tab.id === 'messages' && unreadMessageCount > 0 ? (
                  <Badge
                    variant={isSelected ? 'secondary' : 'default'}
                    className="ml-2 px-1.5 py-0 text-[10px]"
                  >
                    {unreadMessageCount}
                  </Badge>
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 pt-4">
        <Separator />
        <Button variant="outline" size="sm" asChild className="w-full justify-start">
          <Link href="/" target="_blank">
            <ExternalLink />
            View Live Portfolio
          </Link>
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isBusy}
          onClick={handleLogout}
          className="w-full justify-start text-destructive hover:text-destructive"
        >
          <LogOut />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-border bg-card/70 p-4 lg:sticky lg:top-0 lg:block lg:h-screen lg:overflow-y-auto">
          {renderSidebarNav()}
        </aside>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Bar */}
          <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-border bg-card/85 px-4 py-3 backdrop-blur sm:px-6">
            <div className="flex items-center gap-3">
              <Sheet open={mobileSheetOpen} onOpenChange={setMobileSheetOpen}>
                <SheetTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="lg:hidden"
                    aria-label="Open admin navigation"
                  >
                    <Menu className="size-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-72 p-4">
                  <SheetTitle className="sr-only">
                    Admin Navigation
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    Switch between portfolio management modules
                  </SheetDescription>
                  {renderSidebarNav(() => setMobileSheetOpen(false))}
                </SheetContent>
              </Sheet>

              <div>
                <h1 className="text-base font-semibold text-foreground sm:text-lg">
                  {activeTabMeta.label}
                </h1>
                <p className="hidden text-xs text-muted-foreground sm:block">
                  {activeTabMeta.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
                <Link href="/" target="_blank">
                  <ExternalLink />
                  Live Site
                </Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isBusy}
                onClick={handleLogout}
              >
                <LogOut />
                Sign Out
              </Button>
            </div>
          </header>

          {/* Content Area */}
          <main className="flex-1 space-y-6 p-4 sm:p-6">
            {feedback ? (
              <Alert
                variant={
                  feedback.type === 'error' ? 'destructive' : 'success'
                }
                role="status"
              >
                {feedback.type === 'error' ? (
                  <AlertCircle className="size-4" />
                ) : (
                  <CheckCircle2 className="size-4" />
                )}
                <AlertDescription>{feedback.message}</AlertDescription>
              </Alert>
            ) : null}

            {/* 1. OVERVIEW TAB */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardDescription>Published Projects</CardDescription>
                      <CardTitle className="text-2xl text-primary">
                        {publishedProjectsCount} / {portfolio.projects.length}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="px-0 text-xs text-primary"
                        onClick={() => setActiveTab('projects')}
                      >
                        Manage Projects →
                      </Button>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardDescription>
                        Education &amp; Certifications
                      </CardDescription>
                      <CardTitle className="text-2xl text-primary">
                        {portfolio.education.length} Edu •{' '}
                        {portfolio.certifications.length} Certs
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="px-0 text-xs text-primary"
                        onClick={() => setActiveTab('education')}
                      >
                        Manage Credentials →
                      </Button>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardDescription>Cloudinary Media Library</CardDescription>
                      <CardTitle className="text-2xl text-primary">
                        {mediaAssets.length} Assets
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="px-0 text-xs text-primary"
                        onClick={() => setActiveTab('media')}
                      >
                        Upload &amp; Manage Images →
                      </Button>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardDescription>Contact Inbox</CardDescription>
                      <CardTitle className="text-2xl text-primary">
                        {unreadMessageCount} Unread ({messages.length} Total)
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="px-0 text-xs text-primary"
                        onClick={() => setActiveTab('messages')}
                      >
                        Open Contact Inbox →
                      </Button>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Portfolio Sections Quick Access</CardTitle>
                    <CardDescription>
                      Aligned with the Reference Portfolio layout (Home, About,
                      Interests, Education, Online Certifications, Experience,
                      Competitions, Projects, Skills, Resume &amp; Links,
                      Contact).
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {ADMIN_TABS.filter((t) => t.id !== 'dashboard').map(
                        (tab) => {
                          const Icon = tab.icon;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setActiveTab(tab.id)}
                              className="flex items-start gap-3 rounded-xl border border-border bg-background/40 p-3.5 text-left transition-colors hover:border-primary/40 hover:bg-secondary/40"
                            >
                              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                                <Icon className="size-4" />
                              </span>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-foreground">
                                  {tab.label}
                                </p>
                                <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                                  {tab.description}
                                </p>
                              </div>
                            </button>
                          );
                        }
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* 2. PROFILE & HERO TAB */}
            {activeTab === 'profile' && (
              <Card>
                <CardHeader>
                  <CardTitle>Profile, Hero &amp; Section Headings</CardTitle>
                  <CardDescription>
                    Update your hero title, rotating roles, portrait image,
                    biography paragraphs, and personal facts.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSaveProfile} className="space-y-6">
                    <CloudinaryImageField
                      label="Profile Portrait / Avatar"
                      folder="tamjid-portfolio/avatars"
                      imageUrl={profileForm.avatarUrl}
                      publicId={profileForm.avatarPublicId}
                      altText={profileForm.avatarAlt}
                      mediaAssets={mediaAssets}
                      onAssetRegistered={registerMediaAssetLocally}
                      onSelectAsset={({ url, publicId, altText }) =>
                        setProfileForm((prev) => ({
                          ...prev,
                          avatarUrl: url,
                          avatarPublicId: publicId,
                          avatarAlt: altText || prev.avatarAlt,
                        }))
                      }
                    />

                    <FormGrid>
                      <TextField
                        label="Full Name"
                        value={profileForm.fullName}
                        onValueChange={(v) =>
                          setProfileForm((p) => ({ ...p, fullName: v }))
                        }
                        required
                      />
                      <TextField
                        label="Professional Title"
                        value={profileForm.professionalTitle}
                        onValueChange={(v) =>
                          setProfileForm((p) => ({
                            ...p,
                            professionalTitle: v,
                          }))
                        }
                        required
                      />
                      <TextField
                        label="Last Updated Display"
                        value={profileForm.lastUpdatedDisplay}
                        onValueChange={(v) =>
                          setProfileForm((p) => ({
                            ...p,
                            lastUpdatedDisplay: v,
                          }))
                        }
                      />
                      <TextField
                        label="Hero Tagline Roles (comma-separated)"
                        value={profileForm.taglineRolesText}
                        onValueChange={(v) =>
                          setProfileForm((p) => ({
                            ...p,
                            taglineRolesText: v,
                          }))
                        }
                        containerClassName="sm:col-span-2"
                      />
                      <TextField
                        label="Avatar Alt Text"
                        value={profileForm.avatarAlt}
                        onValueChange={(v) =>
                          setProfileForm((p) => ({ ...p, avatarAlt: v }))
                        }
                      />
                      <TextField
                        label="Email"
                        type="email"
                        value={profileForm.email}
                        onValueChange={(v) =>
                          setProfileForm((p) => ({ ...p, email: v }))
                        }
                        required
                      />
                      <TextField
                        label="Phone Display"
                        value={profileForm.phone}
                        onValueChange={(v) =>
                          setProfileForm((p) => ({ ...p, phone: v }))
                        }
                        required
                      />
                      <TextField
                        label="Location / City"
                        value={profileForm.location}
                        onValueChange={(v) =>
                          setProfileForm((p) => ({ ...p, location: v }))
                        }
                        required
                      />
                      <TextField
                        label="Birthday Display"
                        value={profileForm.birthdayDisplay}
                        onValueChange={(v) =>
                          setProfileForm((p) => ({
                            ...p,
                            birthdayDisplay: v,
                          }))
                        }
                      />
                      <TextField
                        label="Birthday ISO (YYYY-MM-DD)"
                        value={profileForm.birthdayDateTime}
                        onValueChange={(v) =>
                          setProfileForm((p) => ({
                            ...p,
                            birthdayDateTime: v,
                          }))
                        }
                      />
                    </FormGrid>

                    <TextAreaField
                      label="About Biography Paragraphs (separate paragraphs with a blank line)"
                      rows={5}
                      value={profileForm.aboutParagraphsText}
                      onValueChange={(v) =>
                        setProfileForm((p) => ({
                          ...p,
                          aboutParagraphsText: v,
                        }))
                      }
                      required
                    />

                    <Button type="submit" disabled={isBusy}>
                      <Save />
                      Save Profile &amp; Hero
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* 3. ABOUT & INTERESTS TAB */}
            {activeTab === 'about' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Add Interest Card</CardTitle>
                    <CardDescription>
                      Displayed in the 4-column Interests grid inside the About
                      section.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={handleCreateInterest}
                      className="space-y-4"
                    >
                      <FormGrid>
                        <TextField
                          label="Interest Title"
                          value={newInterest.title}
                          onValueChange={(v) =>
                            setNewInterest((p) => ({ ...p, title: v }))
                          }
                          placeholder="e.g., Full-Stack Development"
                          required
                        />
                        <SelectField
                          label="Icon"
                          value={newInterest.iconName}
                          options={ION_ICON_OPTIONS}
                          onValueChange={(v) =>
                            setNewInterest((p) => ({ ...p, iconName: v }))
                          }
                        />
                      </FormGrid>
                      <Button type="submit" disabled={isBusy}>
                        <Plus />
                        Add Interest
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>
                      Interests ({portfolio.interests.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {portfolio.interests.length === 0 ? (
                      <EmptyState>No interests added yet.</EmptyState>
                    ) : (
                      <ItemList>
                        {portfolio.interests.map((interest, idx) => (
                          <ItemRow
                            key={interest.id}
                            title={interest.title}
                            meta={`Icon: ${interest.iconName}`}
                            actions={
                              <>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  aria-label={`Move ${interest.title} up`}
                                  disabled={isBusy || idx === 0}
                                  onClick={() =>
                                    handleReorder(
                                      'interests',
                                      portfolio.interests.map((i) => i.id),
                                      idx,
                                      'up'
                                    )
                                  }
                                >
                                  <ArrowUp />
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  aria-label={`Move ${interest.title} down`}
                                  disabled={
                                    isBusy ||
                                    idx === portfolio.interests.length - 1
                                  }
                                  onClick={() =>
                                    handleReorder(
                                      'interests',
                                      portfolio.interests.map((i) => i.id),
                                      idx,
                                      'down'
                                    )
                                  }
                                >
                                  <ArrowDown />
                                </Button>
                                <ConfirmDeleteButton
                                  itemLabel={interest.title}
                                  disabled={isBusy}
                                  onConfirm={() =>
                                    handleDeleteEntity('interests', interest.id)
                                  }
                                />
                              </>
                            }
                          />
                        ))}
                      </ItemList>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* 4. EDUCATION & CERTIFICATIONS TAB */}
            {activeTab === 'education' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Add Education Entry</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={handleCreateEducation}
                      className="space-y-4"
                    >
                      <CloudinaryImageField
                        label="Institution Cover / Logo (Optional)"
                        folder="portfolio/education"
                        imageUrl={newEducation.logoUrl}
                        publicId={newEducation.logoPublicId}
                        altText={newEducation.institution}
                        mediaAssets={mediaAssets}
                        allowClear
                        onAssetRegistered={registerMediaAssetLocally}
                        onSelectAsset={({ url, publicId }) =>
                          setNewEducation((prev) => ({
                            ...prev,
                            logoUrl: url,
                            logoPublicId: publicId,
                          }))
                        }
                      />

                      <FormGrid>
                        <TextField
                          label="Institution Name"
                          value={newEducation.institution}
                          onValueChange={(v) =>
                            setNewEducation((p) => ({ ...p, institution: v }))
                          }
                          required
                        />
                        <TextField
                          label="Degree / Level"
                          value={newEducation.degree}
                          onValueChange={(v) =>
                            setNewEducation((p) => ({ ...p, degree: v }))
                          }
                        />
                        <TextField
                          label="Department / Track"
                          value={newEducation.department}
                          onValueChange={(v) =>
                            setNewEducation((p) => ({ ...p, department: v }))
                          }
                        />
                        <TextField
                          label="Date Range"
                          value={newEducation.dateRange}
                          onValueChange={(v) =>
                            setNewEducation((p) => ({ ...p, dateRange: v }))
                          }
                          placeholder="2021 — 2026"
                          required
                        />
                        <TextField
                          label="Institution Website URL (optional)"
                          value={newEducation.websiteUrl}
                          onValueChange={(v) =>
                            setNewEducation((p) => ({ ...p, websiteUrl: v }))
                          }
                        />
                      </FormGrid>

                      <TextAreaField
                        label="Description / Coursework"
                        rows={3}
                        value={newEducation.description}
                        onValueChange={(v) =>
                          setNewEducation((p) => ({ ...p, description: v }))
                        }
                        required
                      />

                      <Button type="submit" disabled={isBusy}>
                        <Plus />
                        Add Education
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>
                      Education ({portfolio.education.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ItemList>
                      {portfolio.education.map((edu, idx) => (
                        <ItemRow
                          key={edu.id}
                          title={`${edu.institution}${edu.degree ? ` — ${edu.degree}` : ''}`}
                          meta={`${edu.dateRange} • ${edu.description}`}
                          actions={
                            <>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isBusy || idx === 0}
                                onClick={() =>
                                  handleReorder(
                                    'education',
                                    portfolio.education.map((e) => e.id),
                                    idx,
                                    'up'
                                  )
                                }
                              >
                                <ArrowUp />
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={
                                  isBusy ||
                                  idx === portfolio.education.length - 1
                                }
                                onClick={() =>
                                  handleReorder(
                                    'education',
                                    portfolio.education.map((e) => e.id),
                                    idx,
                                    'down'
                                  )
                                }
                              >
                                <ArrowDown />
                              </Button>
                              <ConfirmDeleteButton
                                itemLabel={edu.institution}
                                disabled={isBusy}
                                onConfirm={() =>
                                  handleDeleteEntity('education', edu.id)
                                }
                              />
                            </>
                          }
                        />
                      ))}
                    </ItemList>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Add Online Certification</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={handleCreateCertification}
                      className="space-y-4"
                    >
                      <CloudinaryImageField
                        label="Certificate Image"
                        folder="tamjid-portfolio/certificates"
                        imageUrl={newCertification.imageUrl}
                        publicId={newCertification.imagePublicId}
                        altText={newCertification.imageAlt}
                        mediaAssets={mediaAssets}
                        allowClear
                        onAssetRegistered={registerMediaAssetLocally}
                        onSelectAsset={({ url, publicId, altText }) =>
                          setNewCertification((prev) => ({
                            ...prev,
                            imageUrl: url,
                            imagePublicId: publicId,
                            imageAlt: altText || prev.imageAlt,
                          }))
                        }
                      />

                      <FormGrid>
                        <TextField
                          label="Certificate Title"
                          value={newCertification.title}
                          onValueChange={(v) =>
                            setNewCertification((p) => ({ ...p, title: v }))
                          }
                          required
                        />
                        <TextField
                          label="Issuer / Platform"
                          value={newCertification.issuer}
                          onValueChange={(v) =>
                            setNewCertification((p) => ({ ...p, issuer: v }))
                          }
                          required
                        />
                        <TextField
                          label="Issue Date / Year"
                          value={newCertification.issueDate}
                          onValueChange={(v) =>
                            setNewCertification((p) => ({
                              ...p,
                              issueDate: v,
                            }))
                          }
                        />
                        <TextField
                          label="Verification / Credential URL"
                          value={newCertification.credentialUrl}
                          onValueChange={(v) =>
                            setNewCertification((p) => ({
                              ...p,
                              credentialUrl: v,
                            }))
                          }
                        />
                      </FormGrid>

                      <Button type="submit" disabled={isBusy}>
                        <Plus />
                        Add Certification
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>
                      Online Certifications ({portfolio.certifications.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {portfolio.certifications.length === 0 ? (
                      <EmptyState>No certifications added yet.</EmptyState>
                    ) : (
                      <ItemList>
                        {portfolio.certifications.map((cert, idx) => (
                          <ItemRow
                            key={cert.id}
                            title={cert.title}
                            meta={`${cert.issuer}${cert.dateDisplay ? ` • ${cert.dateDisplay}` : ''}`}
                            actions={
                              <>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  disabled={isBusy || idx === 0}
                                  onClick={() =>
                                    handleReorder(
                                      'certifications',
                                      portfolio.certifications.map((c) => c.id),
                                      idx,
                                      'up'
                                    )
                                  }
                                >
                                  <ArrowUp />
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  disabled={
                                    isBusy ||
                                    idx === portfolio.certifications.length - 1
                                  }
                                  onClick={() =>
                                    handleReorder(
                                      'certifications',
                                      portfolio.certifications.map((c) => c.id),
                                      idx,
                                      'down'
                                    )
                                  }
                                >
                                  <ArrowDown />
                                </Button>
                                <ConfirmDeleteButton
                                  itemLabel={cert.title}
                                  disabled={isBusy}
                                  onConfirm={() =>
                                    handleDeleteEntity(
                                      'certifications',
                                      cert.id
                                    )
                                  }
                                />
                              </>
                            }
                          />
                        ))}
                      </ItemList>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* 5. EXPERIENCE & COMPETITIONS TAB */}
            {activeTab === 'experience' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Add Experience Entry</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={handleCreateExperience}
                      className="space-y-4"
                    >
                      <FormGrid>
                        <TextField
                          label="Role / Position"
                          value={newExperience.position}
                          onValueChange={(v) =>
                            setNewExperience((p) => ({ ...p, position: v }))
                          }
                          required
                        />
                        <TextField
                          label="Company / Organization"
                          value={newExperience.company}
                          onValueChange={(v) =>
                            setNewExperience((p) => ({ ...p, company: v }))
                          }
                        />
                        <TextField
                          label="Location"
                          value={newExperience.location}
                          onValueChange={(v) =>
                            setNewExperience((p) => ({ ...p, location: v }))
                          }
                        />
                        <TextField
                          label="Date Range"
                          value={newExperience.dateRange}
                          onValueChange={(v) =>
                            setNewExperience((p) => ({ ...p, dateRange: v }))
                          }
                          placeholder="2023 — Present"
                          required
                        />
                        <TextField
                          label="Organization Website URL (optional)"
                          value={newExperience.companyUrl}
                          onValueChange={(v) =>
                            setNewExperience((p) => ({ ...p, companyUrl: v }))
                          }
                        />
                      </FormGrid>

                      <TextAreaField
                        label="Responsibilities & Impact"
                        rows={3}
                        value={newExperience.description}
                        onValueChange={(v) =>
                          setNewExperience((p) => ({ ...p, description: v }))
                        }
                        required
                      />

                      <Button type="submit" disabled={isBusy}>
                        <Plus />
                        Add Experience
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>
                      Experience ({portfolio.experience.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ItemList>
                      {portfolio.experience.map((exp, idx) => (
                        <ItemRow
                          key={exp.id}
                          title={`${exp.position}${exp.company ? ` — ${exp.company}` : ''}`}
                          meta={`${exp.dateRange} • ${exp.description}`}
                          actions={
                            <>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isBusy || idx === 0}
                                onClick={() =>
                                  handleReorder(
                                    'experience',
                                    portfolio.experience.map((e) => e.id),
                                    idx,
                                    'up'
                                  )
                                }
                              >
                                <ArrowUp />
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={
                                  isBusy ||
                                  idx === portfolio.experience.length - 1
                                }
                                onClick={() =>
                                  handleReorder(
                                    'experience',
                                    portfolio.experience.map((e) => e.id),
                                    idx,
                                    'down'
                                  )
                                }
                              >
                                <ArrowDown />
                              </Button>
                              <ConfirmDeleteButton
                                itemLabel={exp.position}
                                disabled={isBusy}
                                onConfirm={() =>
                                  handleDeleteEntity('experience', exp.id)
                                }
                              />
                            </>
                          }
                        />
                      ))}
                    </ItemList>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Add Competition / Achievement</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={handleCreateAchievement}
                      className="space-y-4"
                    >
                      <FormGrid>
                        <TextField
                          label="Competition / Award Title"
                          value={newAchievement.title}
                          onValueChange={(v) =>
                            setNewAchievement((p) => ({ ...p, title: v }))
                          }
                          required
                        />
                        <TextField
                          label="Organizer / Issuer"
                          value={newAchievement.issuer}
                          onValueChange={(v) =>
                            setNewAchievement((p) => ({ ...p, issuer: v }))
                          }
                          required
                        />
                        <TextField
                          label="Date / Year"
                          value={newAchievement.dateDisplay}
                          onValueChange={(v) =>
                            setNewAchievement((p) => ({
                              ...p,
                              dateDisplay: v,
                            }))
                          }
                          required
                        />
                        <SelectField
                          label="Status"
                          value={newAchievement.status}
                          options={PUBLICATION_STATUS_OPTIONS}
                          onValueChange={(v) =>
                            setNewAchievement((p) => ({ ...p, status: v }))
                          }
                        />
                      </FormGrid>

                      <TextAreaField
                        label="Description"
                        rows={2}
                        value={newAchievement.description}
                        onValueChange={(v) =>
                          setNewAchievement((p) => ({
                            ...p,
                            description: v,
                          }))
                        }
                        required
                      />

                      <Button type="submit" disabled={isBusy}>
                        <Award />
                        Add Competition / Achievement
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>
                      Competitions &amp; Achievements (
                      {portfolio.achievements.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ItemList>
                      {portfolio.achievements.map((ach, idx) => (
                        <ItemRow
                          key={ach.id}
                          title={`${ach.title} — ${ach.issuer}`}
                          meta={`${ach.dateDisplay} • ${ach.description}`}
                          badges={
                            <Badge
                              variant={
                                ach.status === 'published'
                                  ? 'default'
                                  : 'secondary'
                              }
                            >
                              {ach.status}
                            </Badge>
                          }
                          actions={
                            <>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isBusy || idx === 0}
                                onClick={() =>
                                  handleReorder(
                                    'achievements',
                                    portfolio.achievements.map((a) => a.id),
                                    idx,
                                    'up'
                                  )
                                }
                              >
                                <ArrowUp />
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={
                                  isBusy ||
                                  idx === portfolio.achievements.length - 1
                                }
                                onClick={() =>
                                  handleReorder(
                                    'achievements',
                                    portfolio.achievements.map((a) => a.id),
                                    idx,
                                    'down'
                                  )
                                }
                              >
                                <ArrowDown />
                              </Button>
                              <ConfirmDeleteButton
                                itemLabel={ach.title}
                                disabled={isBusy}
                                onConfirm={() =>
                                  handleDeleteEntity('achievements', ach.id)
                                }
                              />
                            </>
                          }
                        />
                      ))}
                    </ItemList>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* 6. PROJECTS TAB */}
            {activeTab === 'projects' && (
              <div className="space-y-6">
                {editingProject ? (
                  <Card className="border-primary/50">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <div>
                        <CardTitle>
                          Edit Project: {editingProject.title}
                        </CardTitle>
                        <CardDescription>
                          Replace project image via Cloudinary or update
                          metadata.
                        </CardDescription>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingProject(null)}
                      >
                        <X />
                        Cancel
                      </Button>
                    </CardHeader>
                    <CardContent>
                      <form
                        onSubmit={handleSaveEditedProject}
                        className="space-y-4"
                      >
                        <CloudinaryImageField
                          label="Edit Project Thumbnail"
                          folder="tamjid-portfolio/projects"
                          imageUrl={editingProject.thumbnailUrl}
                          publicId={editingProject.thumbnailPublicId}
                          altText={editingProject.thumbnailAlt}
                          mediaAssets={mediaAssets}
                          onAssetRegistered={registerMediaAssetLocally}
                          onSelectAsset={({ url, publicId, altText }) =>
                            setEditingProject((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    thumbnailUrl: url,
                                    thumbnailPublicId: publicId,
                                    thumbnailAlt:
                                      altText || prev.thumbnailAlt,
                                  }
                                : null
                            )
                          }
                        />

                        <FormGrid>
                          <TextField
                            label="Project Title"
                            value={editingProject.title}
                            onValueChange={(v) =>
                              setEditingProject((p) =>
                                p ? { ...p, title: v } : null
                              )
                            }
                            required
                          />
                          <TextField
                            label="Category Label"
                            value={editingProject.category}
                            onValueChange={(v) =>
                              setEditingProject((p) =>
                                p
                                  ? {
                                      ...p,
                                      category: v,
                                      filterCategory: v.toLowerCase(),
                                    }
                                  : null
                              )
                            }
                            required
                          />
                          <SelectField
                            label="Status"
                            value={editingProject.status}
                            options={PUBLICATION_STATUS_OPTIONS}
                            onValueChange={(v) =>
                              setEditingProject((p) =>
                                p ? { ...p, status: v } : null
                              )
                            }
                          />
                          <TextField
                            label="Live URL"
                            value={editingProject.liveUrl}
                            onValueChange={(v) =>
                              setEditingProject((p) =>
                                p ? { ...p, liveUrl: v } : null
                              )
                            }
                          />
                          <TextField
                            label="GitHub URL"
                            value={editingProject.githubUrl}
                            onValueChange={(v) =>
                              setEditingProject((p) =>
                                p ? { ...p, githubUrl: v } : null
                              )
                            }
                          />
                          <TextField
                            label="Tech Stack (comma-separated)"
                            value={editingProject.techStackText}
                            onValueChange={(v) =>
                              setEditingProject((p) =>
                                p ? { ...p, techStackText: v } : null
                              )
                            }
                          />
                        </FormGrid>

                        <TextAreaField
                          label="Project Summary"
                          rows={3}
                          value={editingProject.summary}
                          onValueChange={(v) =>
                            setEditingProject((p) =>
                              p ? { ...p, summary: v } : null
                            )
                          }
                        />

                        <Button type="submit" disabled={isBusy}>
                          <Save />
                          Save Project Changes
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                ) : null}

                <Card>
                  <CardHeader>
                    <CardTitle>Add New Project</CardTitle>
                    <CardDescription>
                      Upload a project screenshot directly to Cloudinary or
                      choose from your Media Library.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleCreateProject} className="space-y-4">
                      <CloudinaryImageField
                        label="Project Thumbnail Image"
                        folder="tamjid-portfolio/projects"
                        imageUrl={newProject.thumbnailUrl}
                        publicId={newProject.thumbnailPublicId}
                        altText={newProject.thumbnailAlt}
                        mediaAssets={mediaAssets}
                        onAssetRegistered={registerMediaAssetLocally}
                        onSelectAsset={({ url, publicId, altText }) =>
                          setNewProject((prev) => ({
                            ...prev,
                            thumbnailUrl: url,
                            thumbnailPublicId: publicId,
                            thumbnailAlt: altText || prev.thumbnailAlt,
                          }))
                        }
                      />

                      <FormGrid>
                        <TextField
                          label="Project Title"
                          value={newProject.title}
                          onValueChange={(v) =>
                            setNewProject((p) => ({ ...p, title: v }))
                          }
                          required
                        />
                        <TextField
                          label="Category"
                          value={newProject.category}
                          onValueChange={(v) =>
                            setNewProject((p) => ({
                              ...p,
                              category: v,
                              filterCategory: v.toLowerCase(),
                            }))
                          }
                          required
                        />
                        <SelectField
                          label="Publication Status"
                          value={newProject.status}
                          options={PUBLICATION_STATUS_OPTIONS}
                          onValueChange={(v) =>
                            setNewProject((p) => ({ ...p, status: v }))
                          }
                        />
                        <TextField
                          label="Live Project URL"
                          value={newProject.liveUrl}
                          onValueChange={(v) =>
                            setNewProject((p) => ({ ...p, liveUrl: v }))
                          }
                        />
                        <TextField
                          label="GitHub Repository URL"
                          value={newProject.githubUrl}
                          onValueChange={(v) =>
                            setNewProject((p) => ({ ...p, githubUrl: v }))
                          }
                        />
                        <TextField
                          label="Tech Stack (comma-separated)"
                          value={newProject.techStackText}
                          onValueChange={(v) =>
                            setNewProject((p) => ({ ...p, techStackText: v }))
                          }
                          placeholder="Next.js, TypeScript, MongoDB"
                        />
                      </FormGrid>

                      <TextAreaField
                        label="Project Summary / Modal Description"
                        rows={3}
                        value={newProject.summary}
                        onValueChange={(v) =>
                          setNewProject((p) => ({ ...p, summary: v }))
                        }
                      />

                      <Button type="submit" disabled={isBusy}>
                        <Plus />
                        Create Project
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>
                      Existing Projects ({portfolio.projects.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ItemList>
                      {portfolio.projects.map((project, idx) => (
                        <ItemRow
                          key={project.id}
                          title={project.title}
                          meta={`${project.category}${project.technologies?.length ? ` • ${project.technologies.join(', ')}` : ''}`}
                          media={
                            <img
                              src={buildCloudinaryImageUrl(
                                project.thumbnailUrl,
                                { width: 120 }
                              )}
                              alt={project.thumbnailAlt}
                              className="h-12 w-16 shrink-0 rounded-lg border border-border object-cover"
                            />
                          }
                          badges={
                            <Badge
                              variant={
                                project.status === 'published'
                                  ? 'default'
                                  : 'secondary'
                              }
                            >
                              {project.status}
                            </Badge>
                          }
                          actions={
                            <>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isBusy}
                                onClick={() =>
                                  setEditingProject({
                                    id: project.id,
                                    title: project.title,
                                    slug: project.slug,
                                    category: project.category,
                                    filterCategory: project.filterCategory,
                                    summary:
                                      project.fullDescription ??
                                      project.shortDescription ??
                                      '',
                                    techStackText: (
                                      project.technologies ?? []
                                    ).join(', '),
                                    thumbnailUrl: project.thumbnailUrl,
                                    thumbnailPublicId:
                                      project.thumbnailPublicId,
                                    thumbnailAlt: project.thumbnailAlt,
                                    liveUrl: project.liveUrl,
                                    githubUrl: project.githubUrl ?? '',
                                    status: project.status,
                                    displayOrder: project.displayOrder,
                                  })
                                }
                              >
                                <Pencil />
                                Edit
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isBusy}
                                onClick={() =>
                                  handleToggleProjectStatus(project)
                                }
                              >
                                {project.status === 'published'
                                  ? 'Set Draft'
                                  : 'Publish'}
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                aria-label={`Move ${project.title} up`}
                                disabled={isBusy || idx === 0}
                                onClick={() =>
                                  handleReorder(
                                    'projects',
                                    portfolio.projects.map((p) => p.id),
                                    idx,
                                    'up'
                                  )
                                }
                              >
                                <ArrowUp />
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                aria-label={`Move ${project.title} down`}
                                disabled={
                                  isBusy ||
                                  idx === portfolio.projects.length - 1
                                }
                                onClick={() =>
                                  handleReorder(
                                    'projects',
                                    portfolio.projects.map((p) => p.id),
                                    idx,
                                    'down'
                                  )
                                }
                              >
                                <ArrowDown />
                              </Button>
                              <ConfirmDeleteButton
                                itemLabel={project.title}
                                disabled={isBusy}
                                onConfirm={() =>
                                  handleDeleteEntity('projects', project.id)
                                }
                              />
                            </>
                          }
                        />
                      ))}
                    </ItemList>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* 7. SKILLS TAB */}
            {activeTab === 'skills' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Add Technical Skill</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleCreateSkill} className="space-y-4">
                      <CloudinaryImageField
                        label="Skill Logo / Icon (Optional)"
                        folder="portfolio/logos"
                        imageUrl={newSkill.logoUrl}
                        publicId={newSkill.logoPublicId}
                        altText={newSkill.name}
                        mediaAssets={mediaAssets}
                        allowClear
                        onAssetRegistered={registerMediaAssetLocally}
                        onSelectAsset={({ url, publicId }) =>
                          setNewSkill((prev) => ({
                            ...prev,
                            logoUrl: url,
                            logoPublicId: publicId,
                          }))
                        }
                      />

                      <FormGrid>
                        <TextField
                          label="Skill Name"
                          value={newSkill.name}
                          onValueChange={(v) =>
                            setNewSkill((p) => ({ ...p, name: v }))
                          }
                          placeholder="e.g., Python, Next.js, TypeScript"
                          required
                        />
                        <TextField
                          label="Skill Category Group"
                          value={newSkill.category}
                          onValueChange={(v) =>
                            setNewSkill((p) => ({ ...p, category: v }))
                          }
                          placeholder="e.g., Languages & Frameworks"
                          required
                        />
                        <TextField
                          label="Proficiency (%)"
                          type="number"
                          min={0}
                          max={100}
                          value={String(newSkill.percentageValue)}
                          onValueChange={(v) =>
                            setNewSkill((p) => ({
                              ...p,
                              percentageValue: Number(v),
                            }))
                          }
                          required
                        />
                      </FormGrid>

                      <Button type="submit" disabled={isBusy}>
                        <Plus />
                        Add Skill
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Skills ({portfolio.skills.length})</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ItemList>
                      {portfolio.skills.map((skill, idx) => (
                        <ItemRow
                          key={skill.id}
                          title={skill.name}
                          meta={`${skill.category || 'Core Skills'} • ${skill.percentageLabel}`}
                          actions={
                            <>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isBusy || idx === 0}
                                onClick={() =>
                                  handleReorder(
                                    'skills',
                                    portfolio.skills.map((s) => s.id),
                                    idx,
                                    'up'
                                  )
                                }
                              >
                                <ArrowUp />
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={
                                  isBusy || idx === portfolio.skills.length - 1
                                }
                                onClick={() =>
                                  handleReorder(
                                    'skills',
                                    portfolio.skills.map((s) => s.id),
                                    idx,
                                    'down'
                                  )
                                }
                              >
                                <ArrowDown />
                              </Button>
                              <ConfirmDeleteButton
                                itemLabel={skill.name}
                                disabled={isBusy}
                                onConfirm={() =>
                                  handleDeleteEntity('skills', skill.id)
                                }
                              />
                            </>
                          }
                        />
                      ))}
                    </ItemList>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* 8. RESUME & LINKS TAB */}
            {activeTab === 'resume' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Add Resume or Resource Document</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={handleCreateResumeDoc}
                      className="space-y-4"
                    >
                      <FormGrid>
                        <TextField
                          label="Document Title"
                          value={newResumeDoc.title}
                          onValueChange={(v) =>
                            setNewResumeDoc((p) => ({ ...p, title: v }))
                          }
                          placeholder="e.g., Curriculum Vitae (CV)"
                          required
                        />
                        <TextField
                          label="Document / External URL"
                          value={newResumeDoc.fileUrl}
                          onValueChange={(v) =>
                            setNewResumeDoc((p) => ({ ...p, fileUrl: v }))
                          }
                          placeholder="https://..."
                          required
                        />
                        <SelectField
                          label="Icon"
                          value={newResumeDoc.iconName}
                          options={ION_ICON_OPTIONS}
                          onValueChange={(v) =>
                            setNewResumeDoc((p) => ({ ...p, iconName: v }))
                          }
                        />
                      </FormGrid>

                      <TextAreaField
                        label="Description"
                        rows={2}
                        value={newResumeDoc.description}
                        onValueChange={(v) =>
                          setNewResumeDoc((p) => ({ ...p, description: v }))
                        }
                        required
                      />

                      <Button type="submit" disabled={isBusy}>
                        <Plus />
                        Add Document Card
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>
                      Resume &amp; Links ({portfolio.resumeDocuments.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ItemList>
                      {portfolio.resumeDocuments.map((doc, idx) => (
                        <ItemRow
                          key={doc.id}
                          title={doc.title}
                          meta={`${doc.fileUrl} • ${doc.description}`}
                          actions={
                            <>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isBusy || idx === 0}
                                onClick={() =>
                                  handleReorder(
                                    'resumeDocuments',
                                    portfolio.resumeDocuments.map((d) => d.id),
                                    idx,
                                    'up'
                                  )
                                }
                              >
                                <ArrowUp />
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={
                                  isBusy ||
                                  idx === portfolio.resumeDocuments.length - 1
                                }
                                onClick={() =>
                                  handleReorder(
                                    'resumeDocuments',
                                    portfolio.resumeDocuments.map((d) => d.id),
                                    idx,
                                    'down'
                                  )
                                }
                              >
                                <ArrowDown />
                              </Button>
                              <ConfirmDeleteButton
                                itemLabel={doc.title}
                                disabled={isBusy}
                                onConfirm={() =>
                                  handleDeleteEntity('resumeDocuments', doc.id)
                                }
                              />
                            </>
                          }
                        />
                      ))}
                    </ItemList>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* 9. NAVIGATION & SOCIALS TAB */}
            {activeTab === 'navigation' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Header Navigation Tabs</CardTitle>
                    <CardDescription>
                      Reorder navigation tabs matching the Reference Portfolio
                      sections.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ItemList>
                      {portfolio.navigationItems.map((nav, idx) => (
                        <ItemRow
                          key={nav.id}
                          title={nav.label}
                          meta={`Section slug: #${nav.slug}`}
                          badges={
                            nav.isDefault ? (
                              <Badge variant="default">Default View</Badge>
                            ) : undefined
                          }
                          actions={
                            <>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isBusy || idx === 0}
                                onClick={() =>
                                  handleReorder(
                                    'navigationItems',
                                    portfolio.navigationItems.map((n) => n.id),
                                    idx,
                                    'up'
                                  )
                                }
                              >
                                <ArrowUp />
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={
                                  isBusy ||
                                  idx === portfolio.navigationItems.length - 1
                                }
                                onClick={() =>
                                  handleReorder(
                                    'navigationItems',
                                    portfolio.navigationItems.map((n) => n.id),
                                    idx,
                                    'down'
                                  )
                                }
                              >
                                <ArrowDown />
                              </Button>
                            </>
                          }
                        />
                      ))}
                    </ItemList>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Add Social Profile Link</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={handleCreateSocialLink}
                      className="space-y-4"
                    >
                      <FormGrid>
                        <TextField
                          label="Platform Name"
                          value={newSocialLink.platform}
                          onValueChange={(v) =>
                            setNewSocialLink((p) => ({ ...p, platform: v }))
                          }
                          placeholder="GitHub, LinkedIn, etc."
                          required
                        />
                        <TextField
                          label="Profile URL"
                          value={newSocialLink.url}
                          onValueChange={(v) =>
                            setNewSocialLink((p) => ({ ...p, url: v }))
                          }
                          required
                        />
                        <SelectField
                          label="Icon"
                          value={newSocialLink.iconName}
                          options={ION_ICON_OPTIONS}
                          onValueChange={(v) =>
                            setNewSocialLink((p) => ({ ...p, iconName: v }))
                          }
                        />
                      </FormGrid>

                      <Button type="submit" disabled={isBusy}>
                        <Plus />
                        Add Social Link
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>
                      Social Links ({portfolio.socialLinks.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ItemList>
                      {portfolio.socialLinks.map((social, idx) => (
                        <ItemRow
                          key={social.id}
                          title={social.platform}
                          meta={social.url}
                          actions={
                            <>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isBusy || idx === 0}
                                onClick={() =>
                                  handleReorder(
                                    'socialLinks',
                                    portfolio.socialLinks.map((s) => s.id),
                                    idx,
                                    'up'
                                  )
                                }
                              >
                                <ArrowUp />
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={
                                  isBusy ||
                                  idx === portfolio.socialLinks.length - 1
                                }
                                onClick={() =>
                                  handleReorder(
                                    'socialLinks',
                                    portfolio.socialLinks.map((s) => s.id),
                                    idx,
                                    'down'
                                  )
                                }
                              >
                                <ArrowDown />
                              </Button>
                              <ConfirmDeleteButton
                                itemLabel={social.platform}
                                disabled={isBusy}
                                onConfirm={() =>
                                  handleDeleteEntity('socialLinks', social.id)
                                }
                              />
                            </>
                          }
                        />
                      ))}
                    </ItemList>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* 10. CLOUDINARY MEDIA LIBRARY TAB */}
            {activeTab === 'media' && (
              <Card>
                <CardHeader>
                  <CardTitle>Cloudinary Media Library</CardTitle>
                  <CardDescription>
                    Upload images directly from your device to Cloudinary,
                    inspect metadata &amp; active portfolio references, and
                    delete unused or referenced assets server-side.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <CloudinaryMediaLibraryPanel
                    mediaAssets={mediaAssets}
                    onAssetsChange={setMediaAssets}
                    onRefreshPortfolio={refreshPortfolioSnapshot}
                    onFeedback={setFeedback}
                  />
                </CardContent>
              </Card>
            )}

            {/* 11. CONTACT INBOX TAB */}
            {activeTab === 'messages' && (
              <Card>
                <CardHeader>
                  <CardTitle>Contact Messages ({messages.length})</CardTitle>
                  <CardDescription>
                    Messages submitted via the public Contact form.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {messages.length === 0 ? (
                    <EmptyState>No contact messages received yet.</EmptyState>
                  ) : (
                    <ItemList>
                      {messages.map((msg) => (
                        <ItemRow
                          key={msg.id}
                          highlighted={!msg.isRead}
                          title={`${msg.fullname} (${msg.email})`}
                          meta={msg.message}
                          badges={
                            <Badge
                              variant={msg.isRead ? 'secondary' : 'default'}
                            >
                              {msg.isRead ? 'Read' : 'Unread'}
                            </Badge>
                          }
                          actions={
                            <>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isBusy}
                                onClick={() => handleToggleMessageRead(msg)}
                              >
                                {msg.isRead ? 'Mark Unread' : 'Mark Read'}
                              </Button>
                              <ConfirmDeleteButton
                                itemLabel={`message from ${msg.fullname}`}
                                disabled={isBusy}
                                onConfirm={() => handleDeleteMessage(msg.id)}
                              />
                            </>
                          }
                        />
                      ))}
                    </ItemList>
                  )}
                </CardContent>
              </Card>
            )}

            {/* 12. SITE & APPEARANCE TAB */}
            {activeTab === 'settings' && (
              <Card>
                <CardHeader>
                  <CardTitle>Site Metadata, Theme &amp; Map Settings</CardTitle>
                  <CardDescription>
                    Configure SEO metadata, color theme defaults (preserving
                    Smoky Black / Onyx / Orange-Yellow Crayola), and contact map
                    embed URL.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSaveSettings} className="space-y-6">
                    <CloudinaryImageField
                      label="OpenGraph Social Preview Image (Optional)"
                      folder="portfolio/miscellaneous"
                      imageUrl={settingsForm.ogImageUrl ?? ''}
                      publicId={settingsForm.ogImagePublicId}
                      altText={settingsForm.siteTitle}
                      mediaAssets={mediaAssets}
                      allowClear
                      onAssetRegistered={registerMediaAssetLocally}
                      onSelectAsset={({ url, publicId }) =>
                        setSettingsForm((prev) => ({
                          ...prev,
                          ogImageUrl: url || undefined,
                          ogImagePublicId: publicId,
                        }))
                      }
                    />

                    <FormGrid>
                      <TextField
                        label="Site Title"
                        value={settingsForm.siteTitle}
                        onValueChange={(v) =>
                          setSettingsForm((p) => ({ ...p, siteTitle: v }))
                        }
                        required
                      />
                      <SelectField
                        label="Default Theme"
                        value={settingsForm.defaultTheme}
                        options={THEME_OPTIONS}
                        onValueChange={(v) =>
                          setSettingsForm((p) => ({ ...p, defaultTheme: v }))
                        }
                      />
                      <SelectField
                        label="Default Landing Section"
                        value={
                          (NAV_SLUG_OPTIONS.some(
                            (o) =>
                              o.value ===
                              portfolio.navigationItems.find(
                                (n) => n.isDefault
                              )?.slug
                          )
                            ? portfolio.navigationItems.find(
                                (n) => n.isDefault
                              )?.slug
                            : 'home') as PortfolioPageSlug
                        }
                        options={NAV_SLUG_OPTIONS}
                        onValueChange={() => {}}
                      />
                      <TextField
                        label="Contact Form Heading"
                        value={settingsForm.contactFormTitle}
                        onValueChange={(v) =>
                          setSettingsForm((p) => ({
                            ...p,
                            contactFormTitle: v,
                          }))
                        }
                        required
                      />
                      <TextField
                        label="Contact Submit Button Label"
                        value={settingsForm.contactSubmitLabel}
                        onValueChange={(v) =>
                          setSettingsForm((p) => ({
                            ...p,
                            contactSubmitLabel: v,
                          }))
                        }
                        required
                      />
                      <TextField
                        label="Google Maps Embed URL"
                        value={settingsForm.mapEmbedUrl}
                        onValueChange={(v) =>
                          setSettingsForm((p) => ({ ...p, mapEmbedUrl: v }))
                        }
                        required
                      />
                    </FormGrid>

                    <TextAreaField
                      label="SEO Site Description"
                      rows={3}
                      value={settingsForm.siteDescription}
                      onValueChange={(v) =>
                        setSettingsForm((p) => ({
                          ...p,
                          siteDescription: v,
                        }))
                      }
                      required
                    />

                    <Button type="submit" disabled={isBusy}>
                      <Save />
                      Save Site Settings
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
