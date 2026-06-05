# AGENTS.md — ldk-alfath

## Workspace

pnpm monorepo (Node >=20, pnpm >=9). Three packages:
- `backend/` — NestJS 11 API, Prisma 7, PostgreSQL
- `frontend/` — Next.js 16, React 19
- `packages/shared` — `@ldk-alfath/shared` types/enums/constants consumed by backend

## Commands (run from root)

| Action | Command |
|---|---|
| Dev (all) | `pnpm dev` |
| Build | `pnpm build` — builds shared **first**, then backend + frontend in parallel |
| Lint | `pnpm lint` |
| Type-check | `pnpm type-check` |
| Clean | `pnpm clean` |

**Build order matters:** shared must be compiled before backend/frontend can resolve `@ldk-alfath/shared`.

### Backend-only (`backend/`)
- `pnpm dev` or `nest start --watch`
- `pnpm test` / `pnpm test:watch` / `pnpm test:cov` (Jest, `*.spec.ts` in `src/`)
- Prisma: `pnpm prisma:generate`, `pnpm prisma:migrate` (dev), `pnpm prisma:migrate:prod` (deploy), `pnpm prisma:studio`, `pnpm prisma:seed`

### Frontend-only (`frontend/`)
- `pnpm dev` / `pnpm build` / `pnpm start`

## Setup

1. `pnpm install`
2. Copy `backend/.env` (gitignored). `DATABASE_URL` must point to a running Postgres.
3. `docker compose up -d postgres` — starts Postgres 15 on port 5432 (creds: `alfath`/`alfath123`/`alfath_db`).
4. `cd backend && pnpm prisma:generate && pnpm prisma:migrate && pnpm prisma:seed`

## Project Structure

