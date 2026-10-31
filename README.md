# Tamjid Portfolio V2 — Full-Stack Next.js, MongoDB & Admin CMS

A production-ready, database-driven **Next.js 15 (App Router)** portfolio application for **MD. Tamjid Hossain**, migrated from the original static portfolio (`https://tamjid-portfolio.vercel.app/`) while preserving **1:1 visual identity, layout geometry, CSS custom properties, and responsive breakpoints**.

---

## Key Features

- **1:1 Original Visual Fidelity:** Preserves every card border gradient (`--border-gradient-onyx`), shadow token (`--shadow-1` to `--shadow-5`), Poppins typography scale (`--fs-1` to `--fs-8`), and all 5 responsive breakpoints (`450px`, `580px`, `768px`, `1024px`, `1250px`) from the original static design.
- **Server-First Dynamic Architecture:** Public portfolio data is served via Next.js Server Components backed by `unstable_cache` (`portfolio-public` cache tag) and automatic fallback synthesis from the deterministic V1 seed dataset when MongoDB is unreachable.
- **MongoDB + Mongoose Data Layer:** 15 normalized Mongoose models (`SiteSettings`, `Profile`, `ContactInfo`, `SocialLink`, `NavigationItem`, `AboutContent`, `ServiceItem`, `Testimonial`, `ClientLogo`, `ResumeEducation`, `ResumeExperience`, `ResumeSkill`, `ProjectCategory`, `Project`, `BlogPost`, `ContactMessage`, `MediaAsset`, `AdminUser`, `AdminSession`) accessed exclusively through `.lean()` repositories and domain services.
- **Cloudinary Media Pipeline:** Server-signed upload endpoint (`/api/uploads/sign`), asset catalog (`/api/uploads/assets`), reference-checked deletion (`MediaAsset` protection when referenced by portfolio documents), and automatic `f_auto,q_auto` responsive URL transformations.
- **Secure Admin CMS (`/admin`):**
  - Salted `crypto.scrypt` password hashing with constant-time `timingSafeEqual` verification.
  - Dual-layer session authentication: HMAC-SHA256 signed `HttpOnly` cookie verified at the Edge (`src/middleware.ts`) + server-revocable `AdminSession` records verified independently on every admin route and mutation.
  - IP-keyed login rate limiting and `Origin`/`Referer` CSRF verification.
  - Complete CRUD management for Profile, About, Services, Testimonials, Client Logos, Education, Experience, Skills, Projects, Blog Posts, Contact Messages, Media Assets, and Site Settings with instant `revalidateTag` / `revalidatePath` cache invalidation.
- **Dark (Default) & Light Themes:** Semantic CSS custom property overrides (`[data-theme="light"]`) with an inline `<head>` FOUC-prevention script (`buildThemeInitScript()`) and accessible `<ThemeToggle />` integrated into the navbar.
- **Optimized Three.js Ambient Backdrop:** Subtle gold-and-amber WebGL particle field (`AmbientBackgroundCanvas`) lazy-loaded via `next/dynamic` (`ssr: false`), respecting `prefers-reduced-motion`, site settings toggles, `document.hidden` frame pausing, WebGL error boundaries, and deterministic GPU disposal (`CLS = 0`).
- **SEO & Accessibility:** Dynamic `generateMetadata`, `Person` + `WebSite` JSON-LD structured data, `/sitemap.xml`, `/robots.txt`, WCAG skip-to-content navigation, and full keyboard/ARIA support across tabs, filter dropdowns, and modals.

---

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 15.5 (App Router), React 19, TypeScript 5.8 |
| **Database & ODM** | MongoDB, Mongoose 8.x |
| **Validation & Security** | Zod 3.24, Node `crypto.scrypt` + HMAC-SHA256, recursive NoSQL `$`/`.` sanitizer |
| **Media Storage** | Cloudinary (Server-signed uploads & responsive transformations) |
| **Styling & Icons** | Native CSS Custom Properties (`src/app/globals.css`), isolated Admin CMS CSS (`src/app/admin/admin.css`), inline SSR Ionicons v5.5.2 SVG renderer (`src/components/ui/IonIcon.tsx`) |
| **3D / Motion** | Three.js (`three` + `@types/three`), dynamically imported (`ssr: false`) |
| **Testing & Quality** | Vitest 3.2, React Testing Library, JSDOM, ESLint 9, TypeScript strict mode |

---

## Project Architecture

