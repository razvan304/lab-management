# LabManager — Laboratory Equipment Management & Booking Platform

A web-based platform for centralizing laboratory equipment management. Users can browse equipment, check availability, and reserve equipment for specific time intervals. Administrators can manage equipment, laboratories, bookings, and users.

## Purpose

This project is developed as part of a master's dissertation. It serves as a functional MVP (Minimum Viable Product) for managing laboratory equipment reservations in an academic or research environment.

## Technologies Used

| Technology | Purpose |
|---|---|
| **Next.js 16** (App Router) | Full-stack React framework with server-side rendering |
| **TypeScript** | Type-safe JavaScript |
| **Tailwind CSS 4** | Utility-first CSS framework |
| **PostgreSQL 16** | Relational database |
| **Prisma 7** | Type-safe ORM for database access |
| **NextAuth.js v5** | Authentication with JWT sessions |
| **Zod** | Runtime validation for forms and server actions |
| **Docker Compose** | Local development database |
| **Lucide React** | Icon library |
| **date-fns** | Date utility library |

## Architecture

### Technical Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENT LAYER                            │
│  Next.js App Router (React Server Components + Client)      │
│  - Pages & Layouts (Server Components)                      │
│  - Interactive Forms (Client Components)                    │
│  - Tailwind CSS for styling                                 │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                     SERVER LAYER                             │
│  - Server Actions (src/actions/) for mutations              │
│  - API Routes for NextAuth endpoints                        │
│  - Auth Guards (requireAuth, requireAdmin)                  │
│  - Zod Validation (src/lib/validations.ts)                  │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                  DATABASE LAYER                              │
│  - Prisma ORM with PostgreSQL                               │
│  - Schema: User, Laboratory, Equipment, Booking,            │
│            MaintenanceLog                                    │
│  - Singleton Prisma Client (src/lib/prisma.ts)              │
└─────────────────────────────────────────────────────────────┘
```

**Authentication Module:** NextAuth.js v5 with credentials provider, JWT session strategy, and bcrypt password hashing.

**Role-Based Access Control:** Two roles (ADMIN, USER). Middleware protects authenticated routes. Server-side guards (`requireAdmin`) protect admin pages and actions.

**Booking/Reservation Module:** Server actions validate time overlaps, equipment availability, and user permissions before creating bookings. Equipment under maintenance or inactive cannot be booked.

## Project Structure

```
lab-management/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Demo seed data
├── src/
│   ├── actions/               # Server actions (mutations)
│   │   ├── bookings.ts
│   │   ├── equipment.ts
│   │   └── laboratories.ts
│   ├── app/
│   │   ├── (protected)/       # Authenticated route group
│   │   │   ├── admin/         # Admin-only pages
│   │   │   │   ├── bookings/
│   │   │   │   ├── equipment/
│   │   │   │   ├── laboratories/
│   │   │   │   └── users/
│   │   │   ├── bookings/      # User bookings
│   │   │   ├── dashboard/     # Dashboard
│   │   │   ├── equipment/     # Equipment browsing
│   │   │   └── layout.tsx     # Sidebar layout
│   │   ├── api/auth/          # NextAuth API routes
│   │   ├── login/             # Login page
│   │   ├── globals.css
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Landing page
│   ├── components/
│   │   ├── ui/                # Reusable UI primitives
│   │   ├── equipment-form.tsx
│   │   ├── laboratory-form.tsx
│   │   ├── providers.tsx
│   │   ├── sidebar.tsx
│   │   └── status-badge.tsx
│   ├── lib/
│   │   ├── auth-guard.ts      # Route protection helpers
│   │   ├── auth.ts            # NextAuth configuration
│   │   ├── prisma.ts          # Prisma client singleton
│   │   ├── utils.ts           # Utility functions
│   │   └── validations.ts     # Zod schemas
│   ├── middleware.ts          # NextAuth middleware
│   └── types/
│       └── next-auth.d.ts     # Type augmentations
├── docker-compose.yml         # PostgreSQL container
├── .env.example               # Environment template
└── package.json
```

## Fresh Clone Setup

### Prerequisites

Install these once on the machine:

- **Node.js LTS** with npm
- **Docker Desktop** or Docker Engine with Docker Compose
- **Git**

On Windows, you can check for these tools and install missing ones with:

```powershell
.\scripts\bootstrap-windows.ps1
```

Use the direct PowerShell command above when Node/npm might not be installed yet. The `npm run bootstrap:win` shortcut only works after npm is available.

If anything is missing, run:

```powershell
.\scripts\bootstrap-windows.ps1 -InstallMissing
```

The script uses Windows Package Manager (`winget`) where possible. Docker Desktop may still need to be opened manually after installation, and you may need to close/reopen PowerShell so PATH changes are picked up.

To install missing tools and then run project setup when no restart is needed:

```powershell
.\scripts\bootstrap-windows.ps1 -InstallMissing -RunProjectSetup
```

### First Run After Cloning

On Windows PowerShell:

```powershell
npm run setup:win
```

On macOS/Linux/Git Bash:

```bash
npm run setup:unix
```

The setup script will:

- create `.env` from `.env.example` if it does not already exist
- install packages from `package-lock.json`
- start PostgreSQL with Docker Compose
- generate Prisma Client
- sync the PostgreSQL schema with Prisma
- seed demo data

Then start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To skip demo seed data:

```powershell
.\scripts\setup.ps1 -SkipSeed
```

```bash
bash scripts/setup.sh --skip-seed
```

## Push This Project To GitHub

This folder is not currently a Git repository. To publish it:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

Do not commit `.env`, `node_modules`, `.next`, or Docker database volumes. They are intentionally ignored. Commit `.env.example`, `package.json`, `package-lock.json`, `docker-compose.yml`, `prisma/`, `src/`, and `scripts/`.

## Manual Setup

### Prerequisites

- **Node.js** 18+ (recommended: 20+)
- **Docker** and Docker Compose (for PostgreSQL)
- **npm** (included with Node.js)

### 1. Install Dependencies

```bash
npm ci
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