```
landing-page-alfath-fif/
├── backend/                        # NestJS 11 API (port 3001)
│   ├── src/
│   │   ├── main.ts                 # Entry point: CORS, cookie-parser, ValidationPipe
│   │   ├── app.module.ts           # Root module — imports all 14 modules
│   │   ├── auth/                   # Login, register, forgot/reset, profile, JWT strategy
│   │   │   ├── dto/                # LoginDto, RegisterDto, ResetPasswordDto, UpdateProfileDto
│   │   │   ├── jwt.strategy.ts     # Passport JWT bearer token
│   │   │   ├── jwt-auth.guard.ts   # @UseGuards(JwtAuthGuard)
│   │   │   ├── roles.decorator.ts  # @Roles(FACULTY_ADMIN, KADER)
│   │   │   ├── roles.guard.ts      # RolesGuard — checks user.roles
│   │   │   ├── jabatan.decorator.ts # @Jabatan(KETUA, SEKBEND)
│   │   │   └── jabatan.guard.ts    # JabatanGuard — checks user.jabatan
│   │   ├── user/                   # UserService: findByEmail, findById
│   │   ├── prisma/                 # PrismaService (global singleton)
│   │   ├── dashboard/              # Dashboard + Keaktifan + Timeline + Aggregate
│   │   ├── kader/                  # Member CRUD, detail, bulk assign, CSV import
│   │   ├── bidang/                 # Division CRUD (INTI only)
│   │   ├── mutabaah/               # Weekly worship tracking
│   │   ├── absensi/                # Personal + admin event management + QR
│   │   ├── proker/                 # Program kerja + task CRUD + approval
│   │   ├── keuangan/               # Income/expense + approval workflow
│   │   ├── penilaian/              # MVP scoring + rekap
│   │   ├── pengumuman/             # Announcements CRUD + read tracking
│   │   ├── kalender/               # Calendar events + manual agenda
│   │   └── super-admin/            # Global user/faculty/bidang CRUD
│   ├── prisma/
│   │   ├── schema.prisma           # 23 models, 14 enums
│   │   ├── seed.ts                 # 3 users, 1 faculty, 5 bidang, 9 mutabaah templates
│   │   └── migrations/             # 15 migration files
│   └── package.json                # @ldk-alfath/api, port 3001
│
├── frontend/                       # Next.js 16 + React 19 (port 3000)
│   ├── src/
│   │   ├── app/                    # Next.js App Router pages
│   │   │   ├── page.tsx            # Landing page
│   │   │   ├── login/              # Login page
│   │   │   ├── daftar/             # Register page
│   │   │   ├── lupa-password/      # Forgot password
│   │   │   ├── reset-password/     # Reset password
│   │   │   ├── globals.css         # Tailwind theme + scrollbar styles
│   │   │   └── internal/           # Authenticated pages (18 pages)
│   │   │       ├── dashboard/      # Role-aware dashboard (3 layouts)
│   │   │       ├── profil/         # User profile
│   │   │       ├── keaktifan/      # Activity dashboard
│   │   │       ├── kader/          # Member list + detail ([id])
│   │   │       ├── bidang/         # Division management
│   │   │       ├── mutabaah/       # Dashboard + input form
│   │   │       ├── absensi/        # Personal + admin (events, create, detail)
│   │   │       ├── proker/         # Program kerja & tasks
│   │   │       ├── keuangan/       # Finance management
│   │   │       ├── penilaian/      # Leaderboard + input + rekap
│   │   │       ├── pengumuman/     # Announcements
│   │   │       ├── kalender/       # Calendar
│   │   │       └── super-admin/    # Users, faculties, bidangs, faculty detail
│   │   │
│   │   ├── components/             # Reusable UI components
│   │   │   ├── shared/             # LoadingSpinner, EmptyState, ErrorAlert, ConfirmDeleteModal, CollapsibleWidget
│   │   │   ├── badges/             # JabatanBadge, StatusBadge
│   │   │   ├── login/              # LoginForm, PasswordInput, MoodSelector, QuoteCard
│   │   │   ├── register/           # RegisterForm
│   │   │   ├── forgot-password/    # ForgotPasswordForm
│   │   │   ├── reset-password/     # ResetPasswordForm
│   │   │   ├── sections/           # Landing page sections
│   │   │   └── internal/           # Feature-specific components
│   │   │       ├── dashboard/      # 15 widgets + 3 layouts
│   │   │       ├── dashboard/layouts/  # SuperAdminDashboard, AdminDashboardLayout, KaderDashboardLayout
│   │   │       ├── mutabaah/       # Form, charts, cards, table, primitives
│   │   │       ├── proker/         # Detail modal, form modal, detail section, week strip
│   │   │       ├── task/           # TaskFormModal
│   │   │       ├── kader/          # CRUD modals (edit, add, assign, CSV import)
│   │   │       ├── keuangan/       # Form modal, detail modal, reject modal
│   │   │       ├── absensi/        # EventFormModal
│   │   │       ├── modals/         # AgendaFormModal, TaskFormModal
│   │   │       ├── keaktifan/      # TrendChart
│   │   │       └── shell/          # Sidebar, Topbar, AvatarWithMood, MobileMenu
│   │   │
│   │   ├── hooks/                  # Shared custom hooks
│   │   │   ├── useRole.ts          # { isInti, isPengurusBidang, isAdmin, isPenilai, canEdit }
│   │   │   └── useSaveError.ts     # { saveError, setSaveError, wrapSave }
│   │   │
│   │   ├── lib/                    # Infrastructure
│   │   │   ├── api-client.ts       # Centralized fetch wrapper (token injection + 401 refresh)
│   │   │   ├── auth-context.tsx    # AuthProvider + useAuth() hook
│   │   │   └── use-api.ts          # useApi<T>() + useMutate<T>() hooks
│   │   │
│   │   ├── data/                   # Types, utilities, config
│   │   │   ├── login-moods.ts      # 7 mood definitions (UI config)
│   │   │   ├── login-quotes.ts     # Quotes (UI config)
│   │   │   ├── placeholder.ts      # Landing page content
│   │   │   └── internal/           # Domain-specific types + helpers
│   │   │       ├── stats.ts        # KeaktifanCategory, DashboardStats, getMotivasi()
│   │   │       ├── admin-stats.ts  # AdminDashboardStats
│   │   │       ├── task-types.ts   # TaskStatus, TaskKind, TimelineItem
│   │   │       ├── kader-types.ts  # KaderJabatan, KaderStatus, KaderListItem
│   │   │       ├── keuangan-utils.ts # formatRupiah, statusLabel, KeuanganEntry
│   │   │       ├── user-types.ts   # CurrentUser, KaderLevel, UserRole
│   │   │       ├── proker-data.ts  # ProkerDetail + filter arrays
│   │   │       ├── mutabaah.ts     # ItemDefs, scoring helpers, getScoreCategory
│   │   │       ├── events.ts       # Calendar event types + stubs
│   │   │       └── route-meta.ts   # Route title/subtitle for Topbar
│   │   │
│   │   └── services/               # API service layer
│   │       └── super-admin/
│   │           └── api.ts          # Typed functions: getUsers, getFaculties, getBidangs, etc.
│   │
│   └── package.json                # Next.js 16, React 19, Tailwind 4
│
├── packages/shared/                # @ldk-alfath/shared
│   └── src/
│       ├── enums/index.ts          # 14 enums
│       ├── types/index.ts          # 8 interfaces
│       └── constants/index.ts      # 8 constants
│
├── docker-compose.yml              # PostgreSQL 15
├── package.json                    # pnpm monorepo root
└── AGENTS.md                       # this file
```

### How to Navigate

**Adding a new frontend page:**
1. Create `frontend/src/app/internal/[name]/page.tsx`
2. Fetch data with `useApi<T>('/api/[endpoint]')` from `@/lib/use-api`
3. Mutate data with `useMutate().mutate(url, options)`
4. Use shared components: `<LoadingSpinner/>`, `<ErrorAlert message={...}/>`, `<EmptyState message="..."/>`
5. Role-gate with `const { isInti, isAdmin } = useRole()` from `@/hooks/useRole`
6. Error-handle mutations with `const { saveError, wrapSave } = useSaveError()` from `@/hooks/useSaveError`
7. Add route title in `frontend/src/data/internal/route-meta.ts`