```text
├── docs/                           # Architecture, QA, Security, Performance & Deployment docs
│   ├── INITIAL_AUDIT.md
│   ├── DESIGN_INVENTORY.md
│   ├── CONTENT_INVENTORY.md
│   ├── ARCHITECTURE_PLAN.md
│   ├── CACHING_STRATEGY.md
│   ├── FINAL_QA_REPORT.md
│   ├── SECURITY_REVIEW.md
│   ├── PERFORMANCE_REPORT.md
│   ├── DEPLOYMENT_GUIDE.md
│   └── screenshots/baseline/       # Desktop, tablet & mobile visual baseline screenshots
├── public/assets/images/           # Original static portfolio image & SVG assets
├── src/
│   ├── app/
│   │   ├── (public)/page.tsx       # Public Server Component homepage
│   │   ├── admin/                  # Isolated Admin CMS routes (/admin/login, /admin/dashboard, /admin/[section])
│   │   ├── api/
│   │   │   ├── admin/              # Protected CMS CRUD & ContactMessage management endpoints
│   │   │   ├── auth/               # Admin login, logout & session verification endpoints
│   │   │   ├── public/             # Public portfolio snapshot & contact submission endpoints
│   │   │   └── uploads/            # Cloudinary signature generation & MediaAsset CRUD endpoints
│   │   ├── globals.css             # Original portfolio CSS rules + Dark/Light theme tokens
│   │   ├── layout.tsx              # Root layout, metadata, FOUC script & JSON-LD structured data
│   │   ├── robots.ts               # Dynamic /robots.txt
│   │   └── sitemap.ts              # Dynamic /sitemap.xml
│   ├── components/
│   │   ├── admin/                  # AdminLoginForm & AdminDashboardClient
│   │   ├── animations/             # Three.js AmbientBackgroundCanvas & AmbientBackgroundLoader
│   │   ├── portfolio/              # Public portfolio UI (PortfolioShell, Sidebar, Navbar, sections)
│   │   ├── theme/                  # ThemeProvider, ThemeToggle & FOUC init script
│   │   └── ui/                     # Inline IonIcon SVG renderer
│   ├── lib/
│   │   ├── auth/                   # Password hashing, rate limiter & admin session guard
│   │   ├── cache/                  # Next.js unstable_cache wrapper & tag revalidation
│   │   ├── cloudinary/             # Server-side upload signing & responsive URL builder
│   │   ├── mongodb/                # Cached Mongoose connection manager
│   │   ├── security/               # NoSQL payload sanitizer & CSRF origin guard
│   │   ├── seo/                    # Person & WebSite JSON-LD builder
│   │   └── validation/             # Zod schemas for public & admin inputs
│   ├── models/                     # Mongoose schemas & models
│   ├── repositories/               # Plain-DTO (.lean()) database access layer
│   ├── seed/                       # Deterministic V1 dataset & idempotent seed CLI
│   ├── services/                   # Domain business logic (portfolio, contact, media, auth)
│   ├── types/                      # Shared TypeScript interfaces & DTOs
│   └── middleware.ts               # Edge protection for /admin/* and /api/admin/*
└── tests/                          # 10 Vitest unit, integration, visual & security test suites
```

---

## Getting Started

### 1. Prerequisites
- **Node.js** `>= 20.x`
- **MongoDB** (local instance or MongoDB Atlas cluster)
- **Cloudinary Account** (optional for local read-only development; required for signed media uploads)

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and populate the required values:

```bash
cp .env.example .env
```

| Variable | Description |
| :--- | :--- |
| `MONGODB_URI` | MongoDB connection string (e.g., `mongodb://localhost:27017/tamjid-portfolio`) |
| `ADMIN_SESSION_SECRET` | 32+ byte secret key used to sign admin session tokens |
| `ADMIN_INITIAL_EMAIL` | Initial administrator email provisioned during seeding |
| `ADMIN_INITIAL_PASSWORD` | Initial administrator password provisioned during seeding |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret (server-only) |
| `NEXT_PUBLIC_SITE_URL` | Canonical public URL (e.g., `http://localhost:3000` or `https://tamjid-portfolio.vercel.app`) |

### 4. Seed the Database

Run the idempotent seed script to populate MongoDB with the complete V1 portfolio content and provision the initial Admin CMS user:

```bash
npm run seed
```

### 5. Run the Development Server

```bash
npm run dev
```

- **Public Portfolio:** `http://localhost:3000`
- **Admin CMS Login:** `http://localhost:3000/admin/login`
- **Admin CMS Dashboard:** `http://localhost:3000/admin/dashboard`

---

## Testing & Verification Commands

```bash
# Run all 10 unit, component, integration & regression test suites (56 tests)
npm test

# Run TypeScript strict type checking
npm run typecheck

# Run ESLint across src/ and tests/
npm run lint

# Build the production Next.js bundle
npm run build
```

---

## Engineering Documentation

- [Initial Audit](docs/INITIAL_AUDIT.md) — Baseline analysis of the original static repository.
- [Design Inventory](docs/DESIGN_INVENTORY.md) — Complete catalog of CSS custom properties, typography, gradients, shadows, and breakpoints.
- [Content Inventory](docs/CONTENT_INVENTORY.md) — Structured inventory of all original portfolio copy, items, and quirky data values preserved 1:1.
- [Architecture Plan](docs/ARCHITECTURE_PLAN.md) — Clean layered architecture, schema design, and route boundaries.
- [Caching Strategy](docs/CACHING_STRATEGY.md) — Tag-based caching (`portfolio-public`) and on-demand invalidation workflow.
- [Final QA Report](docs/FINAL_QA_REPORT.md) — End-to-end verification matrix across all 10 test suites.
- [Security Review](docs/SECURITY_REVIEW.md) — Authentication, CSRF, rate limiting, NoSQL sanitization, XSS refinement, and secret hygiene audit.
- [Performance Report](docs/PERFORMANCE_REPORT.md) — Bundle sizes, Core Web Vitals (`CLS = 0`), and Three.js lazy-loading metrics.
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md) — Step-by-step production deployment and rollback runbook.

---

## Credits & Attribution

- **Portfolio Owner:** MD. Tamjid Hossain
- **Original vCard Portfolio Template:** `@codewithsadee`
