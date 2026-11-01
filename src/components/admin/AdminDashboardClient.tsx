'use client';

import {
  ArrowDown,
  ArrowUp,
  CircleAlert,
  CircleCheck,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  GraduationCap,
  Images,
  Inbox,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Mail,
  MailOpen,
  Menu,
  Moon,
  Newspaper,
  Plus,
  RefreshCw,
  Save,
  Settings2,
  Share2,
  Sparkles,
  Sun,
  UserRound,
  X,
  type LucideIcon,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { THEME_STORAGE_KEY, type PortfolioTheme } from '@/components/theme/theme-script';
import { cn } from '@/lib/utils';
import type { MediaAssetWithReferencesDTO } from '@/services/media-service';
import type {
  ContactMessageDTO,
  IonIconName,
  PortfolioDataDTO,
  PublicationStatus,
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
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from './ui/card';
import { Separator } from './ui/separator';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './ui/sheet';

export type AdminTabKey =
  | 'dashboard'
  | 'profile'
  | 'settings'
  | 'projects'
  | 'resume'
  | 'about'
  | 'blog'
  | 'navigation'
  | 'media'
  | 'messages';

interface AdminDashboardClientProps {
  initialData: PortfolioDataDTO;
  initialMessages: ContactMessageDTO[];
  initialMediaAssets: MediaAssetWithReferencesDTO[];
  initialTab?: AdminTabKey;
}

interface NavTab {
  key: AdminTabKey;
  label: string;
  description: string;
  icon: LucideIcon;
}

const NAV_TABS: NavTab[] = [
  { key: 'dashboard', label: 'Overview', description: 'Content health at a glance', icon: LayoutDashboard },
  { key: 'profile', label: 'Profile & Headings', description: 'Sidebar identity, contacts and biography', icon: UserRound },
  { key: 'projects', label: 'Projects', description: 'Portfolio cards, ordering and publishing', icon: FolderKanban },
  { key: 'resume', label: 'Resume & Skills', description: 'Education, experience, skills and achievements', icon: GraduationCap },
  { key: 'about', label: 'Services & Testimonials', description: 'What I’m doing, testimonials and clients', icon: Sparkles },
  { key: 'blog', label: 'Blog Posts', description: 'Articles shown on the Blog page', icon: Newspaper },
  { key: 'navigation', label: 'Navigation & Socials', description: 'Navbar pages and social profiles', icon: Share2 },
  { key: 'media', label: 'Cloudinary Media', description: 'Reference-checked media library', icon: Images },
  { key: 'messages', label: 'Contact Inbox', description: 'Messages from the contact form', icon: Inbox },
  { key: 'settings', label: 'Site & Appearance', description: 'SEO, theme and 3D motion', icon: Settings2 },
];

const NAV_GROUPS: Array<{ title: string; keys: AdminTabKey[] }> = [
  { title: 'Content', keys: ['dashboard', 'profile', 'projects', 'resume', 'about', 'blog'] },
  { title: 'Site', keys: ['navigation', 'media', 'messages', 'settings'] },
];

type StatusBanner = { type: 'success' | 'error'; text: string } | null;

/** Reads / toggles the shared `[data-theme]` attribute used by the public portfolio. */
function useAdminTheme() {
  const [theme, setTheme] = useState<PortfolioTheme>('dark');

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme');
    setTheme(current === 'light' ? 'light' : 'dark');
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: PortfolioTheme = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      document.documentElement.style.colorScheme = next;
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors in restricted environments
      }
      return next;
    });
  }, []);

  return { theme, toggleTheme };
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? iso
    : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function StatusBadge({ status }: { status: PublicationStatus }) {
  return (
    <Badge variant={status === 'draft' ? 'secondary' : 'default'}>{status}</Badge>
  );
}

interface AdminNavProps {
  activeTab: AdminTabKey;
  unreadCount: number;
  onSelect: (key: AdminTabKey) => void;
}