**Adding a new backend module:**
1. Create `backend/src/[name]/` with `module.ts`, `controller.ts`, `service.ts`
2. Use guards at class or method level: `@UseGuards(JwtAuthGuard, RolesGuard, JabatanGuard)`
3. Annotate with `@Roles(UserRoleEnum.FACULTY_ADMIN)` and `@Jabatan(KaderJabatan.KETUA)`
4. Inject `PrismaService` for database access
5. Import module in `backend/src/app.module.ts`

**Data flow:**
```
User action → Frontend page → useApi/useMutate → apiClient (auto token)
  → Backend controller → Guard chain (JWT → Roles → Jabatan) → Service → Prisma → PostgreSQL
  ← JSON response ← HTTP ← Prisma result
```

**Key conventions:**
- All API calls go through `apiClient` (never raw `fetch()`)
- Mutations must have try/catch with `<ErrorAlert message={saveError}/>`
- Pages show `<LoadingSpinner/>` while fetching
- Role checks never inline — always `useRole()`
- File names reflect content (no "mock-" prefix for type/utils files)
- Time inputs use HH:MM text fields (no `<input type="time">`, no AM/PM)
- Labels are neutral, not judgmental (e.g., "Minggu Baik" not "Sangat Aktif")
- Imports: `'use client'` directive must be on line 1, then imports

## Architecture

### Backend (NestJS 11 + Prisma 7 + PostgreSQL 15)

**14 modules** in `backend/src/`:

| Module | Path | Purpose |
|---|---|---|
| `AppModule` | `app.module.ts` | Root — imports all modules |
| `AuthModule` | `auth/` | Login, register, forgot/reset password, profile, JWT strategy |
| `PrismaModule` | `prisma/` | Global database service |
| `SuperAdminModule` | `super-admin/` | User/Faculty/Bidang CRUD (SUPER_ADMIN only) |
| `DashboardModule` | `dashboard/` | Role-aware dashboard stats (KADER personal / ADMIN aggregate) |
| `KaderModule` | `kader/` | Member list, detail (5 tabs), CRUD, bulk assign, CSV import |
| `BidangModule` | `bidang/` | Division CRUD + kepala/wakil/sekbend assignment (INTI only) |
| `MutabaahModule` | `mutabaah/` | Weekly worship tracking (templates, entries, dashboard) |
| `AbsensiModule` | `absensi/` | Personal attendance + admin event management + QR + manual marking |
| `ProkerModule` | `proker/` | Program kerja CRUD + task management + approve/reject |
| `KeuanganModule` | `keuangan/` | Income/expense tracking + summary + approval workflow |
| `PenilaianModule` | `penilaian/` | MVP scoring (kehadiran 25% + kontribusi 65% + kas 10%) + rekap |
| `PengumumanModule` | `pengumuman/` | Announcements CRUD + read tracking per user |
| `KalenderModule` | `kalender/` | Calendar events (monthly view) + manual agenda |

**Guard system** — 3-layer chain:
```
JwtAuthGuard → RolesGuard → JabatanGuard
  (login)        (role)        (structural position)
```

- `@Roles(UserRoleEnum.FACULTY_ADMIN)` — check system role
- `@Jabatan(KaderJabatan.KETUA, KaderJabatan.SEKBEND)` — check structural position
- Guards are composable; all exported from `AuthModule` for use in any module

**RBAC**: `UserRole` model supports multi-role per user with scope (`GLOBAL` / `FACULTY`). JWT payload carries `{ sub, email, roles[], jabatan }`.

**Prisma**: 23 models, 14 enums. Uses `prisma.config.ts` format (earlyAccess). Schema at `backend/prisma/schema.prisma`. Generated client at `backend/prisma/generated/` (gitignored).

**Config**: ESLint flat config (`eslint.config.mjs`). Prettier: `singleQuote: true`, `trailingComma: "all"`. Port `3001`.

### Frontend (Next.js 16 + React 19 + Tailwind CSS 4)

**18 internal pages** in `frontend/src/app/internal/`:

| Page | API Endpoint | Access |
|---|---|---|
| `/internal/dashboard` | `GET /api/dashboard` | Role-aware (KADER/ADMIN/SUPER_ADMIN) |
| `/internal/keaktifan` | `GET /api/keaktifan` | All authenticated |
| `/internal/kader` | `GET/POST/PUT /api/kader` | INTI only |
| `/internal/kader/[id]` | `GET /api/kader/:id` | INTI only |
| `/internal/bidang` | `GET/POST/PUT/DELETE /api/bidang` | INTI only |
| `/internal/mutabaah` | `GET /api/mutabaah?period=` | All authenticated |
| `/internal/mutabaah/input` | `GET/POST /api/mutabaah/week` | All authenticated |
| `/internal/absensi` | `GET /api/absensi/my` | All authenticated |
| `/internal/absensi/admin` | `GET /api/absensi/admin/events` | FACULTY_ADMIN |
| `/internal/absensi/admin/create` | `POST /api/absensi/admin/events` | FACULTY_ADMIN |
| `/internal/absensi/admin/[id]` | `GET/PUT /api/absensi/admin/events/:id` | FACULTY_ADMIN |
| `/internal/proker` | `GET/POST/PUT/DELETE /api/proker` + `/api/tasks` | All authenticated (write: INTI+KEPALA_BIDANG) |
| `/internal/keuangan` | `GET/POST/PUT/DELETE /api/keuangan` | All authenticated (approve: INTI) |
| `/internal/penilaian` | `GET /api/penilaian?month=` | INTI + Pengurus Bidang |
| `/internal/penilaian/input` | `POST /api/penilaian/input` | INTI + Pengurus Bidang |
| `/internal/penilaian/rekap` | `GET /api/penilaian/rekap` | INTI + Pengurus Bidang |
| `/internal/pengumuman` | `GET/POST/PUT/DELETE /api/pengumuman` | All authenticated (write: INTI) |
| `/internal/kalender` | `GET /api/kalender?month=&year=` + `POST` | All authenticated |

**Data fetching hooks** (`frontend/src/lib/`):

| Hook | Purpose |
|---|---|
| `useApi<T>(url)` | Auto-fetching GET — returns `{ data, isLoading, error, refetch }` |
| `useMutate<T>()` | Manual POST/PUT/DELETE — returns `{ mutate(url, options), isLoading, error, data }` |
| `useAuth()` | From `AuthContext` — returns `{ user, accessToken, login, logout }` |

**Token flow**: `AuthProvider` calls `setTokenGetter(() => accessToken)` → `apiClient` auto-injects Bearer token. On 401, `apiClient` refreshes token, dispatches `CustomEvent('tokenRefreshed')`, `AuthProvider` listens and updates state.

**Mock data**: 16 of 22 files in `src/data/` have been emptied (data arrays/objects removed). Types, interfaces, and utility functions retained. Remaining 6 files contain static UI configuration (moods, quotes, route metadata, landing page content).

**Auth pages**: Login, Register, Forgot Password, Reset Password — all connected to real API endpoints.

**Config**: ESLint flat config (`eslint.config.mjs`). Next.js 16 has breaking changes — read `frontend/node_modules/next/dist/docs/` before writing frontend code.

### Shared (`packages/shared/`)

14 enums, 8 interfaces, 8 constants. Re-exported from `@ldk-alfath/shared`. Consumed by backend.

## Design Patterns Used

| Pattern | Where | Description |
|---|---|---|
| **Module Pattern** | Backend | 13 NestJS modules, each encapsulates domain logic |
| **Controller-Service-Repository** | Backend | Layered: route → business logic → data access |
| **Dependency Injection (IoC)** | Backend | NestJS container injects PrismaService, JwtService, etc. |
| **Decorator / Metadata** | Backend | `@Controller`, `@Roles()`, `@Jabatan()`, `@UseGuards()` |
| **Chain of Responsibility** | Backend | Guard chain: JwtAuthGuard → RolesGuard → JabatanGuard |
| **Strategy Pattern** | Backend | JWT Passport strategy, swappable to OAuth |
| **Observer / Event** | Frontend | Token refresh: `apiClient` dispatches custom event → `AuthProvider` listens |
| **Context / Provider** | Frontend | `AuthProvider` wraps app, `useAuth()` consumed by any component |
| **Custom Hook** | Frontend | `useApi<T>()` and `useMutate<T>()` encapsulate fetch logic |
| **Singleton** | Frontend | `apiClient`'s `tokenGetter` is single module-level variable |
| **RBAC** | Backend | Multi-role per user with faculty scope |
| **Soft Delete** | Backend | User model: `deletedAt` field, queries filter `WHERE deletedAt IS NULL` |
| **DTO / Validation** | Backend | `ValidationPipe({ whitelist: true })` with `class-validator` decorators |
| **Monorepo** | Root | pnpm workspaces, shared package consumed by both ends |
| **Adapter** | Backend | Prisma ORM translates method calls to PostgreSQL SQL |

## Database

**PostgreSQL 15** via Docker (`docker-compose.yml`). Credentials: `alfath`/`alfath123`/`alfath_db`. Port `5432`.

**Migrations** (15 total since project start):

