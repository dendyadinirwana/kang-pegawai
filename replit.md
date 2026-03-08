# People - Employee Directory & Monitoring Dashboard

## Overview
Internal employee profile and monitoring dashboard built with React, Express, and Tailwind CSS. Provides employee directory, profiles, work experience tracking, work outputs, project management, organizational analytics, ATS CV export, and XLSX HR export center.

## Architecture
- **Frontend**: React + TypeScript + Tailwind CSS + Framer Motion + Wouter routing
- **Backend**: Express.js with in-memory storage (MemStorage)
- **Shared**: Zod schemas for type safety between client and server
- **UI Library**: Shadcn/ui components with custom theme tokens
- **Charts**: Recharts (bar, pie/donut, line, radar)
- **Export**: xlsx package for XLSX file generation
- **Typography**: Playfair Display (headings), Inter (body text)
- **Design**: claude.ai-inspired — minimal, editorial, spacious, premium, warm earthy palette
- **Dark Mode**: Class-based dark mode toggle (default: dark). ThemeProvider context + useTheme hook. Warm brown/amber palette in dark, warm cream/tan in light. Toggle in sidebar footer.
- **Authentication**: Session-based login with username/password (bcryptjs hashing, express-session). Default user: admin/admin123. Registration supported.
- **i18n**: react-i18next with Bahasa Indonesia (primary, default) and English (US). Language toggle in sidebar footer. Translations at client/src/locales/{id,en}.json. All UI strings use t() calls.

## Project Structure
```
client/src/
  components/
    ui/              # Shadcn base components
    app-sidebar.tsx  # Navigation sidebar with dark mode toggle
    theme-provider.tsx # ThemeProvider context + useTheme hook for dark/light mode
    page-container.tsx # Page layout wrapper
  hooks/
    use-auth.ts      # Auth state hook (useAuth)
  pages/
    auth-page.tsx    # Login/register page
    stat-card.tsx    # Dashboard stat cards
    section-header.tsx # Section headers
    employee-avatar.tsx # Avatar with color-coded initials (xs/sm/md/lg/xl)
    status-badge.tsx # Employment status badges
    empty-state.tsx  # Empty state display
    search-filter-bar.tsx # Search and filter controls
  pages/
    dashboard.tsx    # Main dashboard with stats + recharts (bar, donut, line, radar)
    employee-list.tsx # Employee directory with search/filter
    employee-detail.tsx # Full profile with experience timeline, work outputs, related projects, ATS CV button
    employee-edit.tsx # Create/edit employee form
    ats-cv-preview.tsx # ATS-friendly CV preview with export
    project-list.tsx # Project grid with status filter
    project-detail.tsx # Project detail with team, deliverables, tools, outputs
    project-edit.tsx # Create/edit project with member selector
    work-output-list.tsx # Work output grid with category filter
    work-output-edit.tsx # Create/edit work output form
    experience-edit.tsx # Create/edit experience form
    export-center.tsx # HR export center with XLSX exports and logs
  hooks/
  lib/
server/
  routes.ts          # API endpoints for all entities + export endpoints
  storage.ts         # In-memory storage with seed data (18 employees, 8 projects, 16 outputs, 12 experiences)
shared/
  schema.ts          # Zod schemas and TypeScript types (Employee, Experience, WorkOutput, Project, ExportLog)
```

## API Endpoints
- `POST /api/auth/login` — login with { username, password }
- `POST /api/auth/register` — register with { username, password }
- `POST /api/auth/logout` — destroy session
- `GET /api/auth/me` — get current user or 401
- All other `/api/*` routes require authentication (401 if not logged in)
- `GET/POST /api/employees`, `GET/PATCH/DELETE /api/employees/:id`
- `GET/POST /api/experiences`, `GET/PATCH/DELETE /api/experiences/:id` (supports ?employeeId filter)
- `GET/POST /api/work-outputs`, `GET/PATCH/DELETE /api/work-outputs/:id` (supports ?employeeId filter)
- `GET/POST /api/projects`, `GET/PATCH/DELETE /api/projects/:id`
- `GET /api/export-logs` — list export history
- `GET /api/exports/employees?division=&skill=` — XLSX export of employees with optional filters
- `GET /api/exports/projects` — XLSX export of all projects
- `GET /api/exports/work-outputs` — XLSX export of all work outputs
- `GET /api/exports/ats-cv/:employeeId` — ATS CV XLSX export for a specific employee

## Data Models
- **User**: id, username, password (hashed with bcryptjs)
- **Employee**: employeeId, fullName, profilePhoto, email, phone, title, division, employmentStatus, workLocation, joinDate, bio, skills[], interests[], tools[], languages[], education[], certifications[], linkedIn, portfolio, atsSummary
- **Experience**: employeeId, company, role, startDate, endDate?, description, achievements[]
- **WorkOutput**: employeeId, title, category, description, date, projectId?, attachmentUrl?, contributionSummary
- **Project**: name, description, startDate, endDate?, status (planning|active|on-hold|completed|cancelled), ownerId, memberIds[], deliverables[], tools[]
- **ExportLog**: exportType (ats-cv|employees-xlsx|projects-xlsx|work-outputs-xlsx), fileName, createdAt, filtersUsed?, recordCount

## Key Patterns
- `apiRequest(method, url, data)` for mutations
- Query keys use arrays for cache segments: `["/api/employees", id]`
- SearchFilterBar requires `key` property on filter objects
- EmployeeAvatar supports sizes: xs, sm, md, lg, xl
- XLSX exports generated server-side using `xlsx` package, streamed as binary downloads
- Export logs tracked in memory, displayed in Export Center

## Running
`npm run dev` starts both Express backend and Vite frontend dev server on port 5000.
