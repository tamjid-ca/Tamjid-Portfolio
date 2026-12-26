'use client';

import {
  AlertCircle,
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
  Moon,
  Plus,
  RefreshCw,
  Save,
  Settings,
  Sparkles,
  Star,
  Sun,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';
import { ThemeProvider, useTheme } from '@/components/theme/ThemeProvider';
import { buildCloudinaryImageUrl } from '@/lib/cloudinary/url';
import {
  DEFAULT_SKILL_CATEGORIES,
  type AchievementDTO,
  type CertificationDTO,
  type ContactMessageDTO,
  type EducationDTO,
  type InterestDTO,
  type IonIconName,
  type MediaAssetDTO,
  type NavigationItemDTO,
  type PortfolioDataDTO,
  type PortfolioPageSlug,
  type PublicationStatus,
  type ResumeDocumentType,
  type SocialLinkDTO,
  type ThemeMode,
} from '@/types/portfolio';
import {
  CheckboxField,
  ConfirmDeleteButton,
  DatePickerField,
  EditActionButton,
  EmptyState,
  FormGrid,
  ItemList,
  ItemRow,
  PUBLICATION_STATUS_OPTIONS,
  ReorderActionButtons,
  SelectField,
  TextAreaField,
  TextField,
  VisibilityToggleButton,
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
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './ui/card';
import { FieldLegend, FieldSet } from './ui/field';
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
} from './ui/menubar';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from './ui/sidebar';
import { ToastProvider, Toaster, useToast } from './ui/toast';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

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

type ReorderCollectionName =
  | 'socialLinks'
  | 'navigationItems'
  | 'interests'
  | 'education'
  | 'certifications'
  | 'experience'
  | 'skills'
  | 'achievements'
  | 'projects'
  | 'resumeDocuments';

const ADMIN_TABS: Array<{
  id: AdminTabId;
  group: 'content' | 'system';
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'dashboard',
    group: 'content',
    label: 'Overview',
    description: 'Portfolio metrics, content health & quick navigation',
    icon: LayoutDashboard,
  },
  {
    id: 'profile',
    group: 'content',
    label: 'Profile & Hero',
    description: 'Identity, hero tagline roles, biography & contact facts',
    icon: UserCheck,
  },
  {
    id: 'about',
    group: 'content',
    label: 'About & Interests',
    description: 'Manage interest cards & focus areas in the About section',
    icon: Sparkles,
  },
  {
    id: 'education',
    group: 'content',
    label: 'Education & Certifications',
    description: 'Academic institutions and verified online certifications',
    icon: GraduationCap,
  },
  {
    id: 'experience',
    group: 'content',
    label: 'Experience & Competitions',
    description: 'Professional experience and competition/award highlights',
    icon: Briefcase,
  },
  {
    id: 'projects',
    group: 'content',
    label: 'Projects',
    description: 'Showcase projects, tech stack, images & category filters',
    icon: FolderKanban,
  },
  {
    id: 'skills',
    group: 'content',
    label: 'Skills',
    description: 'Skill section headings, categorized skills, icons & logos',
    icon: Wrench,
  },
  {
    id: 'resume',
    group: 'content',
    label: 'Resume & Links',
    description: 'Resume / CV, inline Cover Letter & resource documents',
    icon: FileText,
  },
  {
    id: 'navigation',
    group: 'system',
    label: 'Navigation & Socials',
    description: 'Header navigation tabs and social profile links',
    icon: Compass,
  },
  {
    id: 'media',
    group: 'system',
    label: 'Cloudinary Media',
    description: 'Direct device image upload, gallery search & cloud deletion',
    icon: ImageIcon,
  },
  {
    id: 'messages',
    group: 'system',
    label: 'Contact Inbox',
    description: 'Visitor messages submitted through the contact form',
    icon: Inbox,
  },
  {
    id: 'settings',
    group: 'system',
    label: 'Site & Appearance',
    description: 'SEO metadata, theme defaults, 3D backdrop & map config',
    icon: Settings,
  },
];

const ION_ICON_OPTIONS: Array<{ value: IonIconName; label: string }> = [
  { value: 'code-slash-outline', label: 'Code / Software' },
  { value: 'globe-outline', label: 'Globe / Web' },
  { value: 'phone-portrait-outline', label: 'Mobile / Apps' },
  { value: 'hardware-chip-outline', label: 'Hardware / AI Chip' },
  { value: 'terminal-outline', label: 'Terminal / CLI' },
  { value: 'layers-outline', label: 'Layers / Frameworks' },
  { value: 'color-palette-outline', label: 'Design / UI Palette' },
  { value: 'rocket-outline', label: 'Rocket / Exploration' },
  { value: 'git-branch-outline', label: 'Git / Open Source' },
  { value: 'document-text-outline', label: 'Document / Resume' },
  { value: 'mail-outline', label: 'Mail / Cover Letter' },
  { value: 'link-outline', label: 'External Link' },
  { value: 'download-outline', label: 'Download' },
  { value: 'open-outline', label: 'Open Document' },
  { value: 'trophy-outline', label: 'Trophy / Competition' },
  { value: 'ribbon-outline', label: 'Ribbon / Certificate' },
  { value: 'book-outline', label: 'Book / Education' },
  { value: 'logo-github', label: 'GitHub' },
  { value: 'logo-linkedin', label: 'LinkedIn' },
  { value: 'logo-facebook', label: 'Facebook' },
];

const SKILL_ICON_NONE = '__none__';
const CUSTOM_CATEGORY_VALUE = '__custom__';