| Migration | Description |
|---|---|
| `add_reset_token_fields` | User: +`resetToken`, +`resetTokenExpiresAt` |
| `add_jurusan_to_user` | User: +`jurusan` |
| `add_ishaid_refleksi_to_mutabaah_entry` | MutabaahEntry: +`isHaid`, +`refleksi` |
| `add_proker_rich_fields` | Proker: +`pic`, +`jenisKegiatan`, +`tempat`, +`dana`, +`detail` |
| `add_bidangid_to_finance` | FinanceEntry: +`bidangId` |
| `add_penilaian_model` | New model: `Penilaian` |
| `add_article_read` | New model: `ArticleRead` |
| `add_current_mood_to_user` | User: +`currentMood` (mood saat login — happy/okay/sick/sad/tired/frustrated/sleepy) |
| `add_bidangid_to_calendar` | CalendarEvent: +`bidangId` |
| `backfill_calendar_events` | Backfill Proker/Task/AttendanceEvent ke CalendarEvent |
| `cascade_calendar_events` | Cascade delete untuk CalendarEvent relations |
| `add_bidangid_to_attendance` | AttendanceEvent: +`bidangId` |
| `add_komentar_to_penilaian` | Penilaian: +`komentar` |
| `drop_public_author_fk` | Fix FK constraint pada articles (polymorphic author) |

**Seed data**: 3 users (SUPER_ADMIN, FACULTY_ADMIN, KADER), 1 faculty (Informatika), 5 bidangs, 9 mutabaah templates.

Test credentials:
| Role | Email | Password |
|---|---|---|
| SUPER_ADMIN | `superadmin@ldk-alfath.id` | `Admin@1234` |
| FACULTY_ADMIN | `ketua.informatika@ldk-alfath.id` | `Admin@1234` |
| KADER | `kader.contoh@ldk-alfath.id` | `Kader@1234` |

## Progress Status

### Backend — 12/12 phases complete

| Phase | Feature | Status |
|---|---|---|
| 0 | Auth enhancements (register, forgot/reset password, profile update) | ✅ |
| 1 | Guard system (RolesGuard, JabatanGuard) | ✅ |
| 2 | Dashboard + Keaktifan | ✅ |
| 3 | Kader management (list, detail, bulk ops) | ✅ |
| 4 | Bidang management (INTI-facing) | ✅ |
| 5 | Mutabaah (form input + dashboard) | ✅ |
| 6 | Absensi (personal + admin events + marking) | ✅ |
| 7 | Proker & Task | ✅ |
| 8 | Keuangan | ✅ |
| 9 | Penilaian / MVP | ✅ |
| 10 | Pengumuman | ✅ |
| 11 | Kalender | ✅ |
| 12 | Mood system + Dashboard aggregate + Timeline | ✅ |

### Frontend Integration — 18/18 pages + 15/15 dashboard widgets connected to API

| Feature | View | Create | Edit | Delete |
|---|---|---|---|---|
| Dashboard | ✅ | N/A | N/A | N/A |
| Keaktifan | ✅ | N/A | N/A | N/A |
| Kader list | ✅ | ✅ | ✅ | N/A |
| Kader detail | ✅ | N/A | ✅ | N/A |
| Bidang | ✅ | ✅ | ✅ | ✅ |
| Mutabaah dashboard | ✅ | N/A | N/A | N/A |
| Mutabaah input | ✅ | ✅ | ✅ (upsert) | N/A |
| Absensi personal | ✅ | N/A | N/A | N/A |
| Absensi admin events | ✅ | ✅ | ✅ | ✅ |
| Absensi admin marking | ✅ | ✅ | N/A | N/A |
| Proker | ✅ | ✅ | N/A | ✅ |
| Task | N/A | ✅ | N/A | N/A |
| Keuangan | ✅ | ✅ | N/A | ✅ |
| Penilaian leaderboard | ✅ | N/A | N/A | N/A |
| Penilaian input | N/A | ✅ | N/A | N/A |
| Penilaian rekap | ✅ | N/A | N/A | N/A |
| Pengumuman | ✅ | ✅ | ✅ | ✅ |
| Kalender | ✅ | ✅ | N/A | N/A |
| Profil | ✅ | N/A | ✅ | N/A |
| Auth (login/register/forgot/reset) | ✅ | ✅ | ✅ | ✅ |
| Super Admin | ✅ | ✅ | ✅ | ✅ |

**Dashboard widgets — 15/15 integrated:**

| Widget | Data Source | Status |
|---|---|---|
| HeaderGreeting | `useAuth().user` | ✅ Real |
| StatCards | `GET /api/dashboard` (props) | ✅ Real |
| AdminStatCards | `GET /api/dashboard` (props) | ✅ Real |
| MotivasiState | `GET /api/dashboard` (category prop) | ✅ Real |
| KalenderWidget | `GET /api/kalender?month=&year=` | ✅ Real |
| AgendaTerdekat | `GET /api/kalender?month=&year=` | ✅ Real |
| PengumumanCard | `GET /api/pengumuman` + `/notifications` | ✅ Real |
| MutabaahPreview | `GET /api/mutabaah/week` | ✅ Real |
| PengumumanNotifCard | `GET /api/dashboard` (stats prop) | ✅ Real |
| NotifTindakan | `GET /api/mutabaah/week` | ✅ Real |
| AdminPengumumanSection | `GET/POST /api/pengumuman` | ✅ Real |
| KaderTerbaikWidget | `GET /api/penilaian?month=` + `/rekap` | ✅ Real |
| AdminKeaktifanChart | `GET /api/keaktifan/aggregate` | ✅ Real |
| TimelineTask | `GET /api/dashboard/timeline` | ✅ Real |
| MoodTimWidget | `GET /api/kader?limit=12` (real moods from DB) | ✅ Real |

