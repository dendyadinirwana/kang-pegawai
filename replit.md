# People - Employee Directory & Monitoring Dashboard

## Overview
Internal employee profile and monitoring dashboard built with React, Express, and Tailwind CSS. Sprint 1 MVP provides the core employee directory, profiles, and organizational overview.

## Architecture
- **Frontend**: React + TypeScript + Tailwind CSS + Framer Motion + Wouter routing
- **Backend**: Express.js with in-memory storage (MemStorage)
- **Shared**: Zod schemas for type safety between client and server
- **UI Library**: Shadcn/ui components with custom theme tokens
- **Typography**: Playfair Display (headings), Inter (body text)

## Project Structure
```
client/src/
  components/
    ui/              # Shadcn base components
    app-sidebar.tsx  # Navigation sidebar
    page-container.tsx # Page layout wrapper
    stat-card.tsx    # Dashboard stat cards
    section-header.tsx # Section headers
    employee-avatar.tsx # Avatar with color-coded initials
    status-badge.tsx # Employment status badges
    empty-state.tsx  # Empty state display
    search-filter-bar.tsx # Search and filter controls
  pages/
    dashboard.tsx    # Main dashboard with stats
    employee-list.tsx # Employee directory with search/filter
    employee-detail.tsx # Full employee profile view
    employee-edit.tsx # Create/edit employee form
  hooks/
  lib/
server/
  routes.ts          # API endpoints
  storage.ts         # In-memory storage with seed data
shared/
  schema.ts          # Zod schemas and TypeScript types
```

## API Endpoints
- `GET /api/employees` - List all employees
- `GET /api/employees/:id` - Get single employee
- `POST /api/employees` - Create employee
- `PATCH /api/employees/:id` - Update employee
- `DELETE /api/employees/:id` - Delete employee

## Data Model
Employee has: employeeId, fullName, profilePhoto, email, phone, title, division, employmentStatus, workLocation, joinDate, bio, skills[], interests[], tools[], languages[], education[], certifications[], linkedIn, portfolio, atsSummary

## Running
`npm run dev` starts both Express backend and Vite frontend dev server.

## Sprint 2 Candidates
- Authentication & roles
- Export features
- Projects module
- PostgreSQL persistence
- Activity/audit logging
- Team/org chart views
- Advanced analytics