const RESUME_DOC_TYPE_OPTIONS: Array<{
  value: ResumeDocumentType;
  label: string;
}> = [
  { value: 'resume', label: 'Resume / CV' },
  { value: 'cover-letter', label: 'Cover Letter' },
  { value: 'link', label: 'Resource Link' },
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

const CANONICAL_NAV_SLUG_SET = new Set<string>(
  NAV_SLUG_OPTIONS.map((item) => item.value)
);

const MONTH_LONG_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function formatIsoDateToLongDisplay(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return '';
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthName = MONTH_LONG_NAMES[monthIdx];
  if (!monthName || day < 1 || day > 31) return '';
  return `${monthName} ${day}, ${year}`;
}

function slugifyProjectTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function resolveSkillCategories(portfolio: PortfolioDataDTO): string[] {
  const configured = portfolio.siteSettings.skillCategories;
  return Array.isArray(configured) && configured.length > 0
    ? configured
    : [...DEFAULT_SKILL_CATEGORIES];
}

function buildProfileFormState(portfolio: PortfolioDataDTO) {
  return {
    ...portfolio.profile,
    aboutParagraphsText: portfolio.profile.aboutParagraphs.join('\n\n'),
    taglineRolesText: (portfolio.profile.taglineRoles ?? []).join(', '),
  };
}

function buildSettingsFormState(portfolio: PortfolioDataDTO) {
  return {
    ...portfolio.siteSettings,
    skillCategories: resolveSkillCategories(portfolio),
    seoKeywordsText: (portfolio.siteSettings.seoKeywords ?? []).join(', '),
    googleScriptWebhookUrl: portfolio.siteSettings.googleScriptWebhookUrl ?? '',
  };
}

function useOptionalToast() {
  try {
    return useToast();
  } catch {
    return null;
  }
}

export function AdminDashboardClient(props: AdminDashboardClientProps) {
  const resolvedPortfolio = (props.initialData ?? props.initialPortfolio)!;
  const existingToast = useOptionalToast();

  const innerContent = (
    <TooltipProvider>
      <ThemeProvider
        defaultTheme={resolvedPortfolio.siteSettings.defaultTheme}
        enableThemeToggle
      >
        <SidebarProvider className="admin-cms-root">
          <AdminDashboardWorkspace
            {...props}
            resolvedInitialPortfolio={resolvedPortfolio}
          />
        </SidebarProvider>
      </ThemeProvider>
    </TooltipProvider>
  );

  if (existingToast) {
    return innerContent;
  }

  return (
    <ToastProvider>
      {innerContent}
      <Toaster />
    </ToastProvider>
  );
}

interface AdminDashboardWorkspaceProps extends AdminDashboardClientProps {
  resolvedInitialPortfolio: PortfolioDataDTO;
}

function AdminDashboardWorkspace({
  adminEmail = 'admin@tamjid.dev',
  resolvedInitialPortfolio,
  initialMessages,
  initialMediaAssets,
  initialTab = 'dashboard',
}: AdminDashboardWorkspaceProps) {
  const { toast } = useToast();
  const { theme, toggleTheme } = useTheme();
  const { isMobile, setOpenMobile, toggleSidebar } = useSidebar();

  const [activeTab, setActiveTab] = useState<AdminTabId>(initialTab);
  const [portfolio, setPortfolio] = useState<PortfolioDataDTO>(
    resolvedInitialPortfolio
  );
  const [messages, setMessages] =
    useState<ContactMessageDTO[]>(initialMessages);
  const [mediaAssets, setMediaAssets] =
    useState<MediaAssetDTO[]>(initialMediaAssets);

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const skillCategories = useMemo(
    () => resolveSkillCategories(portfolio),
    [portfolio]
  );

  const canonicalNavItems = useMemo(
    () =>
      portfolio.navigationItems.filter((item) =>
        CANONICAL_NAV_SLUG_SET.has(item.slug)
      ),
    [portfolio.navigationItems]
  );

  const notifyFeedback = (next: {
    type: 'success' | 'error';
    message: string;
  }) => {
    setFeedback(next);
    toast({
      title: next.type === 'error' ? 'Action failed' : 'Saved',
      description: next.message,
      variant: next.type === 'error' ? 'destructive' : 'success',
    });
  };

  // 1. Profile & Hero Form State
  const [profileForm, setProfileForm] = useState(() =>
    buildProfileFormState(resolvedInitialPortfolio)
  );

  // 2. Site Settings Form State
  const [settingsForm, setSettingsForm] = useState(() =>
    buildSettingsFormState(resolvedInitialPortfolio)
  );

  // 3. Interests State
  const [newInterest, setNewInterest] = useState<{
    title: string;
    iconName: IonIconName;
    iconColor: string;
    visible: boolean;
  }>({
    title: '',
    iconName: 'code-slash-outline',
    iconColor: '',
    visible: true,
  });
  const [editingInterest, setEditingInterest] = useState<InterestDTO | null>(
    null
  );

  // 4. Education State
  const [newEducation, setNewEducation] = useState({
    institution: '',
    degree: '',
    department: '',
    dateRange: '',
    description: '',
    websiteUrl: '',
    logoUrl: '',
    logoPublicId: undefined as string | undefined,
    visible: true,
  });
  const [editingEducation, setEditingEducation] = useState<EducationDTO | null>(
    null
  );

  // 5. Certification State
  const [newCertification, setNewCertification] = useState({
    title: '',
    issuer: '',
    issueDate: '',
    credentialUrl: '',
    imageUrl: '',
    imagePublicId: undefined as string | undefined,
    imageAlt: '',
    status: 'published' as PublicationStatus,
  });
  const [editingCertification, setEditingCertification] =
    useState<CertificationDTO | null>(null);

  // 6. Experience State
  const [newExperience, setNewExperience] = useState({
    position: '',
    company: '',
    employmentType: '',
    location: '',
    dateRange: '',
    description: '',
    companyUrl: '',
    responsibilitiesText: '',
    technologiesText: '',
    isCurrent: false,
    visible: true,
  });
  const [editingExperience, setEditingExperience] = useState<{
    id: string;
    position: string;
    company: string;
    employmentType: string;
    location: string;
    dateRange: string;
    description: string;
    companyUrl: string;
    responsibilitiesText: string;
    technologiesText: string;
    isCurrent: boolean;
    visible: boolean;
  } | null>(null);

  // 7. Achievement / Competition State
  const [newAchievement, setNewAchievement] = useState({
    title: '',
    issuer: '',
    dateDisplay: '',
    description: '',
    certificateUrl: '',
    status: 'published' as PublicationStatus,
  });
  const [editingAchievement, setEditingAchievement] =
    useState<AchievementDTO | null>(null);

  // 8. Project State
  const [newProject, setNewProject] = useState({
    title: '',
    slug: '',
    category: 'Web development',
    filterCategory: 'web development',
    summary: '',
    techStackText: '',
    thumbnailUrl: '/assets/images/my-avatar.jpg',
    thumbnailPublicId: undefined as string | undefined,
    thumbnailAlt: '',
    liveUrl: '#',
    githubUrl: '',
    featured: false,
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
    featured: boolean;
    status: PublicationStatus;
    displayOrder: number;
  } | null>(null);

  // 9. Skill Categories & Skills State (NO percentage progress bars)
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategoryIndex, setEditingCategoryIndex] = useState<
    number | null
  >(null);
  const [editingCategoryValue, setEditingCategoryValue] = useState('');

  const [newSkill, setNewSkill] = useState({
    name: '',
    categoryChoice:
      resolveSkillCategories(resolvedInitialPortfolio)[0] ??
      'Languages and Databases',
    customCategory: '',
    iconName: 'code-slash-outline',
    logoUrl: '',
    logoPublicId: undefined as string | undefined,
    visible: true,
  });
  const [editingSkill, setEditingSkill] = useState<{
    id: string;
    name: string;
    categoryChoice: string;
    customCategory: string;
    iconName: string;
    logoUrl: string;
    logoPublicId?: string;
    visible: boolean;
  } | null>(null);

  // 10. Resume & Cover Letter Documents State
  const [newResumeDoc, setNewResumeDoc] = useState<{
    title: string;
    description: string;
    documentType: ResumeDocumentType;
    fileUrl: string;
    downloadUrl: string;
    content: string;
    iconName: IonIconName;
    visible: boolean;
  }>({
    title: '',
    description: '',
    documentType: 'resume',
    fileUrl: '',
    downloadUrl: '',
    content: '',
    iconName: 'document-text-outline',
    visible: true,
  });
  const [resumeValidationError, setResumeValidationError] = useState<
    string | null
  >(null);
  const [editingResumeDoc, setEditingResumeDoc] = useState<{
    id: string;
    title: string;
    description: string;
    documentType: ResumeDocumentType;
    fileUrl: string;
    downloadUrl: string;
    content: string;
    iconName: IonIconName;
    visible: boolean;
  } | null>(null);
  const [editResumeValidationError, setEditResumeValidationError] = useState<
    string | null
  >(null);

  // 11. Navigation & Social Links State
  const [editingNavItem, setEditingNavItem] =
    useState<NavigationItemDTO | null>(null);

  const [newSocialLink, setNewSocialLink] = useState<{
    platform: string;
    url: string;
    iconName: IonIconName;
    visible: boolean;
  }>({
    platform: '',
    url: '',
    iconName: 'logo-github',
    visible: true,
  });
  const [editingSocialLink, setEditingSocialLink] =
    useState<SocialLinkDTO | null>(null);

  const registerMediaAssetLocally = (asset: MediaAssetDTO) => {
    setMediaAssets((prev) => [
      asset,
      ...prev.filter((item) => item.id !== asset.id),
    ]);
  };

  const syncFormSnapshots = (nextData: PortfolioDataDTO) => {
    setPortfolio(nextData);
    setProfileForm(buildProfileFormState(nextData));
    setSettingsForm(buildSettingsFormState(nextData));
  };

  const refreshPortfolioSnapshot = async () => {
    const res = await fetch('/api/admin/portfolio');
    if (res.ok) {
      const json = (await res.json()) as { data?: PortfolioDataDTO };
      if (json.data) {
        syncFormSnapshots(json.data);
      }
    }
  };

  const selectTab = (tabId: AdminTabId) => {
    setActiveTab(tabId);
    if (isMobile) {
      setOpenMobile(false);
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
      notifyFeedback({ type: 'success', message: successMsg });
      return json;
    } catch (error) {
      notifyFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Operation failed.',
      });
      return null;
    } finally {
      setIsBusy(false);
    }
  };

  const updateCollectionItem = (
    entity: ReorderCollectionName,
    id: string,
    payload: Record<string, unknown>,
    successMsg: string
  ) =>
    runMutation(
      () =>
        fetch('/api/admin/portfolio', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ entity, id, payload }),
        }),
      successMsg
    );

  const handleReorder = async (
    collection: ReorderCollectionName,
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

  // Profile Save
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

  // Site Settings Save
  const handleSaveSettings = async (event: React.FormEvent) => {
    event.preventDefault();
    const seoKeywords = settingsForm.seoKeywordsText
      .split(',')
      .map((kw) => kw.trim())
      .filter(Boolean);

    await runMutation(
      () =>
        fetch('/api/admin/portfolio', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'siteSettings',
            payload: {
              siteTitle: settingsForm.siteTitle,
              siteDescription: settingsForm.siteDescription,
              faviconUrl: settingsForm.faviconUrl,
              faviconPublicId: settingsForm.faviconPublicId,
              defaultTheme: settingsForm.defaultTheme,
              enableThemeToggle: settingsForm.enableThemeToggle,
              enableThreeD: settingsForm.enableThreeD,
              mapEmbedUrl: settingsForm.mapEmbedUrl,
              contactFormTitle: settingsForm.contactFormTitle,
              contactSubmitLabel: settingsForm.contactSubmitLabel,
              googleScriptWebhookUrl: settingsForm.googleScriptWebhookUrl,
              seoKeywords,
              skillCategories: settingsForm.skillCategories,
              ogImageUrl: settingsForm.ogImageUrl,
              ogImagePublicId: settingsForm.ogImagePublicId,
            },
          }),
        }),
      'Site & appearance settings updated.'
    );
  };

  // Default Landing Section via navigationItems
  const handleSetDefaultLandingSection = async (
    targetSlug: PortfolioPageSlug
  ) => {
    const targetNav = canonicalNavItems.find((n) => n.slug === targetSlug);
    if (!targetNav) {
      notifyFeedback({
        type: 'error',
        message: `Navigation item for #${targetSlug} was not found.`,
      });
      return;
    }

    setIsBusy(true);
    setFeedback(null);
    try {
      const previousDefaults = canonicalNavItems.filter(
        (n) => n.isDefault && n.id !== targetNav.id
      );

      for (const prev of previousDefaults) {
        const unsetRes = await fetch('/api/admin/portfolio', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'navigationItems',
            id: prev.id,
            payload: { isDefault: false },
          }),
        });
        if (!unsetRes.ok) {
          throw new Error('Failed to clear previous default landing section.');
        }
      }

      const setRes = await fetch('/api/admin/portfolio', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity: 'navigationItems',
          id: targetNav.id,
          payload: { isDefault: true },
        }),
      });
      if (!setRes.ok) {
        throw new Error('Failed to update default landing section.');
      }

      await refreshPortfolioSnapshot();
      notifyFeedback({
        type: 'success',
        message: `Default landing section set to "${targetNav.label}" (#${targetSlug}).`,
      });
    } catch (error) {
      notifyFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Failed to update default landing section.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  // Persist Skill Categories on SiteSettings
  const saveSkillCategories = async (
    nextCategories: string[],
    successMsg: string
  ) => {
    return runMutation(
      () =>
        fetch('/api/admin/portfolio', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'siteSettings',
            payload: {
              ...portfolio.siteSettings,
              skillCategories: nextCategories,
            },
          }),
        }),
      successMsg
    );
  };

  const handleAddSkillCategory = async (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = newCategoryName.trim();
    if (!cleaned) return;
    if (
      skillCategories.some(
        (cat) => cat.toLowerCase() === cleaned.toLowerCase()
      )
    ) {
      notifyFeedback({
        type: 'error',
        message: `Skill section "${cleaned}" already exists.`,
      });
      return;
    }

    const res = await saveSkillCategories(
      [...skillCategories, cleaned],
      `Added skill section "${cleaned}".`
    );
    if (res) {
      setNewCategoryName('');
    }
  };

  const handleMoveSkillCategory = async (
    index: number,
    direction: 'up' | 'down'
  ) => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= skillCategories.length) return;
    const reordered = [...skillCategories];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    await saveSkillCategories(reordered, 'Updated skill section order.');
  };

  const handleSaveCategoryRename = async (event: React.FormEvent) => {
    event.preventDefault();
    if (editingCategoryIndex === null) return;
    const oldName = skillCategories[editingCategoryIndex];
    const nextName = editingCategoryValue.trim();
    if (!oldName || !nextName) return;

    if (
      nextName.toLowerCase() !== oldName.toLowerCase() &&
      skillCategories.some(
        (cat) => cat.toLowerCase() === nextName.toLowerCase()
      )
    ) {
      notifyFeedback({
        type: 'error',
        message: `Skill section "${nextName}" already exists.`,
      });
      return;
    }

    const updatedList = skillCategories.map((cat, idx) =>
      idx === editingCategoryIndex ? nextName : cat
    );

    setIsBusy(true);
    setFeedback(null);
    try {
      const settingsRes = await fetch('/api/admin/portfolio', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity: 'siteSettings',
          payload: {
            ...portfolio.siteSettings,
            skillCategories: updatedList,
          },
        }),
      });
      if (!settingsRes.ok) {
        throw new Error('Failed to rename skill section.');
      }

      if (oldName !== nextName) {
        const affectedSkills = portfolio.skills.filter(
          (skill) => skill.category.toLowerCase() === oldName.toLowerCase()
        );
        for (const skill of affectedSkills) {
          await fetch('/api/admin/portfolio', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              entity: 'skills',
              id: skill.id,
              payload: { category: nextName },
            }),
          });
        }
      }

      await refreshPortfolioSnapshot();
      setEditingCategoryIndex(null);
      setEditingCategoryValue('');
      notifyFeedback({
        type: 'success',
        message: `Renamed skill section to "${nextName}".`,
      });
    } catch (error) {
      notifyFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Failed to rename skill section.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeleteSkillCategory = async (index: number) => {
    const removed = skillCategories[index];
    if (skillCategories.length <= 1) {
      notifyFeedback({
        type: 'error',
        message: 'At least one skill section must remain configured.',
      });
      return;
    }
    const nextList = skillCategories.filter((_, idx) => idx !== index);
    await saveSkillCategories(
      nextList,
      `Removed skill section "${removed}".`
    );
  };

  // Interest Create / Update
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
              title: newInterest.title,
              iconName: newInterest.iconName,
              iconColor: newInterest.iconColor.trim() || undefined,
              displayOrder: portfolio.interests.length + 1,
              visible: newInterest.visible,
            },
          }),
        }),
      'Added new interest card.'
    );
    if (res) {
      setNewInterest({
        title: '',
        iconName: 'code-slash-outline',
        iconColor: '',
        visible: true,
      });
    }
  };

  const handleSaveEditedInterest = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingInterest) return;
    const res = await updateCollectionItem(
      'interests',
      editingInterest.id,
      {
        title: editingInterest.title,
        iconName: editingInterest.iconName,
        iconColor: editingInterest.iconColor?.trim() || undefined,
        visible: editingInterest.visible,
      },
      `Updated interest "${editingInterest.title}".`
    );
    if (res) {
      setEditingInterest(null);
    }
  };

  // Education Create / Update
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
              visible: newEducation.visible,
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
        visible: true,
      });
    }
  };

  const handleSaveEditedEducation = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingEducation) return;
    const res = await updateCollectionItem(
      'education',
      editingEducation.id,
      {
        institution: editingEducation.institution,
        degree: editingEducation.degree || undefined,
        department: editingEducation.department || undefined,
        dateRange: editingEducation.dateRange,
        description: editingEducation.description,
        websiteUrl: editingEducation.websiteUrl || undefined,
        logoUrl: editingEducation.logoUrl || undefined,
        logoPublicId: editingEducation.logoPublicId || undefined,
        visible: editingEducation.visible,
      },
      `Updated education "${editingEducation.institution}".`
    );
    if (res) {
      setEditingEducation(null);
    }
  };

  // Certification Create / Update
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
              imageAlt: newCertification.imageAlt || newCertification.title,
              displayOrder: portfolio.certifications.length + 1,
              status: newCertification.status,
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
        status: 'published',
      });
    }
  };

  const handleSaveEditedCertification = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingCertification) return;
    const res = await updateCollectionItem(
      'certifications',
      editingCertification.id,
      {
        title: editingCertification.title,
        issuer: editingCertification.issuer,
        dateDisplay: editingCertification.dateDisplay || '',
        verificationUrl: editingCertification.verificationUrl || '#',
        imageUrl: editingCertification.imageUrl || '',
        imagePublicId: editingCertification.imagePublicId || undefined,
        imageAlt: editingCertification.imageAlt || editingCertification.title,
        status: editingCertification.status,
      },
      `Updated certification "${editingCertification.title}".`
    );
    if (res) {
      setEditingCertification(null);
    }
  };

  // Experience Create / Update
  const handleCreateExperience = async (event: React.FormEvent) => {
    event.preventDefault();
    const responsibilities = newExperience.responsibilitiesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const technologies = newExperience.technologiesText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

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
              employmentType: newExperience.employmentType || undefined,
              location: newExperience.location || undefined,
              dateRange: newExperience.dateRange,
              description: newExperience.description,
              companyUrl: newExperience.companyUrl || undefined,
              responsibilities:
                responsibilities.length > 0 ? responsibilities : undefined,
              technologies: technologies.length > 0 ? technologies : undefined,
              isCurrent: newExperience.isCurrent,
              displayOrder: portfolio.experience.length + 1,
              visible: newExperience.visible,
            },
          }),
        }),
      'Added experience entry.'
    );
    if (res) {
      setNewExperience({
        position: '',
        company: '',
        employmentType: '',
        location: '',
        dateRange: '',
        description: '',
        companyUrl: '',
        responsibilitiesText: '',
        technologiesText: '',
        isCurrent: false,
        visible: true,
      });
    }
  };

  const handleSaveEditedExperience = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingExperience) return;
    const responsibilities = editingExperience.responsibilitiesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const technologies = editingExperience.technologiesText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const res = await updateCollectionItem(
      'experience',
      editingExperience.id,
      {
        position: editingExperience.position,
        company: editingExperience.company || undefined,
        employmentType: editingExperience.employmentType || undefined,
        location: editingExperience.location || undefined,
        dateRange: editingExperience.dateRange,
        description: editingExperience.description,
        companyUrl: editingExperience.companyUrl || undefined,
        responsibilities,
        technologies,
        isCurrent: editingExperience.isCurrent,
        visible: editingExperience.visible,
      },
      `Updated experience "${editingExperience.position}".`
    );
    if (res) {
      setEditingExperience(null);
    }
  };

  // Achievement / Competition Create / Update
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

  const handleSaveEditedAchievement = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingAchievement) return;
    const res = await updateCollectionItem(
      'achievements',
      editingAchievement.id,
      {
        title: editingAchievement.title,
        issuer: editingAchievement.issuer,
        dateDisplay: editingAchievement.dateDisplay,
        description: editingAchievement.description,
        verificationUrl: editingAchievement.verificationUrl || undefined,
        status: editingAchievement.status,
      },
      `Updated competition / achievement "${editingAchievement.title}".`
    );
    if (res) {
      setEditingAchievement(null);
    }
  };

  // Project Create / Update
  const handleCreateProject = async (event: React.FormEvent) => {
    event.preventDefault();
    const slug =
      newProject.slug.trim() || slugifyProjectTitle(newProject.title);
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
              featured: newProject.featured,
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
        thumbnailUrl: '/assets/images/my-avatar.jpg',
        thumbnailPublicId: undefined,
        thumbnailAlt: '',
        liveUrl: '#',
        githubUrl: '',
        featured: false,
        status: 'published',
      });
    }
  };

  const handleSaveEditedProject = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingProject) return;

    const techStack = editingProject.techStackText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await updateCollectionItem(
      'projects',
      editingProject.id,
      {
        title: editingProject.title,
        slug:
          editingProject.slug.trim() ||
          slugifyProjectTitle(editingProject.title),
        category: editingProject.category,
        filterCategory:
          editingProject.filterCategory ||
          editingProject.category.toLowerCase(),
        shortDescription: editingProject.summary || undefined,
        fullDescription: editingProject.summary || undefined,
        technologies: techStack,
        thumbnailUrl: editingProject.thumbnailUrl,
        thumbnailPublicId: editingProject.thumbnailPublicId,
        thumbnailAlt: editingProject.thumbnailAlt || editingProject.title,
        liveUrl: editingProject.liveUrl || '#',
        githubUrl: editingProject.githubUrl || undefined,
        featured: editingProject.featured,
        displayOrder: editingProject.displayOrder,
        status: editingProject.status,
      },
      `Updated project "${editingProject.title}".`
    );
    if (res) {
      setEditingProject(null);
    }
  };

  const handleToggleStatus = async (
    entity: 'projects' | 'certifications' | 'achievements',
    id: string,
    title: string,
    currentStatus: PublicationStatus
  ) => {
    const nextStatus: PublicationStatus =
      currentStatus === 'published' ? 'draft' : 'published';
    await updateCollectionItem(
      entity,
      id,
      { status: nextStatus },
      `"${title}" marked as ${nextStatus}.`
    );
  };

  // Skill Create / Update (categorized, NO progress bar)
  const resolveSkillCategoryValue = (
    categoryChoice: string,
    customCategory: string
  ): string => {
    if (categoryChoice === CUSTOM_CATEGORY_VALUE) {
      return customCategory.trim() || skillCategories[0] || 'CS Fundamentals';
    }
    return categoryChoice.trim() || skillCategories[0] || 'CS Fundamentals';
  };

  const effectiveNewSkillCategoryChoice =
    skillCategories.includes(newSkill.categoryChoice) ||
    newSkill.categoryChoice === CUSTOM_CATEGORY_VALUE
      ? newSkill.categoryChoice
      : (skillCategories[0] ?? CUSTOM_CATEGORY_VALUE);

  const handleCreateSkill = async (event: React.FormEvent) => {
    event.preventDefault();
    const category = resolveSkillCategoryValue(
      effectiveNewSkillCategoryChoice,
      newSkill.customCategory
    );

    const res = await runMutation(
      () =>
        fetch('/api/admin/portfolio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'skills',
            payload: {
              name: newSkill.name,
              category,
              iconName:
                newSkill.iconName && newSkill.iconName !== SKILL_ICON_NONE
                  ? newSkill.iconName
                  : undefined,
              logoUrl: newSkill.logoUrl || undefined,
              logoPublicId: newSkill.logoPublicId || undefined,
              displayOrder: portfolio.skills.length + 1,
              visible: newSkill.visible,
            },
          }),
        }),
      `Added skill "${newSkill.name}" under ${category}.`
    );
    if (res) {
      setNewSkill({
        name: '',
        categoryChoice: skillCategories[0] ?? 'Languages and Databases',
        customCategory: '',
        iconName: 'code-slash-outline',
        logoUrl: '',
        logoPublicId: undefined,
        visible: true,
      });
    }
  };

  const handleSaveEditedSkill = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingSkill) return;
    const category = resolveSkillCategoryValue(
      editingSkill.categoryChoice,
      editingSkill.customCategory
    );

    const res = await updateCollectionItem(
      'skills',
      editingSkill.id,
      {
        name: editingSkill.name,
        category,
        iconName:
          editingSkill.iconName && editingSkill.iconName !== SKILL_ICON_NONE
            ? editingSkill.iconName
            : undefined,
        logoUrl: editingSkill.logoUrl || '',
        logoPublicId: editingSkill.logoPublicId || undefined,
        visible: editingSkill.visible,
      },
      `Updated skill "${editingSkill.name}".`
    );
    if (res) {
      setEditingSkill(null);
    }
  };

  // Resume / Cover Letter Create / Update
  const handleCreateResumeDoc = async (event: React.FormEvent) => {
    event.preventDefault();
    const hasFileUrl = Boolean(newResumeDoc.fileUrl.trim());
    const hasContent = Boolean(newResumeDoc.content.trim());

    if (!hasFileUrl && !hasContent) {
      setResumeValidationError(
        'Provide either a document URL or inline body content (required for Cover Letters without a URL).'
      );
      return;
    }
    setResumeValidationError(null);

    const res = await runMutation(
      () =>
        fetch('/api/admin/portfolio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'resumeDocuments',
            payload: {
              title: newResumeDoc.title,
              description: newResumeDoc.description,
              documentType: newResumeDoc.documentType,
              fileUrl: newResumeDoc.fileUrl.trim(),
              downloadUrl: newResumeDoc.downloadUrl.trim() || undefined,
              content: newResumeDoc.content.trim() || undefined,
              iconName: newResumeDoc.iconName,
              displayOrder: portfolio.resumeDocuments.length + 1,
              visible: newResumeDoc.visible,
            },
          }),
        }),
      `Added ${newResumeDoc.documentType === 'cover-letter' ? 'Cover Letter' : 'document'} "${newResumeDoc.title}".`
    );
    if (res) {
      setNewResumeDoc({
        title: '',
        description: '',
        documentType: 'resume',
        fileUrl: '',
        downloadUrl: '',
        content: '',
        iconName: 'document-text-outline',
        visible: true,
      });
    }
  };

  const handleSaveEditedResumeDoc = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingResumeDoc) return;
    const hasFileUrl = Boolean(editingResumeDoc.fileUrl.trim());
    const hasContent = Boolean(editingResumeDoc.content.trim());

    if (!hasFileUrl && !hasContent) {
      setEditResumeValidationError(
        'Provide either a document URL or inline body content.'
      );
      return;
    }
    setEditResumeValidationError(null);

    const res = await updateCollectionItem(
      'resumeDocuments',
      editingResumeDoc.id,
      {
        title: editingResumeDoc.title,
        description: editingResumeDoc.description,
        documentType: editingResumeDoc.documentType,
        fileUrl: editingResumeDoc.fileUrl.trim(),
        downloadUrl: editingResumeDoc.downloadUrl.trim() || undefined,
        content: editingResumeDoc.content.trim() || undefined,
        iconName: editingResumeDoc.iconName,
        visible: editingResumeDoc.visible,
      },
      `Updated document "${editingResumeDoc.title}".`
    );
    if (res) {
      setEditingResumeDoc(null);
    }
  };

  // Navigation Item Save
  const handleSaveEditedNavItem = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingNavItem) return;

    setIsBusy(true);
    setFeedback(null);
    try {
      if (editingNavItem.isDefault) {
        const previousDefaults = canonicalNavItems.filter(
          (n) => n.isDefault && n.id !== editingNavItem.id
        );
        for (const prev of previousDefaults) {
          await fetch('/api/admin/portfolio', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              entity: 'navigationItems',
              id: prev.id,
              payload: { isDefault: false },
            }),
          });
        }
      }

      const response = await fetch('/api/admin/portfolio', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity: 'navigationItems',
          id: editingNavItem.id,
          payload: {
            label: editingNavItem.label,
            visible: editingNavItem.visible,
            isDefault: editingNavItem.isDefault,
          },
        }),
      });
      const json = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(json.error ?? 'Failed to update navigation tab.');
      }

      await refreshPortfolioSnapshot();
      notifyFeedback({
        type: 'success',
        message: `Updated navigation tab "${editingNavItem.label}".`,
      });
      setEditingNavItem(null);
    } catch (error) {
      notifyFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Failed to update navigation tab.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  // Social Link Create / Update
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
              platform: newSocialLink.platform,
              url: newSocialLink.url,
              iconName: newSocialLink.iconName,
              displayOrder: portfolio.socialLinks.length + 1,
              visible: newSocialLink.visible,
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
        visible: true,
      });
    }
  };

  const handleSaveEditedSocialLink = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingSocialLink) return;
    const res = await updateCollectionItem(
      'socialLinks',
      editingSocialLink.id,
      {
        platform: editingSocialLink.platform,
        url: editingSocialLink.url,
        iconName: editingSocialLink.iconName,
        visible: editingSocialLink.visible,
      },
      `Updated social link "${editingSocialLink.platform}".`
    );
    if (res) {
      setEditingSocialLink(null);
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
        notifyFeedback({
          type: 'success',
          message: msg.isRead
            ? `Marked message from ${msg.fullname} as unread.`
            : `Marked message from ${msg.fullname} as read.`,
        });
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
        notifyFeedback({
          type: 'success',
          message: 'Deleted contact message.',
        });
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

  const skillCategoryOptions = [
    ...skillCategories.map((cat) => ({ value: cat, label: cat })),
    { value: CUSTOM_CATEGORY_VALUE, label: 'Custom category...' },
  ];

  const skillIconOptions = [
    { value: SKILL_ICON_NONE, label: 'No Icon (Text / Logo only)' },
    ...ION_ICON_OPTIONS,
  ];

  const defaultLandingSlug = (
    NAV_SLUG_OPTIONS.some(
      (opt) =>
        opt.value === canonicalNavItems.find((n) => n.isDefault)?.slug
    )
      ? canonicalNavItems.find((n) => n.isDefault)?.slug
      : 'home'
  ) as PortfolioPageSlug;

  const contentTabs = ADMIN_TABS.filter((tab) => tab.group === 'content');
  const systemTabs = ADMIN_TABS.filter((tab) => tab.group === 'system');

  const renderSidebarGroup = (
    groupLabel: string,
    tabs: typeof ADMIN_TABS
  ) => (
    <SidebarGroup>
      <SidebarGroupLabel>{groupLabel}</SidebarGroupLabel>
      <SidebarMenu>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <SidebarMenuItem key={tab.id}>
              <SidebarMenuButton
                isActive={isSelected}
                tooltip={tab.label}
                aria-label={tab.label}
                onClick={() => selectTab(tab.id)}
              >
                <Icon className="size-4 shrink-0" />
                <span className="min-w-0 flex-1 truncate">{tab.label}</span>
                {tab.id === 'messages' && unreadMessageCount > 0 ? (
                  <Badge
                    variant={isSelected ? 'secondary' : 'default'}
                    className="ml-auto px-1.5 py-0 text-[10px] group-data-[collapsible=icon]:hidden"
                  >
                    {unreadMessageCount}
                  </Badge>
                ) : null}
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );

  return (
    <>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="admin-icon-box flex size-8 shrink-0 items-center justify-center rounded-lg">
              <Sparkles className="size-4" />
            </span>
            <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <p className="truncate text-[11px] font-semibold uppercase tracking-widest text-primary">
                Tamjid Portfolio CMS
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {adminEmail}
              </p>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent>
          {renderSidebarGroup('Portfolio Sections', contentTabs)}
          <SidebarSeparator />
          {renderSidebarGroup('Navigation, Media & Inbox', systemTabs)}
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="View Live Portfolio">
                <Link href="/" target="_blank">
                  <ExternalLink className="size-4 shrink-0" />
                  <span>View Live Portfolio</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Sign Out"
                disabled={isBusy}
                onClick={handleLogout}
                className="text-destructive hover:text-destructive"
              >
                <LogOut className="size-4 shrink-0" />
                <span>Sign Out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col bg-background">
        {/* Sticky Responsive Top Bar */}
        <header className="sticky top-0 z-20 flex flex-col gap-2 border-b border-border bg-card/90 px-3 py-2.5 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center justify-between gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
              <Tooltip>
                <TooltipTrigger asChild>
                  <SidebarTrigger />
                </TooltipTrigger>
                <TooltipContent>Toggle navigation sidebar</TooltipContent>
              </Tooltip>

              <div className="min-w-0 flex-1">
                <h1 className="truncate text-base font-semibold text-foreground sm:text-lg">
                  {activeTabMeta.label}
                </h1>
                <p className="hidden truncate text-xs text-muted-foreground md:block">
                  {activeTabMeta.description}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    data-theme-toggle
                    aria-label={
                      theme === 'dark'
                        ? 'Switch to light theme'
                        : 'Switch to dark theme'
                    }
                    onClick={toggleTheme}
                  >
                    {theme === 'dark' ? (
                      <Sun className="size-4" />
                    ) : (
                      <Moon className="size-4" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {theme === 'dark'
                    ? 'Switch to light theme'
                    : 'Switch to dark theme'}
                </TooltipContent>
              </Tooltip>

              <Button
                variant="outline"
                size="sm"
                asChild
                className="hidden sm:inline-flex"
              >
                <Link href="/" target="_blank">
                  <ExternalLink />
                  Live Site
                </Link>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label="Sign Out"
                disabled={isBusy}
                onClick={handleLogout}
              >
                <LogOut />
                <span className="hidden min-[420px]:inline">Sign Out</span>
              </Button>
            </div>
          </div>

          <div className="flex min-w-0 items-center justify-between gap-2">
            <Menubar aria-label="Workspace actions" className="w-fit">
              <MenubarMenu value="sections">
                <MenubarTrigger>Sections</MenubarTrigger>
                <MenubarContent>
                  {ADMIN_TABS.map((tab) => (
                    <MenubarItem
                      key={tab.id}
                      onSelect={() => selectTab(tab.id)}
                    >
                      {tab.label}
                    </MenubarItem>
                  ))}
                </MenubarContent>
              </MenubarMenu>

              <MenubarMenu value="create">
                <MenubarTrigger>Quick Create</MenubarTrigger>
                <MenubarContent>
                  <MenubarItem onSelect={() => selectTab('projects')}>
                    New Project
                  </MenubarItem>
                  <MenubarItem onSelect={() => selectTab('skills')}>
                    New Skill / Category
                  </MenubarItem>
                  <MenubarItem onSelect={() => selectTab('resume')}>
                    New Resume / Cover Letter
                  </MenubarItem>
                  <MenubarItem onSelect={() => selectTab('about')}>
                    New Interest Card
                  </MenubarItem>
                  <MenubarItem onSelect={() => selectTab('education')}>
                    New Education / Certificate
                  </MenubarItem>
                  <MenubarItem onSelect={() => selectTab('media')}>
                    Upload Media Asset
                  </MenubarItem>
                </MenubarContent>
              </MenubarMenu>

              <MenubarMenu value="workspace">
                <MenubarTrigger>Workspace</MenubarTrigger>
                <MenubarContent>
                  <MenubarItem
                    onSelect={() => {
                      void refreshPortfolioSnapshot().then(() => {
                        notifyFeedback({
                          type: 'success',
                          message: 'Synced latest portfolio snapshot.',
                        });
                      });
                    }}
                  >
                    <RefreshCw />
                    Refresh Snapshot
                  </MenubarItem>
                  <MenubarItem onSelect={toggleSidebar}>
                    Toggle Sidebar
                  </MenubarItem>
                  <MenubarItem onSelect={toggleTheme}>
                    {theme === 'dark'
                      ? 'Switch to Light Theme'
                      : 'Switch to Dark Theme'}
                  </MenubarItem>
                  <MenubarItem
                    onSelect={() => {
                      if (typeof window !== 'undefined') {
                        window.open('/', '_blank', 'noopener,noreferrer');
                      }
                    }}
                  >
                    <ExternalLink />
                    Open Live Portfolio
                  </MenubarItem>
                  <MenubarSeparator />
                  <MenubarItem
                    variant="destructive"
                    onSelect={() => {
                      void handleLogout();
                    }}
                  >
                    <LogOut />
                    Sign Out
                  </MenubarItem>
                </MenubarContent>
              </MenubarMenu>
            </Menubar>
          </div>
        </header>

        {/* Main Workspace Landmark */}
        <SidebarInset className="admin-main min-h-0 flex-1 gap-6 p-4 sm:p-6">
          {feedback ? (
            <Alert
              variant={feedback.type === 'error' ? 'destructive' : 'success'}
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
            <div className="flex min-w-0 flex-col gap-6">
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
                      onClick={() => selectTab('projects')}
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
                      onClick={() => selectTab('education')}
                    >
                      Manage Credentials →
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>
                      Skills &amp; Documents
                    </CardDescription>
                    <CardTitle className="text-2xl text-primary">
                      {portfolio.skills.length} Skills •{' '}
                      {portfolio.resumeDocuments.length} Docs
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="px-0 text-xs text-primary"
                      onClick={() => selectTab('skills')}
                    >
                      Manage {skillCategories.length} Skill Sections →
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
                      onClick={() => selectTab('messages')}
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
                    Manage Home, About &amp; Interests, Education &amp;
                    Certifications, Experience &amp; Competitions, Projects,
                    Categorized Skills, Resume &amp; Cover Letter, and Contact.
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
                            onClick={() => selectTab(tab.id)}
                            className="flex min-w-0 items-start gap-3 rounded-xl border border-border bg-background/40 p-3.5 text-left transition-colors hover:border-primary/40 hover:bg-secondary/40"
                          >
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                              <Icon className="size-4" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-foreground">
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
                <form
                  onSubmit={handleSaveProfile}
                  className="flex min-w-0 flex-col gap-6"
                >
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
                      value={profileForm.lastUpdatedDisplay ?? ''}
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
                      label="Phone Href (tel:...)"
                      value={profileForm.phoneHref}
                      onValueChange={(v) =>
                        setProfileForm((p) => ({ ...p, phoneHref: v }))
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
                      required
                    />
                    <DatePickerField
                      label="Birthday (ISO Date)"
                      hint="Select date in calendar (YYYY-MM-DD)."
                      value={profileForm.birthdayDateTime}
                      fromYear={1950}
                      toYear={new Date().getFullYear()}
                      required
                      onValueChange={(iso) => {
                        const formatted = formatIsoDateToLongDisplay(iso);
                        setProfileForm((p) => ({
                          ...p,
                          birthdayDateTime: iso,
                          birthdayDisplay: formatted || p.birthdayDisplay,
                        }));
                      }}
                    />
                    <TextField
                      label="Show Contacts Button Label"
                      value={profileForm.showContactsLabel}
                      onValueChange={(v) =>
                        setProfileForm((p) => ({
                          ...p,
                          showContactsLabel: v,
                        }))
                      }
                      required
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

                  <FieldSet className="rounded-xl border border-border bg-background/40 p-4">
                    <FieldLegend variant="label">
                      Public Section Headings
                    </FieldLegend>
                    <FormGrid>
                      <TextField
                        label="About Heading"
                        value={profileForm.aboutHeading}
                        onValueChange={(v) =>
                          setProfileForm((p) => ({ ...p, aboutHeading: v }))
                        }
                        required
                      />
                      <TextField
                        label="Interests Heading"
                        value={profileForm.interestsHeading}
                        onValueChange={(v) =>
                          setProfileForm((p) => ({
                            ...p,
                            interestsHeading: v,
                          }))
                        }
                        required
                      />
                      <TextField
                        label="Education Heading"
                        value={profileForm.educationHeading}
                        onValueChange={(v) =>
                          setProfileForm((p) => ({
                            ...p,
                            educationHeading: v,
                          }))
                        }
                        required
                      />
                      <TextField
                        label="Certifications Heading"
                        value={profileForm.certificationsHeading}
                        onValueChange={(v) =>
                          setProfileForm((p) => ({
                            ...p,
                            certificationsHeading: v,
                          }))
                        }
                        required
                      />
                      <TextField
                        label="Experience Heading"
                        value={profileForm.experienceHeading}
                        onValueChange={(v) =>
                          setProfileForm((p) => ({
                            ...p,
                            experienceHeading: v,
                          }))
                        }
                        required
                      />
                      <TextField
                        label="Achievements Heading"
                        value={profileForm.achievementsHeading}
                        onValueChange={(v) =>
                          setProfileForm((p) => ({
                            ...p,
                            achievementsHeading: v,
                          }))
                        }
                        required
                      />
                      <TextField
                        label="Projects Heading"
                        value={profileForm.portfolioHeading}
                        onValueChange={(v) =>
                          setProfileForm((p) => ({
                            ...p,
                            portfolioHeading: v,
                          }))
                        }
                        required
                      />
                      <TextField
                        label="Skills Heading"
                        value={profileForm.skillsHeading}
                        onValueChange={(v) =>
                          setProfileForm((p) => ({ ...p, skillsHeading: v }))
                        }
                        required
                      />
                      <TextField
                        label="Resume & Links Heading"
                        value={profileForm.resumeHeading}
                        onValueChange={(v) =>
                          setProfileForm((p) => ({ ...p, resumeHeading: v }))
                        }
                        required
                      />
                      <TextField
                        label="Contact Heading"
                        value={profileForm.contactHeading}
                        onValueChange={(v) =>
                          setProfileForm((p) => ({ ...p, contactHeading: v }))
                        }
                        required
                      />
                    </FormGrid>
                  </FieldSet>

                  <div>
                    <Button type="submit" disabled={isBusy}>
                      <Save />
                      Save Profile &amp; Hero
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* 3. ABOUT & INTERESTS TAB */}
          {activeTab === 'about' && (
            <div className="flex min-w-0 flex-col gap-6">
              {editingInterest ? (
                <Card className="border-primary/50">
                  <CardHeader>
                    <CardTitle>
                      Edit Interest: {editingInterest.title}
                    </CardTitle>
                    <CardDescription>
                      Update interest card title, icon, accent color, or
                      visibility.
                    </CardDescription>
                    <CardAction>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingInterest(null)}
                      >
                        <X />
                        Cancel
                      </Button>
                    </CardAction>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={handleSaveEditedInterest}
                      className="flex min-w-0 flex-col gap-4"
                    >
                      <FormGrid>
                        <TextField
                          label="Interest Title"
                          value={editingInterest.title}
                          onValueChange={(v) =>
                            setEditingInterest((prev) =>
                              prev ? { ...prev, title: v } : null
                            )
                          }
                          required
                        />
                        <SelectField
                          label="Icon"
                          value={editingInterest.iconName}
                          options={ION_ICON_OPTIONS}
                          onValueChange={(v) =>
                            setEditingInterest((prev) =>
                              prev ? { ...prev, iconName: v } : null
                            )
                          }
                        />
                        <TextField
                          label="Icon Color (optional)"
                          value={editingInterest.iconColor ?? ''}
                          onValueChange={(v) =>
                            setEditingInterest((prev) =>
                              prev ? { ...prev, iconColor: v } : null
                            )
                          }
                          placeholder="e.g., #ffdb70"
                        />
                      </FormGrid>

                      <CheckboxField
                        label="Visible on Public Portfolio"
                        description="Show this card in the About section's Interests grid."
                        checked={editingInterest.visible}
                        onCheckedChange={(checked) =>
                          setEditingInterest((prev) =>
                            prev ? { ...prev, visible: checked } : null
                          )
                        }
                      />

                      <div>
                        <Button type="submit" disabled={isBusy}>
                          <Save />
                          Save Interest Changes
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              ) : null}

              <Card>
                <CardHeader>
                  <CardTitle>Add Interest Card</CardTitle>
                  <CardDescription>
                    Displayed in the responsive Interests grid inside the About
                    section.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={handleCreateInterest}
                    className="flex min-w-0 flex-col gap-4"
                  >
                    <FormGrid>
                      <TextField
                        label="Interest Title"
                        value={newInterest.title}
                        onValueChange={(v) =>
                          setNewInterest((p) => ({ ...p, title: v }))
                        }
                        placeholder="e.g., AI / ML"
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
                      <TextField
                        label="Icon Color (optional)"
                        value={newInterest.iconColor}
                        onValueChange={(v) =>
                          setNewInterest((p) => ({ ...p, iconColor: v }))
                        }
                        placeholder="e.g., #ffdb70"
                      />
                    </FormGrid>

                    <CheckboxField
                      label="Visible on Public Portfolio"
                      checked={newInterest.visible}
                      onCheckedChange={(checked) =>
                        setNewInterest((p) => ({ ...p, visible: checked }))
                      }
                    />

                    <div>
                      <Button type="submit" disabled={isBusy}>
                        <Plus />
                        Add Interest
                      </Button>
                    </div>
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
                          meta={`Icon: ${interest.iconName}${interest.iconColor ? ` • Color: ${interest.iconColor}` : ''}`}
                          badges={
                            <Badge
                              variant={
                                interest.visible ? 'default' : 'secondary'
                              }
                            >
                              {interest.visible ? 'Visible' : 'Hidden'}
                            </Badge>
                          }
                          actions={
                            <>
                              <EditActionButton
                                itemLabel={interest.title}
                                disabled={isBusy}
                                onClick={() => setEditingInterest(interest)}
                              />
                              <VisibilityToggleButton
                                itemLabel={interest.title}
                                visible={interest.visible}
                                disabled={isBusy}
                                onToggle={() =>
                                  updateCollectionItem(
                                    'interests',
                                    interest.id,
                                    { visible: !interest.visible },
                                    `Interest "${interest.title}" is now ${interest.visible ? 'hidden' : 'visible'}.`
                                  )
                                }
                              />
                              <ReorderActionButtons
                                itemLabel={interest.title}
                                canMoveUp={idx > 0}
                                canMoveDown={
                                  idx < portfolio.interests.length - 1
                                }
                                disabled={isBusy}
                                onMoveUp={() =>
                                  handleReorder(
                                    'interests',
                                    portfolio.interests.map((i) => i.id),
                                    idx,
                                    'up'
                                  )
                                }
                                onMoveDown={() =>
                                  handleReorder(
                                    'interests',
                                    portfolio.interests.map((i) => i.id),
                                    idx,
                                    'down'
                                  )
                                }
                              />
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
            <div className="flex min-w-0 flex-col gap-6">
              {editingEducation ? (
                <Card className="border-primary/50">
                  <CardHeader>
                    <CardTitle>
                      Edit Education: {editingEducation.institution}
                    </CardTitle>
                    <CardDescription>
                      Update institution details, dates, logo, or visibility.
                    </CardDescription>
                    <CardAction>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingEducation(null)}
                      >
                        <X />
                        Cancel
                      </Button>
                    </CardAction>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={handleSaveEditedEducation}
                      className="flex min-w-0 flex-col gap-4"
                    >
                      <CloudinaryImageField
                        label="Institution Cover / Logo (Optional)"
                        folder="portfolio/education"
                        imageUrl={editingEducation.logoUrl ?? ''}
                        publicId={editingEducation.logoPublicId}
                        altText={editingEducation.institution}
                        mediaAssets={mediaAssets}
                        allowClear
                        onAssetRegistered={registerMediaAssetLocally}
                        onSelectAsset={({ url, publicId }) =>
                          setEditingEducation((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  logoUrl: url || undefined,
                                  logoPublicId: publicId,
                                }
                              : null
                          )
                        }
                      />

                      <FormGrid>
                        <TextField
                          label="Institution Name"
                          value={editingEducation.institution}
                          onValueChange={(v) =>
                            setEditingEducation((p) =>
                              p ? { ...p, institution: v } : null
                            )
                          }
                          required
                        />
                        <TextField
                          label="Degree / Level"
                          value={editingEducation.degree ?? ''}
                          onValueChange={(v) =>
                            setEditingEducation((p) =>
                              p ? { ...p, degree: v } : null
                            )
                          }
                        />
                        <TextField
                          label="Department / Track"
                          value={editingEducation.department ?? ''}
                          onValueChange={(v) =>
                            setEditingEducation((p) =>
                              p ? { ...p, department: v } : null
                            )
                          }
                        />
                        <TextField
                          label="Date Range"
                          value={editingEducation.dateRange}
                          onValueChange={(v) =>
                            setEditingEducation((p) =>
                              p ? { ...p, dateRange: v } : null
                            )
                          }
                          required
                        />
                        <TextField
                          label="Institution Website URL (optional)"
                          value={editingEducation.websiteUrl ?? ''}
                          onValueChange={(v) =>
                            setEditingEducation((p) =>
                              p ? { ...p, websiteUrl: v } : null
                            )
                          }
                        />
                      </FormGrid>

                      <TextAreaField
                        label="Description / Coursework"
                        rows={3}
                        value={editingEducation.description}
                        onValueChange={(v) =>
                          setEditingEducation((p) =>
                            p ? { ...p, description: v } : null
                          )
                        }
                        required
                      />

                      <CheckboxField
                        label="Visible on Public Portfolio"
                        checked={editingEducation.visible}
                        onCheckedChange={(checked) =>
                          setEditingEducation((p) =>
                            p ? { ...p, visible: checked } : null
                          )
                        }
                      />

                      <div>
                        <Button type="submit" disabled={isBusy}>
                          <Save />
                          Save Education Changes
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              ) : null}

              <Card>
                <CardHeader>
                  <CardTitle>Add Education Entry</CardTitle>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={handleCreateEducation}
                    className="flex min-w-0 flex-col gap-4"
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

                    <CheckboxField
                      label="Visible on Public Portfolio"
                      checked={newEducation.visible}
                      onCheckedChange={(checked) =>
                        setNewEducation((p) => ({ ...p, visible: checked }))
                      }
                    />

                    <div>
                      <Button type="submit" disabled={isBusy}>
                        <Plus />
                        Add Education
                      </Button>
                    </div>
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
                  {portfolio.education.length === 0 ? (
                    <EmptyState>No education entries added yet.</EmptyState>
                  ) : (
                    <ItemList>
                      {portfolio.education.map((edu, idx) => (
                        <ItemRow
                          key={edu.id}
                          title={`${edu.institution}${edu.degree ? ` — ${edu.degree}` : ''}`}
                          meta={`${edu.dateRange} • ${edu.description}`}
                          badges={
                            <Badge
                              variant={edu.visible ? 'default' : 'secondary'}
                            >
                              {edu.visible ? 'Visible' : 'Hidden'}
                            </Badge>
                          }
                          actions={
                            <>
                              <EditActionButton
                                itemLabel={edu.institution}
                                disabled={isBusy}
                                onClick={() => setEditingEducation(edu)}
                              />
                              <VisibilityToggleButton
                                itemLabel={edu.institution}
                                visible={edu.visible}
                                disabled={isBusy}
                                onToggle={() =>
                                  updateCollectionItem(
                                    'education',
                                    edu.id,
                                    { visible: !edu.visible },
                                    `Education "${edu.institution}" is now ${edu.visible ? 'hidden' : 'visible'}.`
                                  )
                                }
                              />
                              <ReorderActionButtons
                                itemLabel={edu.institution}
                                canMoveUp={idx > 0}
                                canMoveDown={
                                  idx < portfolio.education.length - 1
                                }
                                disabled={isBusy}
                                onMoveUp={() =>
                                  handleReorder(
                                    'education',
                                    portfolio.education.map((e) => e.id),
                                    idx,
                                    'up'
                                  )
                                }
                                onMoveDown={() =>
                                  handleReorder(
                                    'education',
                                    portfolio.education.map((e) => e.id),
                                    idx,
                                    'down'
                                  )
                                }
                              />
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
                  )}
                </CardContent>
              </Card>

              {editingCertification ? (
                <Card className="border-primary/50">
                  <CardHeader>
                    <CardTitle>
                      Edit Certification: {editingCertification.title}
                    </CardTitle>
                    <CardDescription>
                      Update certificate details, verification URL, image, or
                      status.
                    </CardDescription>
                    <CardAction>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingCertification(null)}
                      >
                        <X />
                        Cancel
                      </Button>
                    </CardAction>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={handleSaveEditedCertification}
                      className="flex min-w-0 flex-col gap-4"
                    >
                      <CloudinaryImageField
                        label="Certificate Image"
                        folder="tamjid-portfolio/certificates"
                        imageUrl={editingCertification.imageUrl ?? ''}
                        publicId={editingCertification.imagePublicId}
                        altText={
                          editingCertification.imageAlt ??
                          editingCertification.title
                        }
                        mediaAssets={mediaAssets}
                        allowClear
                        onAssetRegistered={registerMediaAssetLocally}
                        onSelectAsset={({ url, publicId, altText }) =>
                          setEditingCertification((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  imageUrl: url || '',
                                  imagePublicId: publicId,
                                  imageAlt: altText || prev.imageAlt,
                                }
                              : null
                          )
                        }
                      />

                      <FormGrid>
                        <TextField
                          label="Certificate Title"
                          value={editingCertification.title}
                          onValueChange={(v) =>
                            setEditingCertification((p) =>
                              p ? { ...p, title: v } : null
                            )
                          }
                          required
                        />
                        <TextField
                          label="Issuer / Platform"
                          value={editingCertification.issuer}
                          onValueChange={(v) =>
                            setEditingCertification((p) =>
                              p ? { ...p, issuer: v } : null
                            )
                          }
                          required
                        />
                        <TextField
                          label="Issue Date / Year"
                          value={editingCertification.dateDisplay ?? ''}
                          onValueChange={(v) =>
                            setEditingCertification((p) =>
                              p ? { ...p, dateDisplay: v } : null
                            )
                          }
                        />
                        <TextField
                          label="Verification / Credential URL"
                          value={editingCertification.verificationUrl ?? ''}
                          onValueChange={(v) =>
                            setEditingCertification((p) =>
                              p ? { ...p, verificationUrl: v } : null
                            )
                          }
                        />
                        <SelectField
                          label="Publication Status"
                          value={editingCertification.status}
                          options={PUBLICATION_STATUS_OPTIONS}
                          onValueChange={(v) =>
                            setEditingCertification((p) =>
                              p ? { ...p, status: v } : null
                            )
                          }
                        />
                      </FormGrid>

                      <div>
                        <Button type="submit" disabled={isBusy}>
                          <Save />
                          Save Certification Changes
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              ) : null}

              <Card>
                <CardHeader>
                  <CardTitle>Add Online Certification</CardTitle>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={handleCreateCertification}
                    className="flex min-w-0 flex-col gap-4"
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
                      <SelectField
                        label="Publication Status"
                        value={newCertification.status}
                        options={PUBLICATION_STATUS_OPTIONS}
                        onValueChange={(v) =>
                          setNewCertification((p) => ({ ...p, status: v }))
                        }
                      />
                    </FormGrid>

                    <div>
                      <Button type="submit" disabled={isBusy}>
                        <Plus />
                        Add Certification
                      </Button>
                    </div>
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
                          badges={
                            <Badge
                              variant={
                                cert.status === 'published'
                                  ? 'default'
                                  : 'secondary'
                              }
                            >
                              {cert.status}
                            </Badge>
                          }
                          actions={
                            <>
                              <EditActionButton
                                itemLabel={cert.title}
                                disabled={isBusy}
                                onClick={() => setEditingCertification(cert)}
                              />
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isBusy}
                                onClick={() =>
                                  handleToggleStatus(
                                    'certifications',
                                    cert.id,
                                    cert.title,
                                    cert.status
                                  )
                                }
                              >
                                {cert.status === 'published'
                                  ? 'Set Draft'
                                  : 'Publish'}
                              </Button>
                              <ReorderActionButtons
                                itemLabel={cert.title}
                                canMoveUp={idx > 0}
                                canMoveDown={
                                  idx < portfolio.certifications.length - 1
                                }
                                disabled={isBusy}
                                onMoveUp={() =>
                                  handleReorder(
                                    'certifications',
                                    portfolio.certifications.map((c) => c.id),
                                    idx,
                                    'up'
                                  )
                                }
                                onMoveDown={() =>
                                  handleReorder(
                                    'certifications',
                                    portfolio.certifications.map((c) => c.id),
                                    idx,
                                    'down'
                                  )
                                }
                              />
                              <ConfirmDeleteButton
                                itemLabel={cert.title}
                                disabled={isBusy}
                                onConfirm={() =>
                                  handleDeleteEntity('certifications', cert.id)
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
            <div className="flex min-w-0 flex-col gap-6">
              {editingExperience ? (
                <Card className="border-primary/50">
                  <CardHeader>
                    <CardTitle>
                      Edit Experience: {editingExperience.position}
                    </CardTitle>
                    <CardDescription>
                      Update role details, current status, responsibilities, or
                      visibility.
                    </CardDescription>
                    <CardAction>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingExperience(null)}
                      >
                        <X />
                        Cancel
                      </Button>
                    </CardAction>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={handleSaveEditedExperience}
                      className="flex min-w-0 flex-col gap-4"
                    >
                      <FormGrid>
                        <TextField
                          label="Role / Position"
                          value={editingExperience.position}
                          onValueChange={(v) =>
                            setEditingExperience((p) =>
                              p ? { ...p, position: v } : null
                            )
                          }
                          required
                        />
                        <TextField
                          label="Company / Organization"
                          value={editingExperience.company}
                          onValueChange={(v) =>
                            setEditingExperience((p) =>
                              p ? { ...p, company: v } : null
                            )
                          }
                        />
                        <TextField
                          label="Employment Type"
                          value={editingExperience.employmentType}
                          onValueChange={(v) =>
                            setEditingExperience((p) =>
                              p ? { ...p, employmentType: v } : null
                            )
                          }
                        />
                        <TextField
                          label="Location"
                          value={editingExperience.location}
                          onValueChange={(v) =>
                            setEditingExperience((p) =>
                              p ? { ...p, location: v } : null
                            )
                          }
                        />
                        <TextField
                          label="Date Range"
                          value={editingExperience.dateRange}
                          onValueChange={(v) =>
                            setEditingExperience((p) =>
                              p ? { ...p, dateRange: v } : null
                            )
                          }
                          required
                        />
                        <TextField
                          label="Organization Website URL (optional)"
                          value={editingExperience.companyUrl}
                          onValueChange={(v) =>
                            setEditingExperience((p) =>
                              p ? { ...p, companyUrl: v } : null
                            )
                          }
                        />
                      </FormGrid>

                      <TextAreaField
                        label="Summary & Impact"
                        rows={3}
                        value={editingExperience.description}
                        onValueChange={(v) =>
                          setEditingExperience((p) =>
                            p ? { ...p, description: v } : null
                          )
                        }
                        required
                      />

                      <TextAreaField
                        label="Responsibilities (one bullet per line, optional)"
                        rows={3}
                        value={editingExperience.responsibilitiesText}
                        onValueChange={(v) =>
                          setEditingExperience((p) =>
                            p ? { ...p, responsibilitiesText: v } : null
                          )
                        }
                      />

                      <TextField
                        label="Technologies (comma-separated, optional)"
                        value={editingExperience.technologiesText}
                        onValueChange={(v) =>
                          setEditingExperience((p) =>
                            p ? { ...p, technologiesText: v } : null
                          )
                        }
                      />

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <CheckboxField
                          label="Current Role (isCurrent)"
                          description="Mark as an active/ongoing position."
                          checked={editingExperience.isCurrent}
                          onCheckedChange={(checked) =>
                            setEditingExperience((p) =>
                              p ? { ...p, isCurrent: checked } : null
                            )
                          }
                        />
                        <CheckboxField
                          label="Visible on Public Portfolio"
                          checked={editingExperience.visible}
                          onCheckedChange={(checked) =>
                            setEditingExperience((p) =>
                              p ? { ...p, visible: checked } : null
                            )
                          }
                        />
                      </div>

                      <div>
                        <Button type="submit" disabled={isBusy}>
                          <Save />
                          Save Experience Changes
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              ) : null}

              <Card>
                <CardHeader>
                  <CardTitle>Add Experience Entry</CardTitle>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={handleCreateExperience}
                    className="flex min-w-0 flex-col gap-4"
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
                        label="Employment Type"
                        value={newExperience.employmentType}
                        onValueChange={(v) =>
                          setNewExperience((p) => ({
                            ...p,
                            employmentType: v,
                          }))
                        }
                        placeholder="e.g., Full-time, Project Lead"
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
                      label="Summary & Impact"
                      rows={3}
                      value={newExperience.description}
                      onValueChange={(v) =>
                        setNewExperience((p) => ({ ...p, description: v }))
                      }
                      required
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <CheckboxField
                        label="Current Role (isCurrent)"
                        checked={newExperience.isCurrent}
                        onCheckedChange={(checked) =>
                          setNewExperience((p) => ({
                            ...p,
                            isCurrent: checked,
                          }))
                        }
                      />
                      <CheckboxField
                        label="Visible on Public Portfolio"
                        checked={newExperience.visible}
                        onCheckedChange={(checked) =>
                          setNewExperience((p) => ({ ...p, visible: checked }))
                        }
                      />
                    </div>

                    <div>
                      <Button type="submit" disabled={isBusy}>
                        <Plus />
                        Add Experience
                      </Button>
                    </div>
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
                  {portfolio.experience.length === 0 ? (
                    <EmptyState>No experience entries added yet.</EmptyState>
                  ) : (
                    <ItemList>
                      {portfolio.experience.map((exp, idx) => (
                        <ItemRow
                          key={exp.id}
                          title={`${exp.position}${exp.company ? ` — ${exp.company}` : ''}`}
                          meta={`${exp.dateRange} • ${exp.description}`}
                          badges={
                            <>
                              {exp.isCurrent ? (
                                <Badge variant="default">Current</Badge>
                              ) : null}
                              <Badge
                                variant={exp.visible ? 'outline' : 'secondary'}
                              >
                                {exp.visible ? 'Visible' : 'Hidden'}
                              </Badge>
                            </>
                          }
                          actions={
                            <>
                              <EditActionButton
                                itemLabel={exp.position}
                                disabled={isBusy}
                                onClick={() =>
                                  setEditingExperience({
                                    id: exp.id,
                                    position: exp.position,
                                    company: exp.company ?? '',
                                    employmentType: exp.employmentType ?? '',
                                    location: exp.location ?? '',
                                    dateRange: exp.dateRange,
                                    description: exp.description,
                                    companyUrl: exp.companyUrl ?? '',
                                    responsibilitiesText: (
                                      exp.responsibilities ?? []
                                    ).join('\n'),
                                    technologiesText: (
                                      exp.technologies ?? []
                                    ).join(', '),
                                    isCurrent: Boolean(exp.isCurrent),
                                    visible: exp.visible,
                                  })
                                }
                              />
                              <VisibilityToggleButton
                                itemLabel={exp.position}
                                visible={exp.visible}
                                disabled={isBusy}
                                onToggle={() =>
                                  updateCollectionItem(
                                    'experience',
                                    exp.id,
                                    { visible: !exp.visible },
                                    `Experience "${exp.position}" is now ${exp.visible ? 'hidden' : 'visible'}.`
                                  )
                                }
                              />
                              <ReorderActionButtons
                                itemLabel={exp.position}
                                canMoveUp={idx > 0}
                                canMoveDown={
                                  idx < portfolio.experience.length - 1
                                }
                                disabled={isBusy}
                                onMoveUp={() =>
                                  handleReorder(
                                    'experience',
                                    portfolio.experience.map((e) => e.id),
                                    idx,
                                    'up'
                                  )
                                }
                                onMoveDown={() =>
                                  handleReorder(
                                    'experience',
                                    portfolio.experience.map((e) => e.id),
                                    idx,
                                    'down'
                                  )
                                }
                              />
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
                  )}
                </CardContent>
              </Card>

              {editingAchievement ? (
                <Card className="border-primary/50">
                  <CardHeader>
                    <CardTitle>
                      Edit Competition / Achievement:{' '}
                      {editingAchievement.title}
                    </CardTitle>
                    <CardDescription>
                      Update award title, organizer, date, or publication
                      status.
                    </CardDescription>
                    <CardAction>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingAchievement(null)}
                      >
                        <X />
                        Cancel
                      </Button>
                    </CardAction>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={handleSaveEditedAchievement}
                      className="flex min-w-0 flex-col gap-4"
                    >
                      <FormGrid>
                        <TextField
                          label="Competition / Award Title"
                          value={editingAchievement.title}
                          onValueChange={(v) =>
                            setEditingAchievement((p) =>
                              p ? { ...p, title: v } : null
                            )
                          }
                          required
                        />
                        <TextField
                          label="Organizer / Issuer"
                          value={editingAchievement.issuer}
                          onValueChange={(v) =>
                            setEditingAchievement((p) =>
                              p ? { ...p, issuer: v } : null
                            )
                          }
                          required
                        />
                        <TextField
                          label="Date / Year"
                          value={editingAchievement.dateDisplay}
                          onValueChange={(v) =>
                            setEditingAchievement((p) =>
                              p ? { ...p, dateDisplay: v } : null
                            )
                          }
                          required
                        />
                        <TextField
                          label="Verification URL (optional)"
                          value={editingAchievement.verificationUrl ?? ''}
                          onValueChange={(v) =>
                            setEditingAchievement((p) =>
                              p ? { ...p, verificationUrl: v } : null
                            )
                          }
                        />
                        <SelectField
                          label="Status"
                          value={editingAchievement.status}
                          options={PUBLICATION_STATUS_OPTIONS}
                          onValueChange={(v) =>
                            setEditingAchievement((p) =>
                              p ? { ...p, status: v } : null
                            )
                          }
                        />
                      </FormGrid>

                      <TextAreaField
                        label="Description"
                        rows={2}
                        value={editingAchievement.description}
                        onValueChange={(v) =>
                          setEditingAchievement((p) =>
                            p ? { ...p, description: v } : null
                          )
                        }
                        required
                      />

                      <div>
                        <Button type="submit" disabled={isBusy}>
                          <Save />
                          Save Competition Changes
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              ) : null}

              <Card>
                <CardHeader>
                  <CardTitle>Add Competition / Achievement</CardTitle>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={handleCreateAchievement}
                    className="flex min-w-0 flex-col gap-4"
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
                      <TextField
                        label="Verification URL (optional)"
                        value={newAchievement.certificateUrl}
                        onValueChange={(v) =>
                          setNewAchievement((p) => ({
                            ...p,
                            certificateUrl: v,
                          }))
                        }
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

                    <div>
                      <Button type="submit" disabled={isBusy}>
                        <Award />
                        Add Competition / Achievement
                      </Button>
                    </div>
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
                  {portfolio.achievements.length === 0 ? (
                    <EmptyState>
                      No competitions or achievements added yet.
                    </EmptyState>
                  ) : (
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
                              <EditActionButton
                                itemLabel={ach.title}
                                disabled={isBusy}
                                onClick={() => setEditingAchievement(ach)}
                              />
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isBusy}
                                onClick={() =>
                                  handleToggleStatus(
                                    'achievements',
                                    ach.id,
                                    ach.title,
                                    ach.status
                                  )
                                }
                              >
                                {ach.status === 'published'
                                  ? 'Set Draft'
                                  : 'Publish'}
                              </Button>
                              <ReorderActionButtons
                                itemLabel={ach.title}
                                canMoveUp={idx > 0}
                                canMoveDown={
                                  idx < portfolio.achievements.length - 1
                                }
                                disabled={isBusy}
                                onMoveUp={() =>
                                  handleReorder(
                                    'achievements',
                                    portfolio.achievements.map((a) => a.id),
                                    idx,
                                    'up'
                                  )
                                }
                                onMoveDown={() =>
                                  handleReorder(
                                    'achievements',
                                    portfolio.achievements.map((a) => a.id),
                                    idx,
                                    'down'
                                  )
                                }
                              />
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
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* 6. PROJECTS TAB */}
          {activeTab === 'projects' && (
            <div className="flex min-w-0 flex-col gap-6">
              {editingProject ? (
                <Card className="border-primary/50">
                  <CardHeader>
                    <CardTitle>Edit Project: {editingProject.title}</CardTitle>
                    <CardDescription>
                      Replace project image via Cloudinary or update metadata.
                    </CardDescription>
                    <CardAction>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingProject(null)}
                      >
                        <X />
                        Cancel
                      </Button>
                    </CardAction>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={handleSaveEditedProject}
                      className="flex min-w-0 flex-col gap-4"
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
                                  thumbnailAlt: altText || prev.thumbnailAlt,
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
                          label="Slug"
                          value={editingProject.slug}
                          onValueChange={(v) =>
                            setEditingProject((p) =>
                              p ? { ...p, slug: v } : null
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
                          containerClassName="sm:col-span-2"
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

                      <CheckboxField
                        label="Featured Project"
                        description="Highlight this project as a featured showcase item."
                        checked={editingProject.featured}
                        onCheckedChange={(checked) =>
                          setEditingProject((p) =>
                            p ? { ...p, featured: checked } : null
                          )
                        }
                      />

                      <div>
                        <Button type="submit" disabled={isBusy}>
                          <Save />
                          Save Project Changes
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              ) : null}

              <Card>
                <CardHeader>
                  <CardTitle>Add New Project</CardTitle>
                  <CardDescription>
                    Upload a project screenshot directly to Cloudinary or choose
                    from your Media Library.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={handleCreateProject}
                    className="flex min-w-0 flex-col gap-4"
                  >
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

                    <CheckboxField
                      label="Featured Project"
                      checked={newProject.featured}
                      onCheckedChange={(checked) =>
                        setNewProject((p) => ({ ...p, featured: checked }))
                      }
                    />

                    <div>
                      <Button type="submit" disabled={isBusy}>
                        <Plus />
                        Create Project
                      </Button>
                    </div>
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
                          <>
                            <Badge
                              variant={
                                project.status === 'published'
                                  ? 'default'
                                  : 'secondary'
                              }
                            >
                              {project.status}
                            </Badge>
                            {project.featured ? (
                              <Badge variant="outline">
                                <Star className="size-3" />
                                Featured
                              </Badge>
                            ) : null}
                          </>
                        }
                        actions={
                          <>
                            <EditActionButton
                              itemLabel={project.title}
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
                                  featured: Boolean(project.featured),
                                  status: project.status,
                                  displayOrder: project.displayOrder,
                                })
                              }
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isBusy}
                              onClick={() =>
                                handleToggleStatus(
                                  'projects',
                                  project.id,
                                  project.title,
                                  project.status
                                )
                              }
                            >
                              {project.status === 'published'
                                ? 'Set Draft'
                                : 'Publish'}
                            </Button>
                            <ReorderActionButtons
                              itemLabel={project.title}
                              canMoveUp={idx > 0}
                              canMoveDown={idx < portfolio.projects.length - 1}
                              disabled={isBusy}
                              onMoveUp={() =>
                                handleReorder(
                                  'projects',
                                  portfolio.projects.map((p) => p.id),
                                  idx,
                                  'up'
                                )
                              }
                              onMoveDown={() =>
                                handleReorder(
                                  'projects',
                                  portfolio.projects.map((p) => p.id),
                                  idx,
                                  'down'
                                )
                              }
                            />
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

          {/* 7. CATEGORIZED SKILLS TAB (NO PROGRESS BARS) */}
          {activeTab === 'skills' && (
            <div className="flex min-w-0 flex-col gap-6">
              {/* Skill Section Headings Manager */}
              <Card>
                <CardHeader>
                  <CardTitle>
                    Skill Sections ({skillCategories.length})
                  </CardTitle>
                  <CardDescription>
                    Manage the ordered category panels shown on the public
                    Skills page (e.g., Languages and Databases, Frameworks,
                    Tools, CS Fundamentals).
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex min-w-0 flex-col gap-4">
                  {editingCategoryIndex !== null ? (
                    <form
                      onSubmit={handleSaveCategoryRename}
                      className="flex min-w-0 flex-col gap-3 rounded-xl border border-primary/50 bg-primary/5 p-3.5 sm:flex-row sm:items-end"
                    >
                      <TextField
                        label="Rename Skill Section"
                        value={editingCategoryValue}
                        onValueChange={setEditingCategoryValue}
                        containerClassName="flex-1"
                        required
                      />
                      <div className="flex shrink-0 flex-wrap gap-2">
                        <Button type="submit" size="sm" disabled={isBusy}>
                          <Save />
                          Save Section Name
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingCategoryIndex(null);
                            setEditingCategoryValue('');
                          }}
                        >
                          <X />
                          Cancel
                        </Button>
                      </div>
                    </form>
                  ) : null}

                  <form
                    onSubmit={handleAddSkillCategory}
                    className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end"
                  >
                    <TextField
                      label="New Skill Section Heading"
                      value={newCategoryName}
                      onValueChange={setNewCategoryName}
                      placeholder="e.g., Cloud & DevOps"
                      containerClassName="flex-1"
                      required
                    />
                    <Button
                      type="submit"
                      disabled={isBusy}
                      className="w-full shrink-0 sm:w-auto"
                    >
                      <Plus />
                      Add Section
                    </Button>
                  </form>

                  <ItemList>
                    {skillCategories.map((category, idx) => {
                      const count = portfolio.skills.filter(
                        (s) =>
                          s.category.toLowerCase() === category.toLowerCase()
                      ).length;

                      return (
                        <ItemRow
                          key={`${category}-${idx}`}
                          title={category}
                          meta={`${count} skill${count === 1 ? '' : 's'} assigned`}
                          actions={
                            <>
                              <EditActionButton
                                itemLabel={`section ${category}`}
                                disabled={isBusy}
                                onClick={() => {
                                  setEditingCategoryIndex(idx);
                                  setEditingCategoryValue(category);
                                }}
                              />
                              <ReorderActionButtons
                                itemLabel={`section ${category}`}
                                canMoveUp={idx > 0}
                                canMoveDown={idx < skillCategories.length - 1}
                                disabled={isBusy}
                                onMoveUp={() =>
                                  handleMoveSkillCategory(idx, 'up')
                                }
                                onMoveDown={() =>
                                  handleMoveSkillCategory(idx, 'down')
                                }
                              />
                              <ConfirmDeleteButton
                                itemLabel={category}
                                disabled={isBusy || skillCategories.length <= 1}
                                description="Removes this section heading from the Skills layout. Assigned skills stay in your database until reassigned or deleted."
                                onConfirm={() =>
                                  handleDeleteSkillCategory(idx)
                                }
                              />
                            </>
                          }
                        />
                      );
                    })}
                  </ItemList>
                </CardContent>
              </Card>

              {/* Edit Skill Card */}
              {editingSkill ? (
                <Card className="border-primary/50">
                  <CardHeader>
                    <CardTitle>Edit Skill: {editingSkill.name}</CardTitle>
                    <CardDescription>
                      Update skill name, section category, icon, logo image, or
                      visibility.
                    </CardDescription>
                    <CardAction>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingSkill(null)}
                      >
                        <X />
                        Cancel
                      </Button>
                    </CardAction>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={handleSaveEditedSkill}
                      className="flex min-w-0 flex-col gap-4"
                    >
                      <CloudinaryImageField
                        label="Skill Logo Image (Optional)"
                        folder="portfolio/logos"
                        imageUrl={editingSkill.logoUrl}
                        publicId={editingSkill.logoPublicId}
                        altText={editingSkill.name}
                        mediaAssets={mediaAssets}
                        allowClear
                        onAssetRegistered={registerMediaAssetLocally}
                        onSelectAsset={({ url, publicId }) =>
                          setEditingSkill((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  logoUrl: url,
                                  logoPublicId: publicId,
                                }
                              : null
                          )
                        }
                      />

                      <FormGrid>
                        <TextField
                          label="Skill Name"
                          value={editingSkill.name}
                          onValueChange={(v) =>
                            setEditingSkill((p) =>
                              p ? { ...p, name: v } : null
                            )
                          }
                          required
                        />
                        <SelectField
                          label="Category"
                          value={editingSkill.categoryChoice}
                          options={skillCategoryOptions}
                          onValueChange={(v) =>
                            setEditingSkill((p) =>
                              p ? { ...p, categoryChoice: v } : null
                            )
                          }
                        />
                        {editingSkill.categoryChoice === CUSTOM_CATEGORY_VALUE ? (
                          <TextField
                            label="Custom Category Name"
                            value={editingSkill.customCategory}
                            onValueChange={(v) =>
                              setEditingSkill((p) =>
                                p ? { ...p, customCategory: v } : null
                              )
                            }
                            required
                          />
                        ) : null}
                        <SelectField
                          label="Icon"
                          value={editingSkill.iconName}
                          options={skillIconOptions}
                          onValueChange={(v) =>
                            setEditingSkill((p) =>
                              p ? { ...p, iconName: v } : null
                            )
                          }
                        />
                      </FormGrid>

                      <CheckboxField
                        label="Visible on Public Portfolio"
                        checked={editingSkill.visible}
                        onCheckedChange={(checked) =>
                          setEditingSkill((p) =>
                            p ? { ...p, visible: checked } : null
                          )
                        }
                      />

                      <div>
                        <Button type="submit" disabled={isBusy}>
                          <Save />
                          Save Skill Changes
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              ) : null}

              {/* Add Skill Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Add Technical Skill</CardTitle>
                  <CardDescription>
                    Skills render in categorized tile panels without percentage
                    progress bars.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={handleCreateSkill}
                    className="flex min-w-0 flex-col gap-4"
                  >
                    <CloudinaryImageField
                      label="Skill Logo Image (Optional)"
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
                        placeholder="e.g., Python, Flutter, Git"
                        required
                      />
                      <SelectField
                        label="Category"
                        value={effectiveNewSkillCategoryChoice}
                        options={skillCategoryOptions}
                        onValueChange={(v) =>
                          setNewSkill((p) => ({ ...p, categoryChoice: v }))
                        }
                      />
                      {effectiveNewSkillCategoryChoice === CUSTOM_CATEGORY_VALUE ? (
                        <TextField
                          label="Custom Category Name"
                          value={newSkill.customCategory}
                          onValueChange={(v) =>
                            setNewSkill((p) => ({ ...p, customCategory: v }))
                          }
                          placeholder="e.g., Cloud & DevOps"
                          required
                        />
                      ) : null}
                      <SelectField
                        label="Icon"
                        value={newSkill.iconName}
                        options={skillIconOptions}
                        onValueChange={(v) =>
                          setNewSkill((p) => ({ ...p, iconName: v }))
                        }
                      />
                    </FormGrid>

                    <CheckboxField
                      label="Visible on Public Portfolio"
                      checked={newSkill.visible}
                      onCheckedChange={(checked) =>
                        setNewSkill((p) => ({ ...p, visible: checked }))
                      }
                    />

                    <div>
                      <Button type="submit" disabled={isBusy}>
                        <Plus />
                        Add Skill
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              {/* Skills List */}
              <Card>
                <CardHeader>
                  <CardTitle>Skills ({portfolio.skills.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  {portfolio.skills.length === 0 ? (
                    <EmptyState>No skills added yet.</EmptyState>
                  ) : (
                    <ItemList>
                      {portfolio.skills.map((skill, idx) => (
                        <ItemRow
                          key={skill.id}
                          title={skill.name}
                          meta={`${skill.category || 'Uncategorized'}${skill.iconName ? ` • Icon: ${skill.iconName}` : ''}`}
                          media={
                            skill.logoUrl ? (
                              <img
                                src={buildCloudinaryImageUrl(skill.logoUrl, {
                                  width: 80,
                                })}
                                alt={skill.name}
                                className="size-10 shrink-0 rounded-lg border border-border object-contain bg-secondary/40 p-1"
                              />
                            ) : undefined
                          }
                          badges={
                            <>
                              <Badge variant="outline">{skill.category}</Badge>
                              <Badge
                                variant={
                                  skill.visible ? 'default' : 'secondary'
                                }
                              >
                                {skill.visible ? 'Visible' : 'Hidden'}
                              </Badge>
                            </>
                          }
                          actions={
                            <>
                              <EditActionButton
                                itemLabel={skill.name}
                                disabled={isBusy}
                                onClick={() => {
                                  const isConfiguredCat =
                                    skillCategories.includes(skill.category);
                                  setEditingSkill({
                                    id: skill.id,
                                    name: skill.name,
                                    categoryChoice: isConfiguredCat
                                      ? skill.category
                                      : CUSTOM_CATEGORY_VALUE,
                                    customCategory: isConfiguredCat
                                      ? ''
                                      : skill.category,
                                    iconName:
                                      skill.iconName || SKILL_ICON_NONE,
                                    logoUrl: skill.logoUrl ?? '',
                                    logoPublicId: skill.logoPublicId,
                                    visible: skill.visible,
                                  });
                                }}
                              />
                              <VisibilityToggleButton
                                itemLabel={skill.name}
                                visible={skill.visible}
                                disabled={isBusy}
                                onToggle={() =>
                                  updateCollectionItem(
                                    'skills',
                                    skill.id,
                                    { visible: !skill.visible },
                                    `Skill "${skill.name}" is now ${skill.visible ? 'hidden' : 'visible'}.`
                                  )
                                }
                              />
                              <ReorderActionButtons
                                itemLabel={skill.name}
                                canMoveUp={idx > 0}
                                canMoveDown={idx < portfolio.skills.length - 1}
                                disabled={isBusy}
                                onMoveUp={() =>
                                  handleReorder(
                                    'skills',
                                    portfolio.skills.map((s) => s.id),
                                    idx,
                                    'up'
                                  )
                                }
                                onMoveDown={() =>
                                  handleReorder(
                                    'skills',
                                    portfolio.skills.map((s) => s.id),
                                    idx,
                                    'down'
                                  )
                                }
                              />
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
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* 8. RESUME & COVER LETTER TAB */}
          {activeTab === 'resume' && (
            <div className="flex min-w-0 flex-col gap-6">
              {editingResumeDoc ? (
                <Card className="border-primary/50">
                  <CardHeader>
                    <CardTitle>
                      Edit Document: {editingResumeDoc.title}
                    </CardTitle>
                    <CardDescription>
                      Update document type (Resume, Cover Letter, Link), URL, or
                      inline Cover Letter body.
                    </CardDescription>
                    <CardAction>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingResumeDoc(null);
                          setEditResumeValidationError(null);
                        }}
                      >
                        <X />
                        Cancel
                      </Button>
                    </CardAction>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={handleSaveEditedResumeDoc}
                      className="flex min-w-0 flex-col gap-4"
                    >
                      <FormGrid>
                        <SelectField
                          label="Document Type"
                          value={editingResumeDoc.documentType}
                          options={RESUME_DOC_TYPE_OPTIONS}
                          onValueChange={(v) =>
                            setEditingResumeDoc((p) =>
                              p ? { ...p, documentType: v } : null
                            )
                          }
                        />
                        <TextField
                          label="Document Title"
                          value={editingResumeDoc.title}
                          onValueChange={(v) =>
                            setEditingResumeDoc((p) =>
                              p ? { ...p, title: v } : null
                            )
                          }
                          required
                        />
                        <SelectField
                          label="Icon"
                          value={editingResumeDoc.iconName}
                          options={ION_ICON_OPTIONS}
                          onValueChange={(v) =>
                            setEditingResumeDoc((p) =>
                              p ? { ...p, iconName: v } : null
                            )
                          }
                        />
                        <TextField
                          label="Document / Preview URL"
                          hint={
                            editingResumeDoc.documentType === 'cover-letter'
                              ? 'Optional when inline Cover Letter content is provided.'
                              : 'External link or /assets/... PDF path.'
                          }
                          value={editingResumeDoc.fileUrl}
                          error={editResumeValidationError ?? undefined}
                          onValueChange={(v) => {
                            setEditResumeValidationError(null);
                            setEditingResumeDoc((p) =>
                              p ? { ...p, fileUrl: v } : null
                            );
                          }}
                        />
                        <TextField
                          label="Download URL (optional)"
                          value={editingResumeDoc.downloadUrl}
                          onValueChange={(v) =>
                            setEditingResumeDoc((p) =>
                              p ? { ...p, downloadUrl: v } : null
                            )
                          }
                        />
                      </FormGrid>

                      <TextAreaField
                        label="Short Description"
                        rows={2}
                        value={editingResumeDoc.description}
                        onValueChange={(v) =>
                          setEditingResumeDoc((p) =>
                            p ? { ...p, description: v } : null
                          )
                        }
                        required
                      />

                      <TextAreaField
                        label="Inline Document / Cover Letter Body (optional)"
                        hint="Displayed inside the public Preview dialog with formatted paragraphs."
                        rows={7}
                        value={editingResumeDoc.content}
                        onValueChange={(v) => {
                          setEditResumeValidationError(null);
                          setEditingResumeDoc((p) =>
                            p ? { ...p, content: v } : null
                          );
                        }}
                      />

                      <CheckboxField
                        label="Visible on Public Portfolio"
                        checked={editingResumeDoc.visible}
                        onCheckedChange={(checked) =>
                          setEditingResumeDoc((p) =>
                            p ? { ...p, visible: checked } : null
                          )
                        }
                      />

                      <div>
                        <Button type="submit" disabled={isBusy}>
                          <Save />
                          Save Document Changes
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              ) : null}

              <Card>
                <CardHeader>
                  <CardTitle>Add Resume, Cover Letter, or Link</CardTitle>
                  <CardDescription>
                    Create Resume / CV links, inline multi-paragraph Cover
                    Letters, or supporting portfolio resources.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={handleCreateResumeDoc}
                    className="flex min-w-0 flex-col gap-4"
                  >
                    <FormGrid>
                      <SelectField
                        label="Document Type"
                        value={newResumeDoc.documentType}
                        options={RESUME_DOC_TYPE_OPTIONS}
                        onValueChange={(v) =>
                          setNewResumeDoc((p) => ({
                            ...p,
                            documentType: v,
                            iconName:
                              v === 'cover-letter' &&
                              p.iconName === 'document-text-outline'
                                ? 'mail-outline'
                                : v === 'resume' &&
                                    p.iconName === 'mail-outline'
                                  ? 'document-text-outline'
                                  : p.iconName,
                          }))
                        }
                      />
                      <TextField
                        label="Document Title"
                        value={newResumeDoc.title}
                        onValueChange={(v) =>
                          setNewResumeDoc((p) => ({ ...p, title: v }))
                        }
                        placeholder="e.g., Cover Letter or Resume / CV"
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
                      <TextField
                        label={
                          newResumeDoc.documentType === 'cover-letter'
                            ? 'Document URL (optional for Cover Letter)'
                            : 'Document / External URL'
                        }
                        value={newResumeDoc.fileUrl}
                        error={resumeValidationError ?? undefined}
                        onValueChange={(v) => {
                          setResumeValidationError(null);
                          setNewResumeDoc((p) => ({ ...p, fileUrl: v }));
                        }}
                        placeholder="https://... or /assets/resume.pdf"
                      />
                      <TextField
                        label="Download URL (optional)"
                        value={newResumeDoc.downloadUrl}
                        onValueChange={(v) =>
                          setNewResumeDoc((p) => ({ ...p, downloadUrl: v }))
                        }
                        placeholder="https://..."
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

                    <TextAreaField
                      label={
                        newResumeDoc.documentType === 'cover-letter'
                          ? 'Cover Letter Body'
                          : 'Inline Document Content (optional)'
                      }
                      hint="Separate paragraphs with a blank line. Used inside the public Preview dialog."
                      rows={6}
                      value={newResumeDoc.content}
                      onValueChange={(v) => {
                        setResumeValidationError(null);
                        setNewResumeDoc((p) => ({ ...p, content: v }));
                      }}
                      placeholder="Dear Hiring Team..."
                    />

                    <CheckboxField
                      label="Visible on Public Portfolio"
                      checked={newResumeDoc.visible}
                      onCheckedChange={(checked) =>
                        setNewResumeDoc((p) => ({ ...p, visible: checked }))
                      }
                    />

                    <div>
                      <Button type="submit" disabled={isBusy}>
                        <Plus />
                        Add Document Card
                      </Button>
                    </div>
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
                  {portfolio.resumeDocuments.length === 0 ? (
                    <EmptyState>No documents added yet.</EmptyState>
                  ) : (
                    <ItemList>
                      {portfolio.resumeDocuments.map((doc, idx) => {
                        const docType = doc.documentType ?? 'link';
                        const typeLabel =
                          docType === 'cover-letter'
                            ? 'Cover Letter'
                            : docType === 'resume'
                              ? 'Resume'
                              : 'Link';
                        const metaParts = [
                          doc.fileUrl ? doc.fileUrl : null,
                          doc.content
                            ? `Inline body (${doc.content.length} chars)`
                            : null,
                          doc.description,
                        ].filter(Boolean);

                        return (
                          <ItemRow
                            key={doc.id}
                            title={doc.title}
                            meta={metaParts.join(' • ')}
                            badges={
                              <>
                                <Badge variant="outline">{typeLabel}</Badge>
                                <Badge
                                  variant={
                                    doc.visible ? 'default' : 'secondary'
                                  }
                                >
                                  {doc.visible ? 'Visible' : 'Hidden'}
                                </Badge>
                              </>
                            }
                            actions={
                              <>
                                <EditActionButton
                                  itemLabel={doc.title}
                                  disabled={isBusy}
                                  onClick={() => {
                                    setEditResumeValidationError(null);
                                    setEditingResumeDoc({
                                      id: doc.id,
                                      title: doc.title,
                                      description: doc.description,
                                      documentType: docType,
                                      fileUrl: doc.fileUrl ?? '',
                                      downloadUrl: doc.downloadUrl ?? '',
                                      content: doc.content ?? '',
                                      iconName: doc.iconName,
                                      visible: doc.visible,
                                    });
                                  }}
                                />
                                <VisibilityToggleButton
                                  itemLabel={doc.title}
                                  visible={doc.visible}
                                  disabled={isBusy}
                                  onToggle={() =>
                                    updateCollectionItem(
                                      'resumeDocuments',
                                      doc.id,
                                      { visible: !doc.visible },
                                      `Document "${doc.title}" is now ${doc.visible ? 'hidden' : 'visible'}.`
                                    )
                                  }
                                />
                                <ReorderActionButtons
                                  itemLabel={doc.title}
                                  canMoveUp={idx > 0}
                                  canMoveDown={
                                    idx < portfolio.resumeDocuments.length - 1
                                  }
                                  disabled={isBusy}
                                  onMoveUp={() =>
                                    handleReorder(
                                      'resumeDocuments',
                                      portfolio.resumeDocuments.map(
                                        (d) => d.id
                                      ),
                                      idx,
                                      'up'
                                    )
                                  }
                                  onMoveDown={() =>
                                    handleReorder(
                                      'resumeDocuments',
                                      portfolio.resumeDocuments.map(
                                        (d) => d.id
                                      ),
                                      idx,
                                      'down'
                                    )
                                  }
                                />
                                <ConfirmDeleteButton
                                  itemLabel={doc.title}
                                  disabled={isBusy}
                                  onConfirm={() =>
                                    handleDeleteEntity(
                                      'resumeDocuments',
                                      doc.id
                                    )
                                  }
                                />
                              </>
                            }
                          />
                        );
                      })}
                    </ItemList>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* 9. NAVIGATION & SOCIALS TAB */}
          {activeTab === 'navigation' && (
            <div className="flex min-w-0 flex-col gap-6">
              {editingNavItem ? (
                <Card className="border-primary/50">
                  <CardHeader>
                    <CardTitle>
                      Edit Navigation Label: {editingNavItem.label}
                    </CardTitle>
                    <CardDescription>
                      Customize header display label, visibility, or default
                      landing target for #{editingNavItem.slug}.
                    </CardDescription>
                    <CardAction>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingNavItem(null)}
                      >
                        <X />
                        Cancel
                      </Button>
                    </CardAction>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={handleSaveEditedNavItem}
                      className="flex min-w-0 flex-col gap-4"
                    >
                      <FormGrid>
                        <TextField
                          label="Navigation Label"
                          value={editingNavItem.label}
                          onValueChange={(v) =>
                            setEditingNavItem((p) =>
                              p ? { ...p, label: v } : null
                            )
                          }
                          required
                        />
                        <TextField
                          label="Canonical Section Slug"
                          value={`#${editingNavItem.slug}`}
                          onValueChange={() => {}}
                          disabled
                          hint="Canonical section routes exclude legacy blog paths."
                        />
                      </FormGrid>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <CheckboxField
                          label="Visible in Navigation Bar"
                          checked={editingNavItem.visible}
                          onCheckedChange={(checked) =>
                            setEditingNavItem((p) =>
                              p ? { ...p, visible: checked } : null
                            )
                          }
                        />
                        <CheckboxField
                          label="Default Landing Section"
                          checked={editingNavItem.isDefault}
                          onCheckedChange={(checked) =>
                            setEditingNavItem((p) =>
                              p ? { ...p, isDefault: checked } : null
                            )
                          }
                        />
                      </div>

                      <div>
                        <Button type="submit" disabled={isBusy}>
                          <Save />
                          Save Navigation Item
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              ) : null}

              <Card>
                <CardHeader>
                  <CardTitle>Header Navigation Tabs</CardTitle>
                  <CardDescription>
                    Rename, toggle visibility, or reorder canonical navigation
                    tabs (#home, #about, #education, #experience, #portfolio,
                    #skills, #resume, #contact).
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ItemList>
                    {canonicalNavItems.map((nav, idx) => (
                      <ItemRow
                        key={nav.id}
                        title={nav.label}
                        meta={`Section slug: #${nav.slug}`}
                        badges={
                          <>
                            {nav.isDefault ? (
                              <Badge variant="default">Default View</Badge>
                            ) : null}
                            <Badge
                              variant={nav.visible ? 'outline' : 'secondary'}
                            >
                              {nav.visible ? 'Visible' : 'Hidden'}
                            </Badge>
                          </>
                        }
                        actions={
                          <>
                            <EditActionButton
                              itemLabel={nav.label}
                              disabled={isBusy}
                              onClick={() => setEditingNavItem(nav)}
                            />
                            <VisibilityToggleButton
                              itemLabel={nav.label}
                              visible={nav.visible}
                              disabled={isBusy}
                              onToggle={() =>
                                updateCollectionItem(
                                  'navigationItems',
                                  nav.id,
                                  { visible: !nav.visible },
                                  `Navigation "${nav.label}" is now ${nav.visible ? 'hidden' : 'visible'}.`
                                )
                              }
                            />
                            {!nav.isDefault ? (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isBusy}
                                onClick={() =>
                                  handleSetDefaultLandingSection(nav.slug)
                                }
                              >
                                Set Default
                              </Button>
                            ) : null}
                            <ReorderActionButtons
                              itemLabel={`${nav.label} navigation`}
                              canMoveUp={idx > 0}
                              canMoveDown={idx < canonicalNavItems.length - 1}
                              disabled={isBusy}
                              onMoveUp={() =>
                                handleReorder(
                                  'navigationItems',
                                  canonicalNavItems.map((n) => n.id),
                                  idx,
                                  'up'
                                )
                              }
                              onMoveDown={() =>
                                handleReorder(
                                  'navigationItems',
                                  canonicalNavItems.map((n) => n.id),
                                  idx,
                                  'down'
                                )
                              }
                            />
                          </>
                        }
                      />
                    ))}
                  </ItemList>
                </CardContent>
              </Card>

              {editingSocialLink ? (
                <Card className="border-primary/50">
                  <CardHeader>
                    <CardTitle>
                      Edit Social Link: {editingSocialLink.platform}
                    </CardTitle>
                    <CardDescription>
                      Update platform name, URL, icon, or visibility.
                    </CardDescription>
                    <CardAction>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingSocialLink(null)}
                      >
                        <X />
                        Cancel
                      </Button>
                    </CardAction>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={handleSaveEditedSocialLink}
                      className="flex min-w-0 flex-col gap-4"
                    >
                      <FormGrid>
                        <TextField
                          label="Platform Name"
                          value={editingSocialLink.platform}
                          onValueChange={(v) =>
                            setEditingSocialLink((p) =>
                              p ? { ...p, platform: v } : null
                            )
                          }
                          required
                        />
                        <TextField
                          label="Profile URL"
                          value={editingSocialLink.url}
                          onValueChange={(v) =>
                            setEditingSocialLink((p) =>
                              p ? { ...p, url: v } : null
                            )
                          }
                          required
                        />
                        <SelectField
                          label="Icon"
                          value={editingSocialLink.iconName}
                          options={ION_ICON_OPTIONS}
                          onValueChange={(v) =>
                            setEditingSocialLink((p) =>
                              p ? { ...p, iconName: v } : null
                            )
                          }
                        />
                      </FormGrid>

                      <CheckboxField
                        label="Visible on Public Portfolio"
                        checked={editingSocialLink.visible}
                        onCheckedChange={(checked) =>
                          setEditingSocialLink((p) =>
                            p ? { ...p, visible: checked } : null
                          )
                        }
                      />

                      <div>
                        <Button type="submit" disabled={isBusy}>
                          <Save />
                          Save Social Link Changes
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              ) : null}

              <Card>
                <CardHeader>
                  <CardTitle>Add Social Profile Link</CardTitle>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={handleCreateSocialLink}
                    className="flex min-w-0 flex-col gap-4"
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

                    <CheckboxField
                      label="Visible on Public Portfolio"
                      checked={newSocialLink.visible}
                      onCheckedChange={(checked) =>
                        setNewSocialLink((p) => ({ ...p, visible: checked }))
                      }
                    />

                    <div>
                      <Button type="submit" disabled={isBusy}>
                        <Plus />
                        Add Social Link
                      </Button>
                    </div>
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
                  {portfolio.socialLinks.length === 0 ? (
                    <EmptyState>No social links added yet.</EmptyState>
                  ) : (
                    <ItemList>
                      {portfolio.socialLinks.map((social, idx) => (
                        <ItemRow
                          key={social.id}
                          title={social.platform}
                          meta={social.url}
                          badges={
                            <Badge
                              variant={
                                social.visible ? 'default' : 'secondary'
                              }
                            >
                              {social.visible ? 'Visible' : 'Hidden'}
                            </Badge>
                          }
                          actions={
                            <>
                              <EditActionButton
                                itemLabel={social.platform}
                                disabled={isBusy}
                                onClick={() => setEditingSocialLink(social)}
                              />
                              <VisibilityToggleButton
                                itemLabel={social.platform}
                                visible={social.visible}
                                disabled={isBusy}
                                onToggle={() =>
                                  updateCollectionItem(
                                    'socialLinks',
                                    social.id,
                                    { visible: !social.visible },
                                    `Social link "${social.platform}" is now ${social.visible ? 'hidden' : 'visible'}.`
                                  )
                                }
                              />
                              <ReorderActionButtons
                                itemLabel={social.platform}
                                canMoveUp={idx > 0}
                                canMoveDown={
                                  idx < portfolio.socialLinks.length - 1
                                }
                                disabled={isBusy}
                                onMoveUp={() =>
                                  handleReorder(
                                    'socialLinks',
                                    portfolio.socialLinks.map((s) => s.id),
                                    idx,
                                    'up'
                                  )
                                }
                                onMoveDown={() =>
                                  handleReorder(
                                    'socialLinks',
                                    portfolio.socialLinks.map((s) => s.id),
                                    idx,
                                    'down'
                                  )
                                }
                              />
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
                  )}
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
                  Upload images directly from your device to Cloudinary, inspect
                  metadata &amp; active portfolio references, and delete unused
                  or referenced assets server-side.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CloudinaryMediaLibraryPanel
                  mediaAssets={mediaAssets}
                  onAssetsChange={setMediaAssets}
                  onRefreshPortfolio={refreshPortfolioSnapshot}
                  onFeedback={notifyFeedback}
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
                          <Badge variant={msg.isRead ? 'secondary' : 'default'}>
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
                  Configure SEO metadata, color theme defaults (preserving Smoky
                  Black / Onyx / Orange-Yellow Crayola), and contact map embed
                  URL.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={handleSaveSettings}
                  className="flex min-w-0 flex-col gap-6"
                >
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
                      value={defaultLandingSlug}
                      options={NAV_SLUG_OPTIONS}
                      disabled={isBusy}
                      onValueChange={(slug) => {
                        void handleSetDefaultLandingSection(slug);
                      }}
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
                    <TextField
                      label="Google Script Webhook URL (optional)"
                      value={settingsForm.googleScriptWebhookUrl}
                      onValueChange={(v) =>
                        setSettingsForm((p) => ({
                          ...p,
                          googleScriptWebhookUrl: v,
                        }))
                      }
                    />
                    <TextField
                      label="SEO Keywords (comma-separated)"
                      value={settingsForm.seoKeywordsText}
                      onValueChange={(v) =>
                        setSettingsForm((p) => ({ ...p, seoKeywordsText: v }))
                      }
                      containerClassName="sm:col-span-2"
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

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <CheckboxField
                      label="Enable Public Theme Toggle"
                      description="Allow visitors to switch between Dark and Light themes."
                      checked={settingsForm.enableThemeToggle}
                      onCheckedChange={(checked) =>
                        setSettingsForm((p) => ({
                          ...p,
                          enableThemeToggle: checked,
                        }))
                      }
                    />
                    <CheckboxField
                      label="Enable 3D Ambient Background"
                      description="Render the subtle Three.js backdrop on supported devices."
                      checked={settingsForm.enableThreeD}
                      onCheckedChange={(checked) =>
                        setSettingsForm((p) => ({
                          ...p,
                          enableThreeD: checked,
                        }))
                      }
                    />
                  </div>

                  <div>
                    <Button type="submit" disabled={isBusy}>
                      <Save />
                      Save Site Settings
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
        </SidebarInset>
      </div>
    </>
  );
}
