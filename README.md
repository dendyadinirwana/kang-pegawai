# People — Internal Employee Profile & Monitoring Dashboard

An internal HR dashboard for managing employee profiles, tracking projects, monitoring work outputs, and exporting data. Built with a premium, editorial design inspired by claude.ai.

## Features

### Core Modules
- **Dashboard** — Organization overview with stat cards and interactive charts (division breakdown, employee status, hiring timeline, skill radar, project status, output categories, top contributors)
- **Employee Directory** — Searchable, filterable employee list with sorting by name or join date
- **Employee Profiles** — Full profiles with bio, contact info, skills, education, certifications, tools, languages, work experience timeline, related projects, and work outputs
- **Project Management** — Project listing with status filters, project detail with team members, deliverables, tools, and linked work outputs
- **Work Outputs** — Deliverable and contribution tracking with category filters and author/project associations

### Export Features (Sprint 3)
- **ATS CV Preview & Export** — View a clean, ATS-friendly CV for any employee and export as XLSX. Includes professional summary, work experience, skills, education, certifications, projects, and achievements
- **HR Export Center** — Central hub for generating XLSX exports:
  - Employee data (filterable by division and skill)
  - Project data (all projects with team members and deliverables)
  - Work output data (all deliverables with author and project context)
- **Export History** — Logged export activity showing file name, type, timestamp, record count, and filters used

### Design & UX
- Premium, calm, editorial aesthetic
- Playfair Display headings, Inter body text
- Framer Motion page and element animations
- Responsive layout with collapsible sidebar
- Skeleton loading states for all data-driven pages
- Empty states with helpful guidance

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, TypeScript, Tailwind CSS, Framer Motion |
| Routing | Wouter |
| State | TanStack React Query v5 |
| UI Components | Shadcn/ui |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Express.js |
| Data | In-memory storage (MemStorage) |
| Export | xlsx (SheetJS) |
| Validation | Zod |

## Getting Started

### Prerequisites
- Node.js 20+

### Run
```bash
npm install
npm run dev
```

The app starts on port 5000, serving both the Express API and the Vite frontend.

## Structure Overview

```
client/src/
  components/       # Reusable UI components (sidebar, avatar, badges, etc.)
  pages/            # Page components (dashboard, employee, project, export, etc.)
  hooks/            # Custom React hooks
  lib/              # Query client and utilities
server/
  routes.ts         # REST API endpoints + XLSX export endpoints
  storage.ts        # In-memory data store with seed data
shared/
  schema.ts         # Zod schemas and TypeScript types
```

## API Reference

### Employees
- `GET /api/employees` — List all employees
- `GET /api/employees/:id` — Get employee by ID
- `POST /api/employees` — Create employee
- `PATCH /api/employees/:id` — Update employee
- `DELETE /api/employees/:id` — Delete employee

### Experiences
- `GET /api/experiences?employeeId=` — List experiences (optional filter)
- `POST /api/experiences` — Create experience
- `PATCH /api/experiences/:id` — Update experience
- `DELETE /api/experiences/:id` — Delete experience

### Work Outputs
- `GET /api/work-outputs?employeeId=` — List outputs (optional filter)
- `POST /api/work-outputs` — Create output
- `PATCH /api/work-outputs/:id` — Update output
- `DELETE /api/work-outputs/:id` — Delete output

### Projects
- `GET /api/projects` — List all projects
- `GET /api/projects/:id` — Get project by ID
- `POST /api/projects` — Create project
- `PATCH /api/projects/:id` — Update project
- `DELETE /api/projects/:id` — Delete project

### Exports
- `GET /api/exports/employees?division=&skill=` — Export employees as XLSX
- `GET /api/exports/projects` — Export projects as XLSX
- `GET /api/exports/work-outputs` — Export work outputs as XLSX
- `GET /api/exports/ats-cv/:employeeId` — Export employee ATS CV as XLSX
- `GET /api/export-logs` — List export history

## Seed Data

The app comes pre-loaded with realistic data:
- 18 employees across 9 divisions
- 12 work experiences
- 8 projects (3 active, 4 completed, 1 planning)
- 16 work outputs across 7 categories

## Sprint History

- **Sprint 1**: Foundation — employee directory, profiles, dashboard, CRUD operations
- **Sprint 2**: Modules — experience timeline, work outputs, projects, enhanced dashboard charts
- **Sprint 3**: Exports & MVP — ATS CV preview/export, HR export center, export logging, final polish