function AdminNav({ activeTab, unreadCount, onSelect }: AdminNavProps) {
  return (
    <nav aria-label="Admin CMS Navigation" className="flex flex-col gap-5">
      {NAV_GROUPS.map((group) => (
        <div key={group.title} className="flex flex-col gap-1">
          <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            {group.title}
          </p>
          {group.keys.map((key) => {
            const tab = NAV_TABS.find((t) => t.key === key)!;
            const Icon = tab.icon;
            const isActive = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                data-admin-tab={key}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelect(key)}
                className={cn(
                  'group flex w-full cursor-pointer items-center gap-3 rounded-lg border border-transparent px-3 py-2 text-left text-sm font-medium text-light-gray transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
                  isActive && 'border-primary/30 bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary'
                )}
              >
                <Icon
                  aria-hidden="true"
                  className={cn(
                    'size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary',
                    isActive && 'text-primary'
                  )}
                />
                <span className="flex-1 truncate">{tab.label}</span>
                {key === 'messages' && unreadCount > 0 ? (
                  <Badge aria-label={`${unreadCount} unread`} className="px-1.5">
                    {unreadCount}
                  </Badge>
                ) : null}
              </button>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

export function AdminDashboardClient({
  initialData,
  initialMessages,
  initialMediaAssets,
  initialTab = 'dashboard',
}: AdminDashboardClientProps) {
  const [activeTab, setActiveTab] = useState<AdminTabKey>(initialTab);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [data, setData] = useState<PortfolioDataDTO>(initialData);
  const [messages, setMessages] = useState<ContactMessageDTO[]>(initialMessages);
  const [mediaAssets, setMediaAssets] =
    useState<MediaAssetWithReferencesDTO[]>(initialMediaAssets);
  const [statusBanner, setStatusBanner] = useState<StatusBanner>(null);
  const [isBusy, setIsBusy] = useState(false);
  const { theme, toggleTheme } = useAdminTheme();

  // Profile form state
  const [profileForm, setProfileForm] = useState(initialData.profile);
  const [aboutParagraphsText, setAboutParagraphsText] = useState(
    initialData.profile.aboutParagraphs.join('\n\n')
  );

  // SiteSettings form state
  const [settingsForm, setSettingsForm] = useState(initialData.siteSettings);
  const [seoKeywordsText, setSeoKeywordsText] = useState(
    initialData.siteSettings.seoKeywords.join(', ')
  );

  // New Project form state
  const [newProject, setNewProject] = useState({
    title: '',
    slug: '',
    category: 'Web development',
    filterCategory: 'web development',
    thumbnailUrl: '/assets/images/my-avatar.jpg',
    thumbnailAlt: '',
    liveUrl: '#',
    featured: false,
    status: 'published' as PublicationStatus,
  });

  // New Skill form state
  const [newSkill, setNewSkill] = useState({
    name: '',
    category: 'Programming',
    percentageValue: 80,
    percentageLabel: '80%',
  });

  // New Education form state
  const [newEdu, setNewEdu] = useState({
    institution: '',
    degree: '',
    dateRange: '',
    description: '',
  });

  // New Experience form state
  const [newExp, setNewExp] = useState({
    position: '',
    company: '',
    dateRange: '',
    description: '',
  });

  // New Achievement form state
  const [newAchievement, setNewAchievement] = useState({
    title: '',
    issuer: '',
    dateDisplay: '',
    description: '',
    status: 'published' as PublicationStatus,
  });

  // New Service form state
  const [newService, setNewService] = useState({
    title: '',
    description: '',
    iconUrl: '/assets/images/my-avatar.jpg',
    iconAlt: 'service icon',
  });

  // New Testimonial form state
  const [newTestimonial, setNewTestimonial] = useState({
    clientName: '',
    text: '',
    avatarUrl: '/assets/images/my-avatar.jpg',
    avatarAlt: '',
    dateDisplay: '14 June, 2021',
    dateISO: '2021-06-14',
    status: 'published' as PublicationStatus,
  });

  // New Blog Post form state
  const [newBlog, setNewBlog] = useState({
    title: '',
    slug: '',
    category: 'Design',
    publishedDateDisplay: 'Oct 15, 2023',
    publishedDateISO: '2023-10-15',
    excerpt: '',
    bannerUrl: '/assets/images/my-avatar.jpg',
    bannerAlt: 'Blog post',
    externalUrl: '#',
    status: 'published' as PublicationStatus,
  });

  // New Social Link form state
  const [newSocial, setNewSocial] = useState({
    platform: '',
    url: '',
    iconName: 'logo-github' as IonIconName,
  });

  // New Media Asset registration state
  const [newMedia, setNewMedia] = useState({
    publicId: 'portfolio/projects/',
    secureUrl: '',
    folder: 'portfolio/projects',
    format: 'webp',
    bytes: 50000,
    altText: '',
  });

  const refreshAdminSnapshot = async () => {
    const res = await fetch('/api/admin/portfolio', { method: 'GET' });
    if (!res.ok) return;
    const payload = (await res.json()) as {
      ok: boolean;
      data: PortfolioDataDTO;
      messages: ContactMessageDTO[];
      mediaAssets: MediaAssetWithReferencesDTO[];
    };
    if (payload.ok) {
      setData(payload.data);
      setProfileForm(payload.data.profile);
      setAboutParagraphsText(payload.data.profile.aboutParagraphs.join('\n\n'));
      setSettingsForm(payload.data.siteSettings);
      setSeoKeywordsText(payload.data.siteSettings.seoKeywords.join(', '));
      setMessages(payload.messages);
      setMediaAssets(payload.mediaAssets);
    }
  };

  /**
   * Shared mutation runner: sends a JSON request, surfaces API errors in the
   * status banner, and refreshes the admin snapshot on success.
   */
  const runMutation = async (
    endpoint: string,
    method: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    body: unknown,
    messagesConfig: { success?: string; failure: string }
  ): Promise<boolean> => {
    setIsBusy(true);
    setStatusBanner(null);
    try {
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const payload = (await res.json().catch(() => ({ ok: res.ok }))) as {
        ok: boolean;
        error?: string;
      };
      if (!res.ok || !payload.ok) {
        throw new Error(payload.error ?? messagesConfig.failure);
      }
      await refreshAdminSnapshot();
      if (messagesConfig.success) {
        setStatusBanner({ type: 'success', text: messagesConfig.success });
      }
      return true;
    } catch (err) {
      setStatusBanner({
        type: 'error',
        text: err instanceof Error ? err.message : messagesConfig.failure,
      });
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const paragraphs = aboutParagraphsText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    await runMutation(
      '/api/admin/portfolio',
      'PUT',
      {
        entity: 'profile',
        payload: {
          ...profileForm,
          aboutParagraphs:
            paragraphs.length > 0 ? paragraphs : profileForm.aboutParagraphs,
        },
      },
      {
        success: 'Profile & section headings updated and public cache revalidated.',
        failure: 'Failed to update profile.',
      }
    );
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const keywords = seoKeywordsText
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);

    await runMutation(
      '/api/admin/portfolio',
      'PUT',
      {
        entity: 'siteSettings',
        payload: { ...settingsForm, seoKeywords: keywords },
      },
      {
        success: 'Site settings saved and public cache revalidated.',
        failure: 'Failed to update site settings.',
      }
    );
  };

  const handleSeedDatabase = () =>
    runMutation(
      '/api/admin/portfolio',
      'POST',
      { action: 'seed' },
      {
        success: 'V1 portfolio data synced idempotently to MongoDB.',
        failure: 'Failed to seed database.',
      }
    );

  const handleCreateEntity = (entity: string, payload: unknown) =>
    runMutation(
      '/api/admin/portfolio',
      'POST',
      { entity, payload },
      {
        success: `Created new ${entity} item successfully.`,
        failure: `Failed to create ${entity} item.`,
      }
    );

  const handleUpdateEntity = (entity: string, id: string, payload: unknown) =>
    runMutation(
      '/api/admin/portfolio',
      'PUT',
      { entity, id, payload },
      {
        success: `Updated ${entity} item successfully.`,
        failure: `Failed to update ${entity} item.`,
      }
    );

  const handleDeleteEntity = (entity: string, id: string) =>
    runMutation(
      '/api/admin/portfolio',
      'DELETE',
      { entity, id },
      {
        success: `Deleted item from ${entity}.`,
        failure: `Failed to delete ${entity} item.`,
      }
    );

  const handleMoveItem = async (
    collection: string,
    ids: string[],
    index: number,
    direction: -1 | 1
  ) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= ids.length) return;
    const reordered = [...ids];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved!);

    await runMutation(
      '/api/admin/portfolio',
      'PATCH',
      { action: 'reorder', collection, orderedIds: reordered },
      { failure: `Failed to reorder ${collection}.` }
    );
  };

  const handleRegisterMediaAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    await runMutation(
      '/api/uploads/assets',
      'POST',
      { ...newMedia, url: newMedia.secureUrl, resourceType: 'image' },
      {
        success: 'Media asset registered in Cloudinary library.',
        failure: 'Failed to register media asset.',
      }
    );
  };

  const handleDeleteMediaAsset = (publicId: string) =>
    runMutation(
      '/api/uploads/assets',
      'DELETE',
      { publicId },
      {
        success: `Deleted media asset ${publicId}.`,
        failure: 'Cannot delete referenced media asset.',
      }
    );

  const handleToggleMessageRead = (id: string, isRead: boolean) =>
    runMutation(
      '/api/admin/messages',
      'PATCH',
      { id, isRead },
      { failure: 'Failed to update message.' }
    );

  const handleDeleteMessage = (id: string) =>
    runMutation(
      '/api/admin/messages',
      'DELETE',
      { id },
      { success: 'Message deleted.', failure: 'Failed to delete message.' }
    );

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    if (typeof window !== 'undefined') {
      window.location.assign('/admin/login');
    }
  };

  const selectTab = (key: AdminTabKey) => {
    setActiveTab(key);
    setMobileNavOpen(false);
    setStatusBanner(null);
  };

  const unreadCount = messages.filter((m) => !m.isRead).length;
  const activeTabMeta = NAV_TABS.find((t) => t.key === activeTab) ?? NAV_TABS[0]!;

  const moveButtons = (collection: string, ids: string[], index: number, label: string) => (
    <>
      <Button
        variant="outline"
        size="icon-sm"
        aria-label={`Move ${label} up`}
        disabled={isBusy || index === 0}
        onClick={() => handleMoveItem(collection, ids, index, -1)}
      >
        <ArrowUp />
      </Button>
      <Button
        variant="outline"
        size="icon-sm"
        aria-label={`Move ${label} down`}
        disabled={isBusy || index === ids.length - 1}
        onClick={() => handleMoveItem(collection, ids, index, 1)}
      >
        <ArrowDown />
      </Button>
    </>
  );

  const publishToggle = (entity: string, id: string, status: PublicationStatus) => (
    <Button
      variant="outline"
      size="sm"
      disabled={isBusy}
      onClick={() =>
        handleUpdateEntity(entity, id, {
          status: status === 'published' ? 'draft' : 'published',
        })
      }
    >
      {status === 'published' ? <EyeOff /> : <Eye />}
      {status === 'published' ? 'Set Draft' : 'Publish'}
    </Button>
  );

  const submitButton = (label: string, icon: LucideIcon = Plus) => {
    const Icon = isBusy ? LoaderCircle : icon;
    return (
      <Button type="submit" disabled={isBusy} className="w-full sm:w-auto">
        <Icon className={cn(isBusy && 'animate-spin')} />
        {label}
      </Button>
    );
  };

  const sidebarBrand = (
    <div className="flex items-center gap-3">
      <div className="admin-icon-box size-11 shrink-0 overflow-hidden rounded-xl p-0.5">
        <img
          src={data.profile.avatarUrl}
          alt=""
          width={40}
          height={40}
          className="size-10 rounded-[10px] bg-onyx object-cover"
        />
      </div>
      <div className="min-w-0">
        <p className="admin-text-gradient text-[15px] font-semibold leading-tight">
          Tamjid CMS V2
        </p>
        <p className="truncate text-xs text-muted-foreground">{data.profile.fullName}</p>
      </div>
    </div>
  );

  const sidebarFooter = (
    <Button variant="destructive" className="w-full" onClick={handleLogout}>
      <LogOut />
      Sign Out
    </Button>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[272px_1fr]" data-admin-dashboard>
      {/* Desktop side panel */}
      <aside className="sticky top-0 hidden h-screen flex-col gap-6 border-r border-border bg-sidebar p-5 lg:flex">
        {sidebarBrand}
        <Separator />
        <div className="admin-scrollbar -mx-2 flex-1 overflow-y-auto px-2">
          <AdminNav activeTab={activeTab} unreadCount={unreadCount} onSelect={selectTab} />
        </div>
        {sidebarFooter}
      </aside>

      <div className="flex min-w-0 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Open navigation menu"
                >
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0">
                <SheetHeader className="border-b border-border p-5 pr-12">
                  <SheetTitle className="sr-only">Admin navigation</SheetTitle>
                  <SheetDescription className="sr-only">
                    Switch between Admin CMS sections
                  </SheetDescription>
                  {sidebarBrand}
                </SheetHeader>
                <div className="admin-scrollbar flex-1 overflow-y-auto px-3">
                  <AdminNav
                    activeTab={activeTab}
                    unreadCount={unreadCount}
                    onSelect={selectTab}
                  />
                </div>
                <div className="border-t border-border p-4">{sidebarFooter}</div>
              </SheetContent>
            </Sheet>

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-lg font-semibold text-foreground sm:text-xl">
                {activeTabMeta.label}
              </h1>
              <p className="hidden truncate text-xs text-muted-foreground sm:block">
                {activeTabMeta.description}
              </p>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <Button
                variant="ghost"
                size="icon"
                aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                onClick={toggleTheme}
              >
                {theme === 'dark' ? <Sun /> : <Moon />}
              </Button>
              <Button variant="outline" size="icon" className="sm:w-auto sm:px-3" asChild>
                <a href="/" target="_blank" rel="noreferrer">
                  <ExternalLink />
                  <span className="sr-only sm:not-sr-only">View Public Site</span>
                </a>
              </Button>
              <Button
                size="icon"
                className="sm:w-auto sm:px-3"
                disabled={isBusy}
                onClick={handleSeedDatabase}
              >
                <RefreshCw className={cn(isBusy && 'animate-spin')} />
                <span className="sr-only sm:not-sr-only">Sync V1 Seed Data</span>
              </Button>
            </div>
          </div>
        </header>

        <main className="admin-main mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {statusBanner && (
            <Alert
              variant={statusBanner.type === 'success' ? 'success' : 'destructive'}
              role="status"
              className="mb-6 pr-12"
            >
              {statusBanner.type === 'success' ? <CircleCheck /> : <CircleAlert />}
              <AlertDescription>{statusBanner.text}</AlertDescription>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => setStatusBanner(null)}
                className="absolute top-2.5 right-2.5 inline-flex size-7 cursor-pointer items-center justify-center rounded-md opacity-70 transition-opacity hover:opacity-100"
              >
                <X className="size-4" />
              </button>
            </Alert>
          )}

          <div className="flex flex-col gap-6">
            {activeTab === 'dashboard' && (
              <>
                <section
                  aria-label="Content statistics"
                  className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4"
                >
                  {(
                    [
                      { label: 'Projects', value: data.projects.length, icon: FolderKanban, tab: 'projects' },
                      { label: 'Services', value: data.services.length, icon: Sparkles, tab: 'about' },
                      { label: 'Skills', value: data.skills.length, icon: GraduationCap, tab: 'resume' },
                      { label: 'Testimonials', value: data.testimonials.length, icon: Sparkles, tab: 'about' },
                      { label: 'Blog Posts', value: data.blogPosts.length, icon: Newspaper, tab: 'blog' },
                      { label: 'Unread Messages', value: unreadCount, icon: Mail, tab: 'messages' },
                      { label: 'Media Assets', value: mediaAssets.length, icon: Images, tab: 'media' },
                    ] as Array<{ label: string; value: number; icon: LucideIcon; tab: AdminTabKey }>
                  ).map((stat) => {
                    const Icon = stat.icon;
                    return (
                      <div
                        key={stat.label}
                        className="admin-gradient-card flex flex-col gap-3 rounded-2xl p-4 sm:p-5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                            {stat.label}
                          </span>
                          <span className="admin-icon-box inline-flex size-8 items-center justify-center rounded-lg">
                            <Icon className="size-4" aria-hidden="true" />
                          </span>
                        </div>
                        <span className="text-2xl font-semibold text-primary sm:text-3xl">
                          {stat.value}
                        </span>
                        <button
                          type="button"
                          onClick={() => selectTab(stat.tab)}
                          className="w-fit cursor-pointer text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
                        >
                          Manage →
                        </button>
                      </div>
                    );
                  })}
                </section>

                <Card>
                  <CardHeader>
                    <div>
                      <CardTitle>Latest messages</CardTitle>
                      <CardDescription className="mt-2">
                        The most recent contact form submissions.
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {messages.length === 0 ? (
                      <EmptyState>No messages yet.</EmptyState>
                    ) : (
                      <ItemList>
                        {messages.slice(0, 3).map((msg) => (
                          <ItemRow
                            key={msg.id}
                            highlighted={!msg.isRead}
                            title={msg.fullname}
                            meta={`${msg.email} · ${formatDate(msg.createdAt)}`}
                            badges={!msg.isRead ? <Badge>Unread</Badge> : null}
                          >
                            <p className="mt-1.5 line-clamp-2 text-sm text-light-gray">
                              {msg.message}
                            </p>
                          </ItemRow>
                        ))}
                      </ItemList>
                    )}
                  </CardContent>
                </Card>
              </>
            )}

            {activeTab === 'profile' && (
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Profile &amp; Section Details</CardTitle>
                    <CardDescription className="mt-2">
                      Shown in the portfolio sidebar and About section.
                    </CardDescription>
                  </div>
                </CardHeader>
                <form onSubmit={handleSaveProfile} className="flex flex-col gap-6">
                  <CardContent className="flex flex-col gap-5">
                    <FormGrid>
                      <TextField
                        label="Full Name"
                        value={profileForm.fullName}
                        onValueChange={(v) => setProfileForm({ ...profileForm, fullName: v })}
                      />
                      <TextField
                        label="Professional Title"
                        value={profileForm.professionalTitle}
                        onValueChange={(v) =>
                          setProfileForm({ ...profileForm, professionalTitle: v })
                        }
                      />
                      <TextField
                        label="Email"
                        type="email"
                        value={profileForm.email}
                        onValueChange={(v) => setProfileForm({ ...profileForm, email: v })}
                      />
                      <TextField
                        label="Phone"
                        value={profileForm.phone}
                        onValueChange={(v) => setProfileForm({ ...profileForm, phone: v })}
                      />
                      <TextField
                        label="Location"
                        value={profileForm.location}
                        onValueChange={(v) => setProfileForm({ ...profileForm, location: v })}
                      />
                      <TextField
                        label="Avatar URL"
                        value={profileForm.avatarUrl}
                        onValueChange={(v) => setProfileForm({ ...profileForm, avatarUrl: v })}
                      />
                    </FormGrid>
                    <TextAreaField
                      label="About Biography Paragraphs"
                      hint="Separate paragraphs with a blank line."
                      className="min-h-40"
                      value={aboutParagraphsText}
                      onValueChange={setAboutParagraphsText}
                    />
                  </CardContent>
                  <CardFooter className="justify-end">
                    {submitButton('Save Profile Changes', Save)}
                  </CardFooter>
                </form>
              </Card>
            )}

            {activeTab === 'projects' && (
              <>
                <Card>
                  <CardHeader>
                    <div>
                      <CardTitle>Add New Project</CardTitle>
                      <CardDescription className="mt-2">
                        New projects are appended to the end of the portfolio grid.
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <form
                    className="flex flex-col gap-6"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleCreateEntity('projects', {
                        ...newProject,
                        thumbnailAlt: newProject.thumbnailAlt || newProject.title,
                        displayOrder: data.projects.length + 1,
                      });
                    }}
                  >
                    <CardContent>
                      <FormGrid>
                        <TextField
                          label="Project Title"
                          placeholder="Project Title"
                          required
                          value={newProject.title}
                          onValueChange={(v) => setNewProject({ ...newProject, title: v })}
                        />
                        <TextField
                          label="Slug"
                          placeholder="project-slug"
                          required
                          value={newProject.slug}
                          onValueChange={(v) => setNewProject({ ...newProject, slug: v })}
                        />
                        <TextField
                          label="Category"
                          value={newProject.category}
                          onValueChange={(v) =>
                            setNewProject({
                              ...newProject,
                              category: v,
                              filterCategory: v.toLowerCase(),
                            })
                          }
                        />
                        <TextField
                          label="Thumbnail URL"
                          value={newProject.thumbnailUrl}
                          onValueChange={(v) => setNewProject({ ...newProject, thumbnailUrl: v })}
                        />
                        <TextField
                          label="Live URL"
                          value={newProject.liveUrl}
                          onValueChange={(v) => setNewProject({ ...newProject, liveUrl: v })}
                        />
                        <SelectField
                          label="Status"
                          value={newProject.status}
                          options={PUBLICATION_STATUS_OPTIONS}
                          onValueChange={(v) => setNewProject({ ...newProject, status: v })}
                        />
                      </FormGrid>
                    </CardContent>
                    <CardFooter className="justify-end">{submitButton('Create Project')}</CardFooter>
                  </form>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Existing Projects ({data.projects.length})</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {data.projects.length === 0 ? (
                      <EmptyState>No projects yet.</EmptyState>
                    ) : (
                      <ItemList>
                        {data.projects.map((project, index) => (
                          <ItemRow
                            key={project.id}
                            title={project.title}
                            meta={project.category}
                            badges={<StatusBadge status={project.status} />}
                            media={
                              <img
                                src={project.thumbnailUrl}
                                alt=""
                                width={56}
                                height={40}
                                loading="lazy"
                                className="h-10 w-14 shrink-0 rounded-md border border-border object-cover"
                              />
                            }
                            actions={
                              <>
                                {moveButtons(
                                  'projects',
                                  data.projects.map((p) => p.id),
                                  index,
                                  project.title
                                )}
                                {publishToggle('projects', project.id, project.status)}
                                <ConfirmDeleteButton
                                  itemLabel={project.title}
                                  disabled={isBusy}
                                  onConfirm={() => handleDeleteEntity('projects', project.id)}
                                />
                              </>
                            }
                          />
                        ))}
                      </ItemList>
                    )}
                  </CardContent>
                </Card>
              </>
            )}

            {activeTab === 'resume' && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>Skills ({data.skills.length})</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-6">
                    <form
                      className="flex flex-col gap-4"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void handleCreateEntity('skills', {
                          ...newSkill,
                          displayOrder: data.skills.length + 1,
                          visible: true,
                        });
                      }}
                    >
                      <FormGrid>
                        <TextField
                          label="Skill Name"
                          placeholder="e.g. TypeScript"
                          required
                          value={newSkill.name}
                          onValueChange={(v) => setNewSkill({ ...newSkill, name: v })}
                        />
                        <TextField
                          label="Category"
                          value={newSkill.category}
                          onValueChange={(v) => setNewSkill({ ...newSkill, category: v })}
                        />
                        <TextField
                          label="Proficiency (%)"
                          type="number"
                          min={0}
                          max={100}
                          value={newSkill.percentageValue}
                          onValueChange={(v) =>
                            setNewSkill({
                              ...newSkill,
                              percentageValue: Number(v),
                              percentageLabel: `${v}%`,
                            })
                          }
                        />
                      </FormGrid>
                      <div className="flex justify-end">{submitButton('Add Skill')}</div>
                    </form>
                    <Separator />
                    <ItemList>
                      {data.skills.map((skill, index) => (
                        <ItemRow
                          key={skill.id}
                          title={skill.name}
                          meta={`${skill.category} · label ${skill.percentageLabel} · bar ${skill.percentageValue}%`}
                          actions={
                            <>
                              {moveButtons(
                                'skills',
                                data.skills.map((s) => s.id),
                                index,
                                skill.name
                              )}
                              <ConfirmDeleteButton
                                itemLabel={skill.name}
                                disabled={isBusy}
                                onConfirm={() => handleDeleteEntity('skills', skill.id)}
                              />
                            </>
                          }
                        >
                          <div className="mt-2 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-onyx">
                            <div
                              className="h-full rounded-full bg-[image:var(--text-gradient-yellow)]"
                              style={{ width: `${Math.min(100, Math.max(0, skill.percentageValue))}%` }}
                            />
                          </div>
                        </ItemRow>
                      ))}
                    </ItemList>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Education ({data.education.length})</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-6">
                      <form
                        className="flex flex-col gap-4"
                        onSubmit={(e) => {
                          e.preventDefault();
                          void handleCreateEntity('education', {
                            ...newEdu,
                            displayOrder: data.education.length + 1,
                            visible: true,
                          });
                        }}
                      >
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <TextField
                            label="Institution"
                            value={newEdu.institution}
                            onValueChange={(v) => setNewEdu({ ...newEdu, institution: v })}
                          />
                          <TextField
                            label="Date Range"
                            placeholder="2021 — 2026"
                            value={newEdu.dateRange}
                            onValueChange={(v) => setNewEdu({ ...newEdu, dateRange: v })}
                          />
                        </div>
                        <TextAreaField
                          label="Description"
                          value={newEdu.description}
                          onValueChange={(v) => setNewEdu({ ...newEdu, description: v })}
                        />
                        <div className="flex justify-end">{submitButton('Add Education')}</div>
                      </form>
                      <Separator />
                      <ItemList>
                        {data.education.map((edu, index) => (
                          <ItemRow
                            key={edu.id}
                            title={edu.institution || <em className="text-muted-foreground">Empty timeline row</em>}
                            meta={edu.dateRange || '—'}
                            actions={
                              <ConfirmDeleteButton
                                itemLabel={edu.institution || `Education row ${index + 1}`}
                                disabled={isBusy}
                                onConfirm={() => handleDeleteEntity('education', edu.id)}
                              />
                            }
                          />
                        ))}
                      </ItemList>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Experience ({data.experience.length})</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-6">
                      <form
                        className="flex flex-col gap-4"
                        onSubmit={(e) => {
                          e.preventDefault();
                          void handleCreateEntity('experience', {
                            ...newExp,
                            displayOrder: data.experience.length + 1,
                            visible: true,
                          });
                        }}
                      >
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <TextField
                            label="Position"
                            required
                            value={newExp.position}
                            onValueChange={(v) => setNewExp({ ...newExp, position: v })}
                          />
                          <TextField
                            label="Date Range"
                            value={newExp.dateRange}
                            onValueChange={(v) => setNewExp({ ...newExp, dateRange: v })}
                          />
                        </div>
                        <TextAreaField
                          label="Description"
                          value={newExp.description}
                          onValueChange={(v) => setNewExp({ ...newExp, description: v })}
                        />
                        <div className="flex justify-end">{submitButton('Add Experience')}</div>
                      </form>
                      <Separator />
                      <ItemList>
                        {data.experience.map((exp) => (
                          <ItemRow
                            key={exp.id}
                            title={exp.position}
                            meta={exp.dateRange || '—'}
                            actions={
                              <ConfirmDeleteButton
                                itemLabel={exp.position}
                                disabled={isBusy}
                                onConfirm={() => handleDeleteEntity('experience', exp.id)}
                              />
                            }
                          />
                        ))}
                      </ItemList>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Achievements ({data.achievements.length})</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-6">
                    <form
                      className="flex flex-col gap-4"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void handleCreateEntity('achievements', {
                          ...newAchievement,
                          displayOrder: data.achievements.length + 1,
                        });
                      }}
                    >
                      <FormGrid>
                        <TextField
                          label="Achievement Title"
                          required
                          value={newAchievement.title}
                          onValueChange={(v) => setNewAchievement({ ...newAchievement, title: v })}
                        />
                        <TextField
                          label="Issuer"
                          required
                          value={newAchievement.issuer}
                          onValueChange={(v) => setNewAchievement({ ...newAchievement, issuer: v })}
                        />
                        <TextField
                          label="Year / Date"
                          required
                          value={newAchievement.dateDisplay}
                          onValueChange={(v) =>
                            setNewAchievement({ ...newAchievement, dateDisplay: v })
                          }
                        />
                      </FormGrid>
                      <div className="flex justify-end">{submitButton('Add Achievement')}</div>
                    </form>
                    {data.achievements.length > 0 && (
                      <>
                        <Separator />
                        <ItemList>
                          {data.achievements.map((item) => (
                            <ItemRow
                              key={item.id}
                              title={item.title}
                              meta={`${item.issuer} · ${item.dateDisplay}`}
                              badges={<StatusBadge status={item.status} />}
                              actions={
                                <>
                                  {publishToggle('achievements', item.id, item.status)}
                                  <ConfirmDeleteButton
                                    itemLabel={item.title}
                                    disabled={isBusy}
                                    onConfirm={() => handleDeleteEntity('achievements', item.id)}
                                  />
                                </>
                              }
                            />
                          ))}
                        </ItemList>
                      </>
                    )}
                  </CardContent>
                </Card>
              </>
            )}

            {activeTab === 'about' && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>Services ({data.services.length})</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-6">
                    <form
                      className="flex flex-col gap-4"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void handleCreateEntity('services', {
                          ...newService,
                          displayOrder: data.services.length + 1,
                          visible: true,
                        });
                      }}
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <TextField
                          label="Service Title"
                          required
                          value={newService.title}
                          onValueChange={(v) => setNewService({ ...newService, title: v })}
                        />
                        <TextField
                          label="Icon URL"
                          value={newService.iconUrl}
                          onValueChange={(v) => setNewService({ ...newService, iconUrl: v })}
                        />
                      </div>
                      <TextAreaField
                        label="Service Description"
                        required
                        value={newService.description}
                        onValueChange={(v) => setNewService({ ...newService, description: v })}
                      />
                      <div className="flex justify-end">{submitButton('Add Service')}</div>
                    </form>
                    <Separator />
                    <ItemList>
                      {data.services.map((service, index) => (
                        <ItemRow
                          key={service.id}
                          title={service.title}
                          media={
                            <span className="admin-icon-box inline-flex size-10 shrink-0 items-center justify-center rounded-lg p-2">
                              <img src={service.iconUrl} alt="" width={24} height={24} className="size-6 object-contain" />
                            </span>
                          }
                          actions={
                            <>
                              {moveButtons(
                                'services',
                                data.services.map((s) => s.id),
                                index,
                                service.title
                              )}
                              <ConfirmDeleteButton
                                itemLabel={service.title}
                                disabled={isBusy}
                                onConfirm={() => handleDeleteEntity('services', service.id)}
                              />
                            </>
                          }
                        >
                          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                            {service.description}
                          </p>
                        </ItemRow>
                      ))}
                    </ItemList>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div>
                      <CardTitle>Testimonials ({data.testimonials.length})</CardTitle>
                      <CardDescription className="mt-2">
                        {data.clients.length} client logos are displayed below testimonials.
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-6">
                    <form
                      className="flex flex-col gap-4"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void handleCreateEntity('testimonials', {
                          ...newTestimonial,
                          avatarAlt: newTestimonial.avatarAlt || newTestimonial.clientName,
                          displayOrder: data.testimonials.length + 1,
                        });
                      }}
                    >
                      <FormGrid>
                        <TextField
                          label="Client Name"
                          required
                          value={newTestimonial.clientName}
                          onValueChange={(v) =>
                            setNewTestimonial({ ...newTestimonial, clientName: v })
                          }
                        />
                        <TextField
                          label="Avatar URL"
                          value={newTestimonial.avatarUrl}
                          onValueChange={(v) =>
                            setNewTestimonial({ ...newTestimonial, avatarUrl: v })
                          }
                        />
                        <SelectField
                          label="Status"
                          value={newTestimonial.status}
                          options={PUBLICATION_STATUS_OPTIONS}
                          onValueChange={(v) => setNewTestimonial({ ...newTestimonial, status: v })}
                        />
                      </FormGrid>
                      <TextAreaField
                        label="Testimonial Quote"
                        required
                        value={newTestimonial.text}
                        onValueChange={(v) => setNewTestimonial({ ...newTestimonial, text: v })}
                      />
                      <div className="flex justify-end">{submitButton('Add Testimonial')}</div>
                    </form>
                    <Separator />
                    <ItemList>
                      {data.testimonials.map((item, index) => (
                        <ItemRow
                          key={item.id}
                          title={item.clientName}
                          meta={item.dateDisplay}
                          badges={<StatusBadge status={item.status} />}
                          media={
                            <img
                              src={item.avatarUrl}
                              alt=""
                              width={40}
                              height={40}
                              loading="lazy"
                              className="size-10 shrink-0 rounded-xl bg-onyx object-cover"
                            />
                          }
                          actions={
                            <>
                              {moveButtons(
                                'testimonials',
                                data.testimonials.map((t) => t.id),
                                index,
                                item.clientName
                              )}
                              {publishToggle('testimonials', item.id, item.status)}
                              <ConfirmDeleteButton
                                itemLabel={item.clientName}
                                disabled={isBusy}
                                onConfirm={() => handleDeleteEntity('testimonials', item.id)}
                              />
                            </>
                          }
                        >
                          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{item.text}</p>
                        </ItemRow>
                      ))}
                    </ItemList>
                  </CardContent>
                </Card>
              </>
            )}

            {activeTab === 'blog' && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>New Blog Post</CardTitle>
                  </CardHeader>
                  <form
                    className="flex flex-col gap-6"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleCreateEntity('blogPosts', {
                        ...newBlog,
                        displayOrder: data.blogPosts.length + 1,
                      });
                    }}
                  >
                    <CardContent className="flex flex-col gap-4">
                      <FormGrid>
                        <TextField
                          label="Post Title"
                          required
                          value={newBlog.title}
                          onValueChange={(v) => setNewBlog({ ...newBlog, title: v })}
                        />
                        <TextField
                          label="Slug"
                          placeholder="post-slug"
                          required
                          value={newBlog.slug}
                          onValueChange={(v) => setNewBlog({ ...newBlog, slug: v })}
                        />
                        <TextField
                          label="Category"
                          value={newBlog.category}
                          onValueChange={(v) => setNewBlog({ ...newBlog, category: v })}
                        />
                        <TextField
                          label="Banner URL"
                          value={newBlog.bannerUrl}
                          onValueChange={(v) => setNewBlog({ ...newBlog, bannerUrl: v })}
                        />
                        <TextField
                          label="External URL"
                          value={newBlog.externalUrl}
                          onValueChange={(v) => setNewBlog({ ...newBlog, externalUrl: v })}
                        />
                        <SelectField
                          label="Status"
                          value={newBlog.status}
                          options={PUBLICATION_STATUS_OPTIONS}
                          onValueChange={(v) => setNewBlog({ ...newBlog, status: v })}
                        />
                      </FormGrid>
                      <TextAreaField
                        label="Excerpt"
                        required
                        value={newBlog.excerpt}
                        onValueChange={(v) => setNewBlog({ ...newBlog, excerpt: v })}
                      />
                    </CardContent>
                    <CardFooter className="justify-end">{submitButton('Add Blog Post')}</CardFooter>
                  </form>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Blog Posts ({data.blogPosts.length})</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {data.blogPosts.length === 0 ? (
                      <EmptyState>No blog posts yet.</EmptyState>
                    ) : (
                      <ItemList>
                        {data.blogPosts.map((post, index) => (
                          <ItemRow
                            key={post.id}
                            title={post.title}
                            meta={`${post.category} · ${post.publishedDateDisplay}`}
                            badges={<StatusBadge status={post.status} />}
                            media={
                              <img
                                src={post.bannerUrl}
                                alt=""
                                width={56}
                                height={40}
                                loading="lazy"
                                className="h-10 w-14 shrink-0 rounded-md border border-border object-cover"
                              />
                            }
                            actions={
                              <>
                                {moveButtons(
                                  'blogPosts',
                                  data.blogPosts.map((p) => p.id),
                                  index,
                                  post.title
                                )}
                                {publishToggle('blogPosts', post.id, post.status)}
                                <ConfirmDeleteButton
                                  itemLabel={post.title}
                                  disabled={isBusy}
                                  onConfirm={() => handleDeleteEntity('blogPosts', post.id)}
                                />
                              </>
                            }
                          />
                        ))}
                      </ItemList>
                    )}
                  </CardContent>
                </Card>
              </>
            )}

            {activeTab === 'navigation' && (
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <Card>
                  <CardHeader>
                    <div>
                      <CardTitle>Navigation Items ({data.navigationItems.length})</CardTitle>
                      <CardDescription className="mt-2">
                        Order of the tabs in the portfolio navbar.
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ItemList>
                      {data.navigationItems.map((item, index) => (
                        <ItemRow
                          key={item.id}
                          title={item.label}
                          meta={`/${item.slug}`}
                          badges={
                            <>
                              {item.isDefault ? <Badge>Default</Badge> : null}
                              {!item.visible ? <Badge variant="secondary">Hidden</Badge> : null}
                            </>
                          }
                          actions={moveButtons(
                            'navigationItems',
                            data.navigationItems.map((n) => n.id),
                            index,
                            item.label
                          )}
                        />
                      ))}
                    </ItemList>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Social Links ({data.socialLinks.length})</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-6">
                    <form
                      className="flex flex-col gap-4"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void handleCreateEntity('socialLinks', {
                          ...newSocial,
                          displayOrder: data.socialLinks.length + 1,
                          visible: true,
                        });
                      }}
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <TextField
                          label="Platform Name"
                          required
                          value={newSocial.platform}
                          onValueChange={(v) => setNewSocial({ ...newSocial, platform: v })}
                        />
                        <TextField
                          label="URL"
                          placeholder="https://..."
                          required
                          value={newSocial.url}
                          onValueChange={(v) => setNewSocial({ ...newSocial, url: v })}
                        />
                      </div>
                      <div className="flex justify-end">{submitButton('Add Social Link')}</div>
                    </form>
                    <Separator />
                    <ItemList>
                      {data.socialLinks.map((link) => (
                        <ItemRow
                          key={link.id}
                          title={link.platform}
                          meta={<span className="break-all">{link.url}</span>}
                          actions={
                            <ConfirmDeleteButton
                              itemLabel={link.platform}
                              disabled={isBusy}
                              onConfirm={() => handleDeleteEntity('socialLinks', link.id)}
                            />
                          }
                        />
                      ))}
                    </ItemList>
                  </CardContent>
                </Card>
              </div>
            )}

            {activeTab === 'media' && (
              <>
                <Card>
                  <CardHeader>
                    <div>
                      <CardTitle>Register Media Asset</CardTitle>
                      <CardDescription className="mt-2">
                        Add an uploaded Cloudinary asset to the reference-checked library.
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <form onSubmit={handleRegisterMediaAsset} className="flex flex-col gap-6">
                    <CardContent>
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <TextField
                          label="Public ID"
                          placeholder="portfolio/projects/..."
                          required
                          value={newMedia.publicId}
                          onValueChange={(v) => setNewMedia({ ...newMedia, publicId: v })}
                        />
                        <TextField
                          label="Secure Cloudinary URL"
                          placeholder="https://res.cloudinary.com/..."
                          required
                          value={newMedia.secureUrl}
                          onValueChange={(v) => setNewMedia({ ...newMedia, secureUrl: v })}
                        />
                        <TextField
                          label="Alt Text"
                          value={newMedia.altText}
                          onValueChange={(v) => setNewMedia({ ...newMedia, altText: v })}
                        />
                        <TextField
                          label="Folder"
                          value={newMedia.folder}
                          onValueChange={(v) => setNewMedia({ ...newMedia, folder: v })}
                        />
                      </div>
                    </CardContent>
                    <CardFooter className="justify-end">
                      {submitButton('Register Media Asset')}
                    </CardFooter>
                  </form>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Cloudinary Media Library ({mediaAssets.length})</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {mediaAssets.length === 0 ? (
                      <EmptyState>No media assets registered yet.</EmptyState>
                    ) : (
                      <ItemList>
                        {mediaAssets.map((asset) => {
                          const inUse = asset.referencedBy.length > 0;
                          return (
                            <ItemRow
                              key={asset.id}
                              title={<span className="break-all">{asset.publicId}</span>}
                              meta={`${asset.format.toUpperCase()} · ${formatBytes(asset.bytes)}`}
                              badges={
                                inUse ? (
                                  <Badge title={asset.referencedBy.join(', ')}>
                                    In Use: {asset.referencedBy.join(', ')}
                                  </Badge>
                                ) : (
                                  <Badge variant="secondary">Unused</Badge>
                                )
                              }
                              media={
                                <img
                                  src={asset.secureUrl}
                                  alt={asset.altText}
                                  width={48}
                                  height={48}
                                  loading="lazy"
                                  className="size-12 shrink-0 rounded-md border border-border bg-onyx object-cover"
                                />
                              }
                              actions={
                                <ConfirmDeleteButton
                                  itemLabel={asset.publicId}
                                  buttonLabel="Delete Asset"
                                  disabled={isBusy}
                                  description={
                                    inUse
                                      ? 'This asset is still referenced by portfolio content, so the server will block deletion until those references are removed.'
                                      : undefined
                                  }
                                  onConfirm={() => handleDeleteMediaAsset(asset.publicId)}
                                />
                              }
                            />
                          );
                        })}
                      </ItemList>
                    )}
                  </CardContent>
                </Card>
              </>
            )}

            {activeTab === 'messages' && (
              <Card>
                <CardHeader>
                  <CardTitle>Contact Form Submissions ({messages.length})</CardTitle>
                  {unreadCount > 0 ? (
                    <CardAction>
                      <Badge>{unreadCount} unread</Badge>
                    </CardAction>
                  ) : null}
                </CardHeader>
                <CardContent>
                  {messages.length === 0 ? (
                    <EmptyState>Your inbox is empty.</EmptyState>
                  ) : (
                    <ItemList>
                      {messages.map((msg) => (
                        <ItemRow
                          key={msg.id}
                          highlighted={!msg.isRead}
                          title={msg.fullname}
                          meta={
                            <>
                              <a
                                href={`mailto:${msg.email}`}
                                className="text-light-gray underline-offset-2 hover:text-primary hover:underline"
                              >
                                {msg.email}
                              </a>
                              {' · '}
                              {formatDate(msg.createdAt)}
                            </>
                          }
                          badges={!msg.isRead ? <Badge>Unread</Badge> : null}
                          actions={
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={isBusy}
                                onClick={() => handleToggleMessageRead(msg.id, !msg.isRead)}
                              >
                                {msg.isRead ? <Mail /> : <MailOpen />}
                                {msg.isRead ? 'Mark Unread' : 'Mark Read'}
                              </Button>
                              <ConfirmDeleteButton
                                itemLabel={`message from ${msg.fullname}`}
                                disabled={isBusy}
                                onConfirm={() => handleDeleteMessage(msg.id)}
                              />
                            </>
                          }
                        >
                          <p className="mt-2 text-sm whitespace-pre-line text-light-gray">
                            {msg.message}
                          </p>
                        </ItemRow>
                      ))}
                    </ItemList>
                  )}
                </CardContent>
              </Card>
            )}

            {activeTab === 'settings' && (
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Site Settings, SEO, Theme &amp; 3D Motion</CardTitle>
                    <CardDescription className="mt-2">
                      Changes revalidate the public portfolio cache immediately.
                    </CardDescription>
                  </div>
                </CardHeader>
                <form onSubmit={handleSaveSettings} className="flex flex-col gap-6">
                  <CardContent className="flex flex-col gap-5">
                    <FormGrid>
                      <TextField
                        label="Site Title"
                        containerClassName="sm:col-span-2 xl:col-span-3"
                        value={settingsForm.siteTitle}
                        onValueChange={(v) => setSettingsForm({ ...settingsForm, siteTitle: v })}
                      />
                      <SelectField
                        label="Default Theme"
                        value={settingsForm.defaultTheme}
                        options={[
                          { value: 'dark', label: 'Dark (Original Default)' },
                          { value: 'light', label: 'Light' },
                        ]}
                        onValueChange={(v) => setSettingsForm({ ...settingsForm, defaultTheme: v })}
                      />
                      <SelectField
                        label="Visitor Theme Toggle"
                        value={settingsForm.enableThemeToggle ? 'on' : 'off'}
                        options={[
                          { value: 'on', label: 'Enabled' },
                          { value: 'off', label: 'Disabled' },
                        ]}
                        onValueChange={(v) =>
                          setSettingsForm({ ...settingsForm, enableThemeToggle: v === 'on' })
                        }
                      />
                      <SelectField
                        label="3D Ambient Backdrop"
                        value={settingsForm.enableThreeD ? 'on' : 'off'}
                        options={[
                          { value: 'on', label: 'Enabled' },
                          { value: 'off', label: 'Disabled' },
                        ]}
                        onValueChange={(v) =>
                          setSettingsForm({ ...settingsForm, enableThreeD: v === 'on' })
                        }
                      />
                    </FormGrid>
                    <TextAreaField
                      label="Site Description"
                      value={settingsForm.siteDescription}
                      onValueChange={(v) => setSettingsForm({ ...settingsForm, siteDescription: v })}
                    />
                    <TextField
                      label="SEO Keywords"
                      hint="Comma-separated list."
                      value={seoKeywordsText}
                      onValueChange={setSeoKeywordsText}
                    />
                  </CardContent>
                  <CardFooter className="justify-end">
                    {submitButton('Save Site Settings', Save)}
                  </CardFooter>
                </form>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