The default `.env` works with the Docker Compose database. For a custom PostgreSQL instance, update `DATABASE_URL`.

For production, generate a proper `AUTH_SECRET`:
```bash
openssl rand -base64 32
```

### 3. Start the Database

```bash
docker compose up -d
```

This starts a PostgreSQL 16 container on port 5432.

### 4. Run Database Migrations

```bash
npm run db:push
```

This creates all database tables based on the Prisma schema.

### 5. Generate Prisma Client

```bash
npx prisma generate
```

### 6. Seed the Database

```bash
npm run db:seed
```

This creates demo users, laboratories, equipment, and bookings.

### 7. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@lab.com | admin123 |
| Professor | profesor@lab.com | prof123 |
| User | maria@student.com | user123 |
| User | ion@student.com | user123 |

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run bootstrap:win` | Check required Windows tools before setup |
| `npm run setup:win` | First-run setup for Windows PowerShell |
| `npm run setup:unix` | First-run setup for macOS/Linux/Git Bash |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:migrate` | Run database migrations |
| `npm run db:push` | Push schema to database (no migration) |
| `npm run db:seed` | Seed database with demo data |
| `npm run db:studio` | Open Prisma Studio (database GUI) |

## Current Features

- [x] User authentication with email/password (JWT sessions)
- [x] Role-based access control (Admin / User)
- [x] Dashboard with equipment and booking statistics
- [x] Equipment listing with search and filtering
- [x] Equipment detail page with specifications and upcoming bookings
- [x] Booking creation with overlap validation
- [x] User booking management (view, cancel)
- [x] Admin: CRUD operations for equipment
- [x] Admin: CRUD operations for laboratories
- [x] Admin: View and manage all bookings (approve/reject/cancel)
- [x] Admin: View all users
- [x] Responsive sidebar navigation
- [x] Mobile-friendly layout
- [x] Protected routes and admin guards
- [x] Form validation with Zod
- [x] Seed data for demonstration

## Design Assumptions

1. **Direct booking:** Bookings are automatically approved (status = APPROVED) to simplify the initial flow. The status field supports PENDING/APPROVED/REJECTED for future approval workflows.
2. **Credentials auth:** Using email/password authentication for simplicity. Can be extended to OAuth providers later.
3. **Equipment status:** Equipment status is managed manually by admins. A future improvement could automatically update status based on active bookings.
4. **Single timezone:** All dates are stored and displayed in UTC. Timezone handling can be added later.
5. **No file uploads:** Image and manual URLs are stored as text fields. File upload functionality is planned as a future feature.

## Future Improvements

- [ ] QR code generation for each equipment item
- [ ] Equipment usage history and analytics
- [ ] Maintenance notifications and scheduling
- [ ] File upload for manuals, images, and documents
- [ ] Calendar view for reservations (weekly/monthly)
- [ ] Email notifications for booking confirmations and reminders
- [ ] Advanced analytics dashboard with usage charts
- [ ] Export reports as PDF or CSV
- [ ] Mobile application integration (PWA or React Native)
- [ ] Multi-language support (i18n)
- [ ] Approval workflow with email notifications
- [ ] Equipment availability calendar on detail page
- [ ] Bulk booking for recurring experiments
- [ ] Integration with university/institution LDAP/SSO
- [ ] Audit log for all administrative actions
- [ ] Equipment depreciation tracking
- [ ] Budget and cost allocation per department
- [ ] Waitlist functionality for popular equipment