**Topbar:** Notifications from API, logout via AuthContext, dynamic route titles for `[id]` pages.

**Mood system:** Login stores mood to DB → `GET /api/auth/me` returns real mood → `MoodTimWidget` shows real moods from kader list.

### Mock Data Cleanup — 16/22 files emptied

Data arrays/objects cleared. Types, interfaces, and utility functions retained.

## Known Issues & Constraints

1. **Task tab di proker page** — masih menggunakan mock `myTasks` untuk task status update dan approve/reject inline. Perlu refactor ke API `PUT /api/tasks/:id/status`, `PUT /api/tasks/:id/approve`, `PUT /api/tasks/:id/reject`.

2. **SpotlightWeekCard & ComparisonCard** (mutabaah) — masih membaca dari mock `currentWeek` / `allWeeks`. Perlu menerima data props dari parent yang sudah memanggil API.

3. **EventFormModal** — sudah memiliki prop `onSave` tapi absensi admin page (list view) belum memasang handler untuk modal ini. Create page memiliki form sendiri.

4. **No email service** — forgot password mengembalikan token di response JSON (untuk development). Production perlu SMTP/email service.

5. **No real-time updates** — tidak ada WebSocket atau SSE. Data hanya refresh saat user navigasi atau klik refresh.

6. **No CI/CD pipeline** — belum ada GitHub Actions atau workflow otomatis.

7. **No tests** — `*.spec.ts` test files belum diimplementasikan untuk modul backend.

8. **Next.js 16 breaking changes** — beberapa API dan konvensi mungkin berbeda dari training data. Selalu baca `frontend/node_modules/next/dist/docs/` sebelum menulis kode frontend.

9. **ESLint strict rules** — backend menggunakan `recommendedTypeChecked` yang melaporkan `no-unsafe-*` errors. Pre-existing pattern menggunakan `any` di beberapa tempat (JWT payload, Prisma dynamic queries).

## Todo List

### P1 — High Priority (fitur user-facing yang belum berfungsi)

- [x] **Task tab integration** — Ganti `myTasks` mock di `proker/page.tsx` dengan API calls
- [x] **Mutabaah SpotlightWeekCard & ComparisonCard** — Wire ke API data
- [ ] **AI Reflection** — Tambah fitur refleksi AI dari data mutabaah (DeepSeek API)

### P2 — Medium Priority (improvements)

- [x] **Delete unused mock files** — 9 file dihapus, 7 file direname (hapus prefix "mock-")
- [ ] **Backend tests** — Implement `*.spec.ts` untuk modul backend
- [ ] **Codebase refactoring** — Lihat section "Codebase Health & Refactoring Plan" di bawah

### P3 — Low Priority (infrastructure)

- [ ] **CI/CD setup** — GitHub Actions untuk lint, type-check, build, test
- [ ] **Email service** — Integrasi SMTP untuk forgot password flow
- [ ] **Real-time notifications** — WebSocket atau SSE untuk notifikasi pengumuman baru, task assignment, dll.
- [ ] **File upload** — Upload bukti transaksi keuangan, avatar user

## Branches

- `main` — stable
- `dev` — integration
- Feature branches off `dev`

## Development Roadmap — Suggestions for Next Phases

### Phase 13 — Polish & Production Readiness
- **Task tab integration** (P1) — remaining mock in proker task approval/rejection
- **Mutabaah comparison cards** (P1) — SpotlightWeekCard & ComparisonCard to API
- **Delete unused mock files** (P2) — 16 emptied mock data files can be removed
- **QR Code scanning** — implement QR scan endpoint in backend (`POST /api/absensi/qr/scan`) + scan page in frontend
- **Alert/confirmation UX** — replace `confirm()` with proper modal all throughout the app

### Phase 14 — Cross-cutting Features
- **Notifications system** — unify topbar bell, PengumumanNotifCard, and NotifTindakan into a single notification service
- **Email service** — SMTP integration for forgot password + announcement email blast
- **File upload** — proof of payment images in keuangan, avatar/profile pictures
- **PDF export** — generate PDF for penilaian rekap, keuangan reports

