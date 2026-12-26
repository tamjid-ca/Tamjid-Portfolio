import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminRootLayout from '@/app/admin/layout';
import {
  DELETE as deletePortfolioItem,
  GET as getAdminPortfolio,
  PATCH as patchPortfolioReorder,
  POST as postPortfolioItem,
  PUT as putPortfolioItem,
} from '@/app/api/admin/portfolio/route';
import {
  DELETE as deleteAdminMessage,
  GET as getAdminMessages,
  PATCH as patchAdminMessage,
} from '@/app/api/admin/messages/route';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';
import { AdminLoginForm } from '@/components/admin/AdminLoginForm';
import { CloudinaryMediaLibraryPanel } from '@/components/admin/CloudinaryMediaPicker';
import { UnauthorizedAdminError } from '@/lib/auth/request-guard';
import { V1_PORTFOLIO_SEED_DATA } from '@/seed/v1-portfolio-data';
import { adminAuthService } from '@/services/auth-service';
import { contactService } from '@/services/contact-service';
import { cloudinaryMediaService } from '@/services/media-service';
import { portfolioService } from '@/services/portfolio-service';
import type { PortfolioDataDTO } from '@/types/portfolio';

const MOCK_ADMIN_SESSION = {
  sessionId: 'sess-123',
  userId: 'user-123',
  email: 'admin@tamjid.dev',
  role: 'admin' as const,
  exp: Date.now() + 3600_000,
};

function cloneSeed(): PortfolioDataDTO {
  return JSON.parse(JSON.stringify(V1_PORTFOLIO_SEED_DATA)) as PortfolioDataDTO;
}