### Phase 15 — Quality & DevOps
- **Backend tests** — Jest `*.spec.ts` for all 13 modules
- **Frontend tests** — component tests with React Testing Library
- **CI/CD pipeline** — GitHub Actions for lint → type-check → build → test → deploy
- **Docker production build** — multi-stage Dockerfile for backend + frontend
- **Environment config** — `.env.example`, proper secrets management
- **Error monitoring** — Sentry or similar error tracking

### Phase 16 — Real-time & Performance
- **WebSocket/SSE** — real-time notifications for new announcements, task assignments
- **Optimistic UI** — instant feedback on mutations before server confirmation
- **Data prefetching** — SWR/React Query for stale-while-revalidate caching
- **Image optimization** — next/image for all static assets

### Phase 17 — Mobile & Deployment
- **PWA support** — service worker, offline capability, install prompt
- **Mobile responsiveness audit** — all internal pages tested on mobile viewport
- **Production deployment** — VPS, Vercel, or Railway deployment
- **Domain & SSL** — production domain with HTTPS

## Codebase Health & Refactoring Plan

### Current Issues

| Issue | Impact | Files Affected |
|---|---|---|
| **Role check duplication** | `isInti`/`isPengurusBidang` logic copied verbatim | 8 pages (dashboard, proker, keaktifan, keuangan, pengumuman, bidang, kader, penilaian) |
| **Loading spinner duplication** | Identical 4-line JSX block in every page | 15 pages |
| **Save error pattern duplication** | `saveError` state + `setSaveError` + error display JSX | 10+ pages |
| **Super-admin isolates from shared hooks** | Raw `fetch()` instead of `useApi`/`useMutate` | 5 files (users, faculties, faculties/[id], bidangs, UserFormModal) |
| **Native `confirm()` for delete** | Inconsistent — `ConfirmDeleteModal` exists but unused in most pages | 5 files |
| **Monolithic pages** | 500+ line files mixing API, state, logic, JSX | `proker/page.tsx` (573L), `super-admin/faculties/[id]` (404L) |
| **Badge styling duplication** | `jabatanBadge`, `statusBadge`, `getJabatanShort` | kader page, kader detail, profil |
| **No `src/hooks/` directory** | Only `useApi`+`useMutate`+`useAuth` exist; zero domain hooks | N/A |
| **`components/shared/` has only 2 files** | No `LoadingSpinner`, `EmptyState`, `ErrorAlert` | N/A |

### Refactoring Phases

#### Fase 1 — Shared Hooks & Components (foundation, highest impact)

| # | Task | New File | Detail |
|---|---|---|---|
| R1 | `useRole()` hook | `src/hooks/useRole.ts` | Returns `{ isInti, isPengurusBidang, isAdmin, isPenilai, canEditPengumuman }`. Replaces 5+ lines of duplicated jabatan checks in 8 pages |
| R2 | `LoadingSpinner` component | `src/components/shared/LoadingSpinner.tsx` | `<LoadingSpinner />` — replaces 4-line JSX block in 15 pages |
| R3 | `useSaveError()` hook | `src/hooks/useSaveError.ts` | Returns `{ saveError, setSaveError, wrapSave(asyncFn) }` — auto try/catch + set error state. Replaces duplicated pattern in 10+ pages |
| R4 | `JabatanBadge`, `StatusBadge`, `LevelBadge` | `src/components/badges/*.tsx` | Reusable badge components with consistent styling. Used in kader list, kader detail, profil, sidebar |

**Pattern for `useRole()`:**
```typescript
// src/hooks/useRole.ts
import { useAuth } from '@/lib/auth-context';

export function useRole() {
  const { user } = useAuth();
  const j = user.jabatan;
  return {
    isInti: j === 'KETUA' || j === 'WAKIL_KETUA' || j === 'SEKBEND',
    isPengurusBidang: j === 'KEPALA_BIDANG' || j === 'WAKIL_KEPALA_BIDANG' || j === 'SEKBEND_BIDANG',
    isAdmin: user.role === 'FACULTY_ADMIN',
    isPenilai: j === 'KETUA' || j === 'WAKIL_KETUA' || j === 'SEKBEND' || j === 'KEPALA_BIDANG' || j === 'WAKIL_KEPALA_BIDANG' || j === 'SEKBEND_BIDANG',
    canEditPengumuman: j === 'KETUA' || j === 'WAKIL_KETUA' || j === 'SEKBEND',
  };
}
```

**Pattern for `useSaveError()`:**
```typescript
// src/hooks/useSaveError.ts
import { useState, useCallback } from 'react';

export function useSaveError() {
  const [saveError, setSaveError] = useState<string | null>(null);

  const wrapSave = useCallback(async (fn: () => Promise<void>, errorMsg: string) => {
    setSaveError(null);
    try { await fn(); } catch { setSaveError(errorMsg); }
  }, []);

  return { saveError, setSaveError, wrapSave };
}

// Usage in page:
// const { saveError, wrapSave } = useSaveError();
// await wrapSave(() => mutate('/api/...', { method: 'POST', body }), 'Gagal menyimpan');
// In JSX: {saveError && <ErrorAlert message={saveError} />}
```