describe('Phase 6 — Admin CMS API & Responsive shadcn/ui', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');

    if (typeof HTMLElement !== 'undefined') {
      if (!HTMLElement.prototype.hasPointerCapture) {
        HTMLElement.prototype.hasPointerCapture = () => false;
      }
      if (!HTMLElement.prototype.releasePointerCapture) {
        HTMLElement.prototype.releasePointerCapture = () => {};
      }
      if (!HTMLElement.prototype.scrollIntoView) {
        HTMLElement.prototype.scrollIntoView = () => {};
      }
    }
  });

  it('rejects unauthenticated requests across /api/admin/portfolio and /api/admin/messages with 401', async () => {
    vi.spyOn(adminAuthService, 'requireAdminSession').mockRejectedValue(
      new UnauthorizedAdminError()
    );

    const getRes = await getAdminPortfolio(
      new Request('http://localhost:3000/api/admin/portfolio')
    );
    expect(getRes.status).toBe(401);

    const postRes = await postPortfolioItem(
      new Request('http://localhost:3000/api/admin/portfolio', {
        method: 'POST',
        body: JSON.stringify({ entity: 'projects', payload: {} }),
      })
    );
    expect(postRes.status).toBe(401);

    const msgRes = await getAdminMessages(
      new Request('http://localhost:3000/api/admin/messages')
    );
    expect(msgRes.status).toBe(401);
  });

  it('allows authenticated admin to fetch snapshot, update profile, create/update/reorder/delete collections', async () => {
    vi.spyOn(adminAuthService, 'requireAdminSession').mockResolvedValue(
      MOCK_ADMIN_SESSION
    );

    vi.spyOn(portfolioService, 'getAdminPortfolioData').mockResolvedValue(
      V1_PORTFOLIO_SEED_DATA
    );
    vi.spyOn(contactService, 'listMessages').mockResolvedValue([]);
    vi.spyOn(cloudinaryMediaService, 'listAssets').mockResolvedValue([]);

    const snapshotRes = await getAdminPortfolio(
      new Request('http://localhost:3000/api/admin/portfolio')
    );
    expect(snapshotRes.status).toBe(200);
    const snapshotBody = await snapshotRes.json();
    expect(snapshotBody.ok).toBe(true);
    expect(snapshotBody.data.profile.fullName).toBe('MD. Tamjid Hossain');

    // Update profile
    vi.spyOn(portfolioService, 'updateProfile').mockResolvedValue({
      ...V1_PORTFOLIO_SEED_DATA.profile,
      professionalTitle: 'Principal AI & Robotics Researcher',
    });

    const putRes = await putPortfolioItem(
      new Request('http://localhost:3000/api/admin/portfolio', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity: 'profile',
          payload: {
            ...V1_PORTFOLIO_SEED_DATA.profile,
            professionalTitle: 'Principal AI & Robotics Researcher',
          },
        }),
      })
    );
    expect(putRes.status).toBe(200);
    const putBody = await putRes.json();
    expect(putBody.item.professionalTitle).toBe(
      'Principal AI & Robotics Researcher'
    );

    // Create project
    const mockProject = {
      ...V1_PORTFOLIO_SEED_DATA.projects[0]!,
      id: 'proj-new',
      title: 'Autonomous Drone Swarm',
    };
    vi.spyOn(portfolioService, 'createProject').mockResolvedValue(mockProject);

    const createRes = await postPortfolioItem(
      new Request('http://localhost:3000/api/admin/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity: 'projects',
          payload: mockProject,
        }),
      })
    );
    expect(createRes.status).toBe(201);

    // Reorder projects
    vi.spyOn(portfolioService, 'reorderCollection').mockResolvedValue();
    const patchRes = await patchPortfolioReorder(
      new Request('http://localhost:3000/api/admin/portfolio', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reorder',
          collection: 'projects',
          orderedIds: ['proj-new', 'proj-1'],
        }),
      })
    );
    expect(patchRes.status).toBe(200);

    // Delete project
    vi.spyOn(portfolioService, 'deleteProject').mockResolvedValue(true);
    const deleteRes = await deletePortfolioItem(
      new Request('http://localhost:3000/api/admin/portfolio', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity: 'projects',
          id: 'proj-new',
        }),
      })
    );
    expect(deleteRes.status).toBe(200);
  });

  it('supports listing, marking read/unread, and deleting contact messages via /api/admin/messages', async () => {
    vi.spyOn(adminAuthService, 'requireAdminSession').mockResolvedValue(
      MOCK_ADMIN_SESSION
    );

    const sampleMessage = {
      id: 'msg-1',
      fullname: 'Ada Lovelace',
      email: 'ada@analytical.engine',
      message: 'Interested in collaborating on robotics research.',
      isRead: false,
      createdAt: new Date().toISOString(),
    };

    vi.spyOn(contactService, 'listMessages').mockResolvedValue([sampleMessage]);
    const listRes = await getAdminMessages(
      new Request('http://localhost:3000/api/admin/messages')
    );
    expect(listRes.status).toBe(200);
    const listJson = await listRes.json();
    expect(listJson.messages).toHaveLength(1);

    vi.spyOn(contactService, 'markMessageReadState').mockResolvedValue({
      ...sampleMessage,
      isRead: true,
    });
    const patchRes = await patchAdminMessage(
      new Request('http://localhost:3000/api/admin/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: 'msg-1', isRead: true }),
      })
    );
    expect(patchRes.status).toBe(200);
    const patchJson = await patchRes.json();
    expect(patchJson.message.isRead).toBe(true);

    vi.spyOn(contactService, 'deleteMessage').mockResolvedValue(true);
    const delRes = await deleteAdminMessage(
      new Request('http://localhost:3000/api/admin/messages', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: 'msg-1' }),
      })
    );
    expect(delRes.status).toBe(200);
  });

  it('renders AdminLoginForm with shadcn Field primitives and submits credentials to /api/auth/login', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<AdminLoginForm />);

    // Validate inline FieldError on empty submit
    fireEvent.click(
      screen.getByRole('button', { name: /Sign In to Admin CMS/i })
    );
    expect(
      await screen.findByText(/Please enter a valid admin email address/i)
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Admin Email/i), {
      target: { value: 'admin@tamjid.dev' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'StrongSecret123!' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Sign In to Admin CMS/i })
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/auth/login',
        expect.objectContaining({ method: 'POST' })
      );
    });
  });

  it('renders AdminDashboardClient standalone and inside AdminRootLayout without double-nesting Toaster, and supports Sidebar, Menubar, Theme toggle, DatePickerField & Checkboxes', async () => {
    const { container, unmount } = render(
      <AdminDashboardClient
        initialData={cloneSeed()}
        initialMessages={[
          {
            id: 'msg-101',
            fullname: 'Alan Turing',
            email: 'alan@bletchley.uk',
            message: 'Hello Tamjid, great robotics portfolio!',
            isRead: false,
            createdAt: new Date().toISOString(),
          },
        ]}
        initialMediaAssets={[]}
      />
    );

    // Standalone renders single Toaster and main.admin-main landmark
    expect(container.querySelectorAll('[data-slot="toaster"]')).toHaveLength(1);
    const mainLandmark = container.querySelector('main.admin-main');
    expect(mainLandmark).not.toBeNull();
    expect(mainLandmark?.querySelector('main')).toBeNull();

    expect(
      screen.getByRole('heading', { name: /Overview/i })
    ).toBeInTheDocument();

    // Theme toggle works cleanly
    const themeBtn = screen.getByRole('button', {
      name: /Switch to light theme/i,
    });
    fireEvent.click(themeBtn);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    // Sidebar trigger collapses desktop sidebar
    const sidebarTrigger = screen.getByRole('button', {
      name: /Toggle sidebar/i,
    });
    expect(sidebarTrigger).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(sidebarTrigger);
    expect(sidebarTrigger).toHaveAttribute('aria-expanded', 'false');

    // Menubar switches sections cleanly
    const sectionsTrigger = screen.getByRole('menuitem', {
      name: /Sections/i,
    });
    fireEvent.click(sectionsTrigger);
    const profileMenuItem = screen.getByRole('menuitem', {
      name: /Profile & Hero/i,
    });
    fireEvent.click(profileMenuItem);
    expect(
      screen.getByRole('heading', { level: 1, name: /Profile & Hero/i })
    ).toBeInTheDocument();
    expect(
      screen.getAllByDisplayValue('MD. Tamjid Hossain')[0]
    ).toBeInTheDocument();

    // DatePickerField opens Calendar dialog for Birthday
    const birthdayTrigger = screen.getByLabelText(/Birthday \(ISO Date\)/i);
    expect(birthdayTrigger).toHaveTextContent('Mar 19, 2015 (2015-03-19)');
    fireEvent.click(birthdayTrigger);
    const calendarDialog = screen.getByRole('dialog', {
      name: /Birthday \(ISO Date\) calendar/i,
    });
    expect(calendarDialog).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('gridcell', { name: '2015-03-20' })
    );
    expect(screen.getByDisplayValue('March 20, 2015')).toBeInTheDocument();

    // Switch to Projects tab
    fireEvent.click(screen.getAllByRole('button', { name: /^Projects$/i })[0]!);
    expect(
      screen.getByRole('heading', { level: 1, name: /^Projects$/i })
    ).toBeInTheDocument();
    expect(container.innerHTML).not.toContain('/assets/images/project-1.jpg');
    expect(
      screen.getByRole('checkbox', { name: /Featured Project/i })
    ).toBeInTheDocument();

    // Switch to Cloudinary Media tab
    fireEvent.click(
      screen.getAllByRole('button', { name: /Cloudinary Media/i })[0]!
    );
    expect(
      screen.getByRole('heading', { level: 1, name: /Cloudinary Media/i })
    ).toBeInTheDocument();

    // Switch to Contact Inbox tab
    fireEvent.click(
      screen.getAllByRole('button', { name: /Contact Inbox/i })[0]!
    );
    expect(
      screen.getByRole('heading', { level: 1, name: /Contact Inbox/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Alan Turing/i)).toBeInTheDocument();

    // Switch to Site & Appearance tab and check Checkboxes
    fireEvent.click(
      screen.getAllByRole('button', { name: /Site & Appearance/i })[0]!
    );
    expect(
      screen.getByRole('heading', { level: 1, name: /Site & Appearance/i })
    ).toBeInTheDocument();
    const themeToggleCheckbox = screen.getByRole('checkbox', {
      name: /Enable Public Theme Toggle/i,
    });
    expect(themeToggleCheckbox).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(themeToggleCheckbox);
    expect(themeToggleCheckbox).toHaveAttribute('aria-checked', 'false');

    unmount();

    // Verify rendering inside AdminRootLayout produces ONLY ONE Toaster (no double-nesting)
    const { container: layoutContainer } = render(
      <AdminRootLayout>
        <AdminDashboardClient
          initialData={cloneSeed()}
          initialMessages={[]}
          initialMediaAssets={[]}
        />
      </AdminRootLayout>
    );
    expect(
      layoutContainer.querySelectorAll('[data-slot="toaster"]')
    ).toHaveLength(1);
  });

  it('supports categorized Skill Section management and Skills CRUD without percentage progress bars', async () => {
    let serverSnapshot = cloneSeed();

    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url === '/api/admin/portfolio' && (!init?.method || init.method === 'GET')) {
        return {
          ok: true,
          json: async () => ({ ok: true, data: serverSnapshot }),
        };
      }

      if (url === '/api/admin/portfolio' && init?.method === 'PUT') {
        const body = JSON.parse(String(init.body)) as {
          entity: string;
          id?: string;
          payload: Record<string, unknown>;
        };
        if (body.entity === 'siteSettings') {
          serverSnapshot = {
            ...serverSnapshot,
            siteSettings: {
              ...serverSnapshot.siteSettings,
              ...(body.payload as Partial<PortfolioDataDTO['siteSettings']>),
            },
          };
        } else if (body.entity === 'skills' && body.id) {
          serverSnapshot = {
            ...serverSnapshot,
            skills: serverSnapshot.skills.map((skill) =>
              skill.id === body.id
                ? { ...skill, ...(body.payload as Partial<typeof skill>) }
                : skill
            ),
          };
        }
        return { ok: true, json: async () => ({ ok: true }) };
      }

      if (url === '/api/admin/portfolio' && init?.method === 'POST') {
        const body = JSON.parse(String(init.body)) as {
          entity: string;
          payload: Record<string, unknown>;
        };
        if (body.entity === 'skills') {
          const created = {
            id: 'skill-docker',
            name: String(body.payload.name),
            category: String(body.payload.category),
            iconName: body.payload.iconName as string | undefined,
            logoUrl: body.payload.logoUrl as string | undefined,
            displayOrder: serverSnapshot.skills.length + 1,
            visible: Boolean(body.payload.visible),
          };
          serverSnapshot = {
            ...serverSnapshot,
            skills: [...serverSnapshot.skills, created],
          };
          return { ok: true, json: async () => ({ ok: true, item: created }) };
        }
      }

      return { ok: true, json: async () => ({ ok: true }) };
    });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <AdminDashboardClient
        initialData={serverSnapshot}
        initialMessages={[]}
        initialMediaAssets={[]}
        initialTab="skills"
      />
    );

    // No percentage progress bar input should exist
    expect(screen.queryByLabelText(/Proficiency/i)).not.toBeInTheDocument();

    // Default 4 skill sections rendered with accessible reorder buttons
    expect(screen.getByText('Skill Sections (4)')).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: /Move section Languages and Databases up/i,
      })
    ).toBeDisabled();
    expect(
      screen.getByRole('button', {
        name: /Move section Frameworks up/i,
      })
    ).toBeEnabled();

    // Add a new skill section
    fireEvent.change(screen.getByLabelText(/New Skill Section Heading/i), {
      target: { value: 'Cloud & DevOps' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add Section/i }));

    await waitFor(() => {
      expect(screen.getByText('Skill Sections (5)')).toBeInTheDocument();
    });
    expect(
      screen.getByText(/Added skill section "Cloud & DevOps"/i, {
        selector: '[data-slot="alert-description"]',
      })
    ).toBeInTheDocument();

    // Add a new skill without proficiency percentage
    fireEvent.change(screen.getByLabelText(/Skill Name/i), {
      target: { value: 'Docker' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add Skill/i }));

    await waitFor(() => {
      expect(screen.getByText('Docker')).toBeInTheDocument();
    });

    // Toggle visibility of existing skill
    const hidePythonBtn = screen.getByRole('button', { name: /Hide Python/i });
    fireEvent.click(hidePythonBtn);
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /Show Python/i })
      ).toBeInTheDocument();
    });
  });

  it('supports Resume & Cover Letter management with optional fileUrl, inline Textarea body, and validation', async () => {
    let serverSnapshot = cloneSeed();

    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url === '/api/admin/portfolio' && (!init?.method || init.method === 'GET')) {
        return {
          ok: true,
          json: async () => ({ ok: true, data: serverSnapshot }),
        };
      }
      if (url === '/api/admin/portfolio' && init?.method === 'POST') {
        const body = JSON.parse(String(init.body)) as {
          entity: string;
          payload: Record<string, unknown>;
        };
        if (body.entity === 'resumeDocuments') {
          const created = {
            id: 'doc-new-cover',
            title: String(body.payload.title),
            description: String(body.payload.description),
            documentType: body.payload.documentType as 'cover-letter',
            content: body.payload.content as string | undefined,
            fileUrl: String(body.payload.fileUrl ?? ''),
            iconName: 'mail-outline' as const,
            displayOrder: serverSnapshot.resumeDocuments.length + 1,
            visible: Boolean(body.payload.visible),
          };
          serverSnapshot = {
            ...serverSnapshot,
            resumeDocuments: [...serverSnapshot.resumeDocuments, created],
          };
          return { ok: true, json: async () => ({ ok: true, item: created }) };
        }
      }
      if (url === '/api/admin/portfolio' && init?.method === 'PUT') {
        const body = JSON.parse(String(init.body)) as {
          entity: string;
          id?: string;
          payload: Record<string, unknown>;
        };
        if (body.entity === 'resumeDocuments' && body.id) {
          serverSnapshot = {
            ...serverSnapshot,
            resumeDocuments: serverSnapshot.resumeDocuments.map((doc) =>
              doc.id === body.id
                ? { ...doc, ...(body.payload as Partial<typeof doc>) }
                : doc
            ),
          };
        }
        return { ok: true, json: async () => ({ ok: true }) };
      }
      return { ok: true, json: async () => ({ ok: true }) };
    });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <AdminDashboardClient
        initialData={serverSnapshot}
        initialMessages={[]}
        initialMediaAssets={[]}
        initialTab="resume"
      />
    );

    // Seeded Resume / CV and Cover Letter appear with badges and accessible reorder labels
    expect(
      screen.getByRole('button', { name: /Edit Resume \/ CV/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Edit Cover Letter/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Move Cover Letter up/i })
    ).toBeInTheDocument();

    // Try submitting with neither fileUrl nor content -> inline FieldError
    fireEvent.change(screen.getByLabelText(/Document Title/i), {
      target: { value: 'Scholarship Cover Letter' },
    });
    fireEvent.change(screen.getByLabelText(/^Description/i), {
      target: { value: 'Letter for ALCA robotics showcase.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add Document Card/i }));
    expect(
      await screen.findByText(/Provide either a document URL or inline body content/i)
    ).toBeInTheDocument();

    // Switch Document Type to Cover Letter and enter inline body (leaving fileUrl empty)
    fireEvent.click(screen.getByLabelText(/Document Type/i));
    fireEvent.click(screen.getByRole('option', { name: /^Cover Letter$/i }));

    fireEvent.change(screen.getByLabelText(/Cover Letter Body/i), {
      target: {
        value: 'Dear Committee,\n\nI build interactive software with Python and Flutter.',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: /Add Document Card/i }));

    await waitFor(() => {
      expect(screen.getByText('Scholarship Cover Letter')).toBeInTheDocument();
    });

    // Edit existing Cover Letter and save updated body
    fireEvent.click(
      screen.getByRole('button', { name: /Edit Cover Letter/i })
    );
    expect(
      screen.getByText(/Edit Document: Cover Letter/i)
    ).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Short Description/i), {
      target: { value: 'Updated intro cover letter description.' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Save Document Changes/i })
    );
    await waitFor(() => {
      expect(
        screen.getByText(/Updated document "Cover Letter"/i, {
          selector: '[data-slot="alert-description"]',
        })
      ).toBeInTheDocument();
    });
  });

  it('wires Default Landing Section in Site & Appearance and forbids blog navigation slugs', async () => {
    let serverSnapshot = cloneSeed();

    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url === '/api/admin/portfolio' && (!init?.method || init.method === 'GET')) {
        return {
          ok: true,
          json: async () => ({ ok: true, data: serverSnapshot }),
        };
      }
      if (url === '/api/admin/portfolio' && init?.method === 'PUT') {
        const body = JSON.parse(String(init.body)) as {
          entity: string;
          id?: string;
          payload: Record<string, unknown>;
        };
        if (body.entity === 'navigationItems' && body.id) {
          serverSnapshot = {
            ...serverSnapshot,
            navigationItems: serverSnapshot.navigationItems.map((nav) =>
              nav.id === body.id
                ? { ...nav, ...(body.payload as Partial<typeof nav>) }
                : nav
            ),
          };
        }
        return { ok: true, json: async () => ({ ok: true }) };
      }
      return { ok: true, json: async () => ({ ok: true }) };
    });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <AdminDashboardClient
        initialData={serverSnapshot}
        initialMessages={[]}
        initialMediaAssets={[]}
        initialTab="settings"
      />
    );

    // Change Default Landing Section from 'home' to 'portfolio'
    fireEvent.click(screen.getByLabelText(/Default Landing Section/i));
    fireEvent.click(
      screen.getByRole('option', { name: /portfolio \(Projects\)/i })
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Default landing section set to "Projects" \(#portfolio\)/i, {
          selector: '[data-slot="alert-description"]',
        })
      ).toBeInTheDocument();
    });

    // Switch to Navigation & Socials and verify no 'blog' item exists
    fireEvent.click(
      screen.getAllByRole('button', { name: /Navigation & Socials/i })[0]!
    );
    expect(screen.queryByText(/#blog/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Section slug: #portfolio/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Move Projects navigation up/i })
    ).toBeInTheDocument();
  });

  it('supports mobile Sheet sidebar drawer at 390px and ItemRow long-URL wrapping', () => {
    const matchMediaMock = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(max-width: 767px)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    vi.stubGlobal('matchMedia', matchMediaMock);
    Object.defineProperty(window, 'matchMedia', {
      value: matchMediaMock,
      configurable: true,
      writable: true,
    });

    const dataWithLongUrl = cloneSeed();
    dataWithLongUrl.resumeDocuments[0] = {
      ...dataWithLongUrl.resumeDocuments[0]!,
      fileUrl:
        'https://res.cloudinary.com/demo/raw/upload/v1700000/very-long-unbroken-resume-document-url-for-390px-wrapping-check.pdf',
    };

    const { container } = render(
      <AdminDashboardClient
        initialData={dataWithLongUrl}
        initialMessages={[]}
        initialMediaAssets={[]}
        initialTab="resume"
      />
    );

    // Long URLs in ItemRow meta carry [overflow-wrap:anywhere]
    const longUrlText = screen.getByText(
      /very-long-unbroken-resume-document-url-for-390px-wrapping-check\.pdf/i
    );
    expect(longUrlText.className).toContain('[overflow-wrap:anywhere]');

    // Top bar heading truncates safely without colliding with controls
    const heading = screen.getByRole('heading', { level: 1, name: /Resume & Links/i });
    expect(heading.className).toContain('truncate');

    // Open mobile Sheet sidebar and navigate to Experience & Competitions
    const trigger = screen.getByRole('button', { name: /Toggle sidebar/i });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    const expNavBtn = screen.getByRole('button', {
      name: /Experience & Competitions/i,
    });
    fireEvent.click(expNavBtn);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Experience & Competitions/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('checkbox', { name: /Current Role/i })
    ).toBeInTheDocument();
    expect(container.querySelectorAll('main.admin-main')).toHaveLength(1);
  });

  it('renders CloudinaryMediaLibraryPanel with responsive controls and light-theme readable reference text', () => {
    const { container } = render(
      <CloudinaryMediaLibraryPanel
        mediaAssets={[
          {
            id: 'asset-1',
            publicId:
              'tamjid-portfolio/projects/very-long-public-id-that-wraps-cleanly-on-390px-viewports',
            url: 'http://res.cloudinary.com/demo/image/upload/v1/sample.webp',
            secureUrl:
              'https://res.cloudinary.com/demo/image/upload/v1/sample.webp',
            folder: 'tamjid-portfolio/projects',
            resourceType: 'image',
            format: 'webp',
            width: 1200,
            height: 800,
            bytes: 145000,
            altText: 'Sample project screenshot',
            createdAt: '2026-11-01T00:00:00.000Z',
            referencedBy: ['Project: Quantum Vision'],
          },
        ]}
        onAssetsChange={() => {}}
      />
    );

    const searchInput = screen.getByLabelText(/Search media library/i);
    expect(searchInput.className).toContain('w-full');
    expect(container.innerHTML).not.toContain('w-[240px]');
    expect(container.innerHTML).not.toContain('min-w-[220px]');

    const refText = screen.getByText(/Referenced by: Project: Quantum Vision/i);
    expect(refText.className).toContain('[[data-theme=light]_&]:text-amber-800');
  });
});