#### Fase 2 — Split Monolithic Pages

| # | File | Split Into | Target |
|---|---|---|---|
| R5 | `proker/page.tsx` (573L) | `page.tsx` (compose, ~80L) + `ProkerList.tsx` + `TaskTab.tsx` + `ProkerCard.tsx` | <150L each |
| R6 | `super-admin/faculties/[id]/page.tsx` (404L) | `page.tsx` + 4 tab components: `FacultyOverview.tsx`, `FacultyBidangTab.tsx`, `FacultyAnggotaTab.tsx`, `FacultyProkerTab.tsx` | <120L each |
| R7 | `keaktifan/page.tsx` (254L) | `page.tsx` + `ScoreBreakdown.tsx` + `LeaderboardTable.tsx` | <120L each |
| R8 | `dashboard/page.tsx` (229L) | Extract `SuperAdminDashboard` to separate file. Consider extracting KADER layout and ADMIN layout to separate components | <120L each |

#### Fase 3 — Super-admin Module Integration

| # | Task | Detail |
|---|---|---|
| R9 | Replace raw `fetch()` with `useApi`/`useMutate` | Refactor 5 super-admin files to use shared hooks instead of manual `fetch()` + `Authorization` header |
| R10 | Centralize super-admin API calls | Create `src/services/super-admin/api.ts` with typed functions: `getUsers()`, `createUser()`, `getFaculties()`, etc. |

#### Fase 4 — Consistency & Polish

| # | Task | Detail |
|---|---|---|
| R11 | Replace `confirm()` with `ConfirmDeleteModal` | 5 files: kalender, bidang, absensi/admin, absensi/admin/[id], super-admin |
| R12 | `EmptyState` shared component | `<EmptyState message="Belum ada data." />` — replace all "Tidak ada anggota" / "Belum ada transaksi" messages |
| R13 | `ErrorAlert` shared component | `<ErrorAlert message={saveError} />` — replace duplicated `<div className="bg-primary-soft...">` across all pages |

### Target Directory Structure After Refactoring

```
src/
├── app/internal/                # Pages — thin, compose only (80-150L each)
├── lib/                         # Infrastructure (existing)
│   ├── api-client.ts            # Centralized fetch wrapper with token injection + 401 refresh
│   ├── auth-context.tsx         # AuthProvider + useAuth() hook
│   └── use-api.ts               # useApi<T>() + useMutate<T>() hooks
├── hooks/                       # Shared domain hooks (NEW)
│   ├── useRole.ts               # Role/jabatan permission checks
│   └── useSaveError.ts          # Try/catch wrapper for mutations
├── components/
│   ├── shared/                  # Generic UI components (expanded from 2 to 6+)
│   │   ├── LoadingSpinner.tsx   # Consistent loading state
│   │   ├── EmptyState.tsx       # "Belum ada data" placeholder
│   │   ├── ErrorAlert.tsx       # Error message banner
│   │   ├── ConfirmDeleteModal.tsx  (existing)
│   │   └── CollapsibleWidget.tsx   (existing)
│   ├── badges/                  # Reusable badge components (NEW)
│   │   ├── JabatanBadge.tsx     # KETUA/WAKIL/SEKBEND/KEPALA_BIDANG/etc
│   │   ├── StatusBadge.tsx      # ACTIVE/PENDING/INACTIVE/ALUMNI
│   │   └── LevelBadge.tsx       # MULA/MUDA/MADYA/PURNA
│   └── internal/               # Feature-specific components (existing)
│       ├── dashboard/           # 15 dashboard widgets
│       ├── mutabaah/            # Form, charts, history table
│       ├── kader/               # Kader CRUD modals
│       └── ...
├── data/internal/               # Types + utility functions (renamed, no "mock-" prefix)
│   ├── stats.ts, admin-stats.ts, proker-data.ts
│   ├── task-types.ts, kader-types.ts
│   ├── keuangan-utils.ts, user-types.ts
│   └── mutabaah.ts, events.ts, route-meta.ts
└── services/                    # API service layer (NEW, optional)
    └── super-admin/
        └── api.ts               # Typed functions for super-admin CRUD
```

### Metrics Target

| Metric | Before | After |
|---|---|---|
| Largest page file | 573 lines | <250 lines |
| Duplicated role checks | 8 files | 0 (use `useRole()`) |
| Duplicated loading spinner | 15 files | 0 (use `<LoadingSpinner/>`) |
| Raw `fetch()` in super-admin | 5 files | 0 (use `useApi`/`useMutate`) |
| `confirm()` for delete | 5 files | 0 (use `<ConfirmDeleteModal/>`) |
| Components in `shared/` | 2 | 6 |
| Custom hooks | 2 (`useApi`, `useMutate`) | 5+ (add `useRole`, `useSaveError`, domain hooks) |
