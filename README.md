# FlowLedger --- Project Management SaaS

A modern, multi-tenant project management platform designed to help
teams organize work, collaborate, track progress, and manage projects
from one workspace.

> **Project status:** Foundation setup and initial dashboard UI are in
> progress. Authentication, database-backed business features,
> integrations, and production hardening are planned development phases.
> Update this status as features become functional.

------------------------------------------------------------------------

## Table of Contents

-   [Overview](#overview)
-   [Goals](#goals)
-   [Planned Features](#planned-features)
-   [User Roles](#user-roles)
-   [Technology Stack](#technology-stack)
-   [Architecture](#architecture)
-   [Project Structure](#project-structure)
-   [Getting Started](#getting-started)
-   [Environment Variables](#environment-variables)
-   [Development Workflow](#development-workflow)
-   [Project Development Roadmap](#project-development-roadmap)
-   [Database Design Plan](#database-design-plan)
-   [API Design Plan](#api-design-plan)
-   [Security Checklist](#security-checklist)
-   [Testing Strategy](#testing-strategy)
-   [Deployment Plan](#deployment-plan)
-   [Git Workflow](#git-workflow)
-   [Troubleshooting](#troubleshooting)
-   [Contributing](#contributing)

------------------------------------------------------------------------

## Overview

FlowLedger is planned as a multi-tenant SaaS application. Each
organization or workspace can manage its own members, projects, and
tasks. Users should only be able to access data belonging to workspaces
they are authorized to use.

The application will provide a central dashboard, project views, task
tracking, team collaboration, notifications, and analytics.

### Main objectives

-   Build a realistic full-stack SaaS application.
-   Practice frontend, backend, database, and API architecture.
-   Implement role-based access control (RBAC).
-   Enforce tenant/workspace-level data isolation.
-   Build reusable, responsive UI components.
-   Prepare a portfolio project that demonstrates production-oriented
    engineering practices.

------------------------------------------------------------------------

## Planned Features

### 1. Authentication and account management

-   User registration and login using email and password.
-   Secure password hashing.
-   JWT-based authentication.
-   Logout and session/token handling.
-   Forgot-password and reset-password flow.
-   Email verification.
-   Google OAuth sign-in (later phase).

### 2. Workspace management

-   Create and update workspaces.
-   Workspace settings.
-   Invite members by email.
-   Accept or reject invitations.
-   Assign workspace roles.
-   Switch between workspaces.

### 3. Project management

-   Create, read, update, and delete projects.
-   Project name, description, status, start date, and due date.
-   Add or remove project members.
-   Track project progress.
-   Filter and search projects.

### 4. Task management

-   Create, update, delete, and view tasks.
-   Assign tasks to workspace members.
-   Priority: Low, Medium, High, Urgent.
-   Status: To Do, In Progress, In Review, Done.
-   Due dates and labels.
-   Subtasks and task descriptions.
-   Task filtering and sorting.

### 5. Project views

-   Kanban board.
-   List/table view.
-   Calendar view.
-   Timeline view (later phase).

### 6. Collaboration

-   Task comments.
-   Mentions.
-   File attachments.
-   Activity history.
-   Real-time updates (later phase).

### 7. Notifications

-   In-app notifications.
-   Task assignment alerts.
-   Due-date reminders.
-   Invitation notifications.
-   Email notifications.

### 8. Analytics and reports

-   Total projects and tasks.
-   Completed and pending tasks.
-   Overdue tasks.
-   Team workload.
-   Project progress.
-   Charts and date-based reports.

### 9. SaaS billing and integrations (advanced phase)

-   Subscription plans and usage limits.
-   Stripe billing and webhook handling.
-   GitHub integration.
-   Slack integration.
-   Google Calendar integration.
-   AI-powered task summaries or assistance (optional).

------------------------------------------------------------------------

## User Roles

  -----------------------------------------------------------------------
  Role                                Planned permissions
  ----------------------------------- -----------------------------------
  Owner                               Full workspace control, billing,
                                      settings, and member management

  Admin                               Manage workspace members, projects,
                                      and tasks

  Manager                             Manage assigned projects and their
                                      tasks/team

  Member                              View permitted projects and work on
                                      assigned tasks
  -----------------------------------------------------------------------

**Important:** Hiding buttons in the frontend is not authorization. The
backend must verify the user's membership and permissions for every
protected workspace resource.

------------------------------------------------------------------------

## Technology Stack

### Frontend

-   Next.js (App Router)
-   React
-   TypeScript
-   Tailwind CSS 4
-   Lucide React
-   Axios
-   TanStack Query
-   React Hook Form
-   Zod
-   Recharts
-   TanStack Table
-   dnd-kit (planned for drag-and-drop Kanban)

### Backend

-   Node.js
-   Express
-   TypeScript
-   Prisma ORM
-   JWT
-   bcryptjs
-   Zod
-   Socket.IO (planned for real-time functionality)

### Database and services

-   PostgreSQL
-   Neon (hosted PostgreSQL)
-   Resend (planned email service)
-   Cloudinary (planned file storage)
-   Redis + BullMQ (planned background jobs)
-   Stripe (planned subscriptions)

### Deployment plan

-   Frontend: Vercel or Cloudflare Pages (confirm compatibility with the
    chosen Next.js deployment mode)
-   Backend: Render or another Node.js host
-   Database: Neon
-   Redis: Upstash or another Redis provider

------------------------------------------------------------------------

## Architecture

``` text
Browser
  |
  v
Next.js Frontend
  |  UI, forms, client-side validation, API calls
  |
  v
Express REST API
  |  Authentication middleware
  |  Validation
  |  Authorization / workspace membership checks
  |  Business logic
  |
  v
Prisma ORM
  |
  v
PostgreSQL (Neon)

Optional services:
- Resend       -> transactional email
- Cloudinary   -> file uploads
- Redis/BullMQ -> background jobs
- Socket.IO    -> real-time events
- Stripe       -> subscription billing
```

### Suggested backend request lifecycle

1.  Receive request.
2.  Validate authentication token.
3.  Validate request body, params, and query.
4.  Check workspace membership and role.
5.  Execute service/business logic.
6.  Read or write data through Prisma.
7.  Return a consistent JSON response.
8.  Log unexpected errors without exposing secrets.

------------------------------------------------------------------------

## Project Structure

The structure below is a target structure. Add folders gradually as each
feature is implemented; do not create empty files for every future
feature at once.

``` text
FlowLedger/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/
│   │   │   │   ├── login/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── register/
│   │   │   │       └── page.tsx
│   │   │   ├── (dashboard)/
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── dashboard/
│   │   │   │   ├── projects/
│   │   │   │   ├── tasks/
│   │   │   │   ├── team/
│   │   │   │   ├── calendar/
│   │   │   │   ├── analytics/
│   │   │   │   └── settings/
│   │   │   ├── globals.css
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   ├── dashboard/
│   │   │   ├── projects/
│   │   │   ├── tasks/
│   │   │   └── ui/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── types/
│   ├── .env.local
│   └── package.json
│
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── utils/
│   │   └── server.ts
│   ├── .env
│   ├── package.json
│   └── tsconfig.json
│
├── .gitignore
└── README.md
```

### Folder responsibilities

  Folder           Responsibility
  ---------------- ---------------------------------------------------
  `app/`           Next.js routes, layouts, and pages
  `components/`    Reusable UI and feature components
  `hooks/`         Reusable React hooks
  `lib/`           Axios client and shared frontend utilities
  `types/`         Shared frontend TypeScript types
  `prisma/`        Prisma schema and migrations
  `routes/`        Express route definitions
  `controllers/`   HTTP request/response handling
  `services/`      Business logic and database operations
  `middleware/`    Authentication, authorization, and error handling
  `validators/`    Zod request schemas
  `config/`        Database and environment configuration

------------------------------------------------------------------------

## Getting Started

### Prerequisites

Install the following:

-   Node.js (LTS recommended)
-   npm
-   Git
-   PostgreSQL database or a Neon project
-   A code editor such as VS Code

### 1. Clone the repository

``` bash
git clone <YOUR_REPOSITORY_URL>
cd FlowLedger
```

If the project already exists locally, go to its folder:

``` bash
cd ~/work/FlowLedger
```

### 2. Install frontend dependencies

``` bash
cd frontend
npm install
```

Start the frontend:

``` bash
npm run dev
```

Open: `http://localhost:3000`

### 3. Install backend dependencies

Open another terminal:

``` bash
cd ~/work/FlowLedger/backend
npm install
```

Start the backend:

``` bash
npm run dev
```

The backend is expected to run on port `5000`, based on the current
setup.

### 4. Build the backend

``` bash
cd ~/work/FlowLedger/backend
npm run build
```

If TypeScript reports errors, fix them before moving to the next phase.

### 5. Prisma setup

If Prisma has already been initialized, configure the datasource in
`prisma/schema.prisma` and add the database URL to `.env`.

After defining the first schema:

``` bash
npx prisma format
npx prisma validate
npx prisma migrate dev --name init
npx prisma generate
```

Open Prisma Studio:

``` bash
npx prisma studio
```

Do not run an initial migration until the schema and `DATABASE_URL` are
correctly configured.

------------------------------------------------------------------------

## Environment Variables

Never commit real secrets or `.env` files to Git.

### Backend --- `backend/.env`

``` env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

DATABASE_URL="YOUR_NEON_OR_POSTGRES_CONNECTION_STRING"

JWT_SECRET="REPLACE_WITH_A_LONG_RANDOM_SECRET_AT_LEAST_32_CHARACTERS"
JWT_EXPIRES_IN="1d"
```

Add optional service variables only when the related feature is
implemented:

``` env
# Email
RESEND_API_KEY=
EMAIL_FROM=

# File uploads
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Redis / background jobs
REDIS_URL=

# Billing
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
```

### Frontend --- `frontend/.env.local`

``` env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

Use the variable name consistently in the Axios client. If your existing
code uses a different name, either keep that name or update all
references together.

Example Axios client:

``` ts
import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
```

Restart the relevant dev server after changing environment variables.

------------------------------------------------------------------------

## Development Workflow

Follow this workflow for every feature:

1.  Define the feature and acceptance criteria.
2.  Design or update the Prisma data model.
3.  Create and apply a migration if the database changes.
4.  Add Zod validation schemas.
5.  Implement service/business logic.
6.  Implement controller and routes.
7.  Add authentication and authorization checks.
8.  Test the API.
9.  Connect the frontend using the shared Axios client.
10. Add loading, empty, success, and error UI states.
11. Test desktop, tablet, and mobile layouts.
12. Run the build and commit the working feature.

**Recommended order:** backend API first for data-driven features, then
connect the frontend. For UI-only work, build the responsive interface
first and connect real data later.

------------------------------------------------------------------------

## Project Development Roadmap

Use this as the main coding checklist. Mark an item complete only after
it works and has been tested.

### Phase 1 --- Foundation

-   [x] Create Next.js frontend.
-   [x] Create Express + TypeScript backend.
-   [x] Configure backend TypeScript build.
-   [x] Create Neon PostgreSQL project.
-   [ ] Verify backend health endpoint.
-   [ ] Verify Prisma connection and schema.
-   [ ] Add centralized error handling and environment validation.

### Phase 2 --- Dashboard UI

-   [x] Create root layout and global CSS.
-   [x] Create dashboard route and initial dashboard UI.
-   [x] Create Sidebar and Header components.
-   [ ] Finish mobile sidebar open/close behavior.
-   [ ] Make all dashboard pages responsive.
-   [ ] Add reusable buttons, inputs, modals, badges, and tables.
-   [ ] Replace sample dashboard data with API data later.

### Phase 3 --- Database and Authentication

-   [ ] Design User, Workspace, and Membership models.
-   [ ] Add Prisma migrations.
-   [ ] Register endpoint.
-   [ ] Login endpoint.
-   [ ] Password hashing and verification.
-   [ ] JWT authentication middleware.
-   [ ] Current-user endpoint.
-   [ ] Logout/token strategy.
-   [ ] Frontend login and register forms.
-   [ ] Protected dashboard routes.

### Phase 4 --- Workspace and Team

-   [ ] Create workspace.
-   [ ] Get user's workspaces.
-   [ ] Update workspace.
-   [ ] Invite member.
-   [ ] Accept invitation.
-   [ ] Change member role.
-   [ ] Remove member.
-   [ ] Enforce workspace access in backend.

### Phase 5 --- Projects

-   [ ] Create project.
-   [ ] List workspace projects.
-   [ ] Project details.
-   [ ] Update project.
-   [ ] Archive or delete project.
-   [ ] Add project members.
-   [ ] Project filters and search.
-   [ ] Connect projects UI to API.

### Phase 6 --- Tasks and Kanban

-   [ ] Create task.
-   [ ] List and filter tasks.
-   [ ] Update task.
-   [ ] Delete task.
-   [ ] Assign task.
-   [ ] Set priority and due date.
-   [ ] Add labels.
-   [ ] Add subtasks.
-   [ ] Implement Kanban drag-and-drop.
-   [ ] Persist status changes through the API.

### Phase 7 --- Collaboration

-   [ ] Task comments.
-   [ ] Mentions.
-   [ ] File attachments.
-   [ ] Activity logs.
-   [ ] Real-time updates with Socket.IO.

### Phase 8 --- Notifications and Calendar

-   [ ] In-app notifications.
-   [ ] Mark notification as read.
-   [ ] Due-date reminders.
-   [ ] Email notifications.
-   [ ] Calendar task view.

### Phase 9 --- Analytics

-   [ ] Dashboard metrics from database.
-   [ ] Project progress charts.
-   [ ] Task status charts.
-   [ ] Overdue task report.
-   [ ] Team workload report.
-   [ ] Date filters.

### Phase 10 --- SaaS and Integrations

-   [ ] Define subscription plans.
-   [ ] Add Stripe checkout.
-   [ ] Verify Stripe webhook signatures.
-   [ ] Enforce plan limits on backend.
-   [ ] Add selected third-party integrations.

### Phase 11 --- Quality and Deployment

-   [ ] Unit tests for services.
-   [ ] API integration tests.
-   [ ] Authorization and tenant-isolation tests.
-   [ ] Frontend responsive testing.
-   [ ] Accessibility review.
-   [ ] Production environment variables.
-   [ ] Deploy backend.
-   [ ] Deploy frontend.
-   [ ] Configure production CORS.
-   [ ] Verify production database and migrations.
-   [ ] Add monitoring and error logging.
-   [ ] Update README screenshots and live demo URL.

------------------------------------------------------------------------

## Database Design Plan

Start with the following core entities. Final fields and relations
should be confirmed while creating the Prisma schema.

  -----------------------------------------------------------------------
  Model                               Purpose
  ----------------------------------- -----------------------------------
  `User`                              Account and profile information

  `Workspace`                         Organization or team workspace

  `Membership`                        User-to-workspace relationship and
                                      role

  `Invitation`                        Pending workspace invitations

  `Project`                           Workspace project

  `ProjectMember`                     Project membership, if
                                      project-level membership is needed

  `Task`                              Work item inside a project

  `Subtask`                           Child task

  `Label`                             Reusable task label

  `TaskLabel`                         Task-to-label relationship

  `Comment`                           Task discussion

  `Attachment`                        Uploaded file metadata

  `ActivityLog`                       Record of important actions

  `Notification`                      User notification

  `Subscription`                      Workspace billing plan and status
  -----------------------------------------------------------------------

### Important data rules

-   Every workspace-owned record must be linked to a workspace directly
    or through a parent record.
-   A user can belong to multiple workspaces.
-   Use a `Membership` model for workspace roles.
-   Use database foreign keys and appropriate unique constraints.
-   Use timestamps such as `createdAt` and `updatedAt`.
-   Decide whether deletion should be soft delete or hard delete for
    each entity.
-   Do not trust a `workspaceId` sent by the frontend without checking
    membership and access.

------------------------------------------------------------------------

## API Design Plan

Use a versioned API prefix:

``` text
/api/v1
```

Suggested endpoints (implement gradually):

  Method   Endpoint                                 Purpose
  -------- ---------------------------------------- ------------------------
  POST     `/auth/register`                         Register
  POST     `/auth/login`                            Login
  GET      `/auth/me`                               Current user
  POST     `/workspaces`                            Create workspace
  GET      `/workspaces`                            List user's workspaces
  GET      `/workspaces/:workspaceId`               Workspace details
  POST     `/workspaces/:workspaceId/invitations`   Invite member
  GET      `/workspaces/:workspaceId/members`       List members
  GET      `/workspaces/:workspaceId/projects`      List projects
  POST     `/workspaces/:workspaceId/projects`      Create project
  GET      `/projects/:projectId`                   Project details
  PATCH    `/projects/:projectId`                   Update project
  DELETE   `/projects/:projectId`                   Delete/archive project
  GET      `/projects/:projectId/tasks`             List project tasks
  POST     `/projects/:projectId/tasks`             Create task
  PATCH    `/tasks/:taskId`                         Update task
  DELETE   `/tasks/:taskId`                         Delete task
  GET      `/tasks/:taskId/comments`                List comments
  POST     `/tasks/:taskId/comments`                Add comment
  GET      `/notifications`                         List notifications
  PATCH    `/notifications/:notificationId/read`    Mark as read

Choose a consistent response format, for example:

``` json
{
  "success": true,
  "message": "Project created successfully",
  "data": {}
}
```

For errors, return an appropriate HTTP status and a safe message. Never
send stack traces, password hashes, secrets, or raw internal errors to
the client.

------------------------------------------------------------------------

## Security Checklist

-   [ ] Hash passwords with bcryptjs using an appropriate work factor.
-   [ ] Keep JWT and database secrets only in environment variables.
-   [ ] Validate all incoming request data with Zod.
-   [ ] Authenticate protected routes.
-   [ ] Authorize every workspace/project/task operation.
-   [ ] Verify tenant membership on the backend.
-   [ ] Restrict CORS to known frontend origins in production.
-   [ ] Add rate limiting to authentication endpoints.
-   [ ] Avoid exposing sensitive user fields.
-   [ ] Validate file type and size before upload.
-   [ ] Verify third-party webhook signatures.
-   [ ] Use HTTPS in production.
-   [ ] Log security-relevant events safely.

------------------------------------------------------------------------

## Testing Strategy

Test each feature at three levels:

1.  **Unit tests:** business logic and utility functions.
2.  **API integration tests:** routes, validation, authentication,
    database behavior.
3.  **Manual UI tests:** desktop, tablet, mobile, loading, empty,
    success, and error states.

Critical scenarios:

-   User A cannot read User B's private workspace.
-   A member cannot perform owner-only actions.
-   A task cannot be updated by a user without access to its workspace.
-   Invalid or expired tokens are rejected.
-   Invalid request data returns validation errors.
-   A deleted or archived resource behaves consistently.

------------------------------------------------------------------------

## Deployment Plan

Suggested deployment sequence:

1.  Create production PostgreSQL database in Neon.
2.  Configure production backend environment variables.
3.  Deploy Express backend to Render or another Node.js host.
4.  Run Prisma migrations against production using the intended
    deployment process.
5.  Configure frontend API URL to the deployed backend.
6.  Deploy frontend to a host compatible with the chosen Next.js
    features.
7.  Add the frontend production origin to backend CORS configuration.
8.  Test registration, login, workspace isolation, projects, and tasks
    in production.
9.  Add custom domain and HTTPS if available.

Never paste database URLs, JWT secrets, API keys, or access tokens into
GitHub, screenshots, or public issue reports.

------------------------------------------------------------------------

## Git Workflow

Use small, feature-based commits:

``` bash
git status
git add .
git commit -m "feat: add authentication API"
git push
```

Suggested commit prefixes:

-   `feat:` new feature
-   `fix:` bug fix
-   `ui:` UI or styling update
-   `refactor:` code restructuring
-   `docs:` documentation
-   `test:` tests
-   `chore:` tooling or maintenance

Create a branch for larger features:

``` bash
git switch -c feat/authentication
```

------------------------------------------------------------------------

## Troubleshooting

### Frontend does not start

``` bash
cd frontend
npm install
npm run dev
```

Check that port `3000` is available.

### Backend does not start

``` bash
cd backend
npm install
npm run dev
```

Check `.env`, the configured port, and terminal error output.

### TypeScript build fails

``` bash
cd backend
npm run build
```

Read the first TypeScript error and fix it before addressing later
dependent errors.

### Prisma cannot connect

-   Confirm `DATABASE_URL` is in `backend/.env`.
-   Confirm the Neon database is active and the connection string is
    correct.
-   Ensure the connection string is not wrapped in extra quotes inside
    the actual value.
-   Check network access and SSL requirements.
-   Run:

``` bash
npx prisma validate
npx prisma generate
```

### Frontend cannot call backend

-   Confirm the backend is running.
-   Confirm `NEXT_PUBLIC_API_URL`.
-   Confirm the backend CORS origin includes the frontend URL.
-   Check browser Network and Console tabs.
-   Restart the frontend after editing `.env.local`.

------------------------------------------------------------------------

## Contributing

1.  Create a feature branch.
2.  Keep changes focused.
3.  Follow existing TypeScript and naming conventions.
4.  Validate inputs and authorization on the backend.
5.  Test the feature before committing.
6.  Update this README when functionality or setup changes.

------------------------------------------------------------------------

## Project Information

-   **Project:** FlowLedger
-   **Type:** Full-stack Project Management SaaS
-   **Frontend:** Next.js, React, TypeScript, Tailwind CSS
-   **Backend:** Node.js, Express, TypeScript
-   **Database:** PostgreSQL with Prisma
-   **Status:** Under development

### Future README updates

When the project becomes functional, add:

-   Dashboard screenshots.
-   Live demo URL.
-   API documentation link.
-   Test coverage details.
-   Installation notes for production.
-   Contributors and acknowledgements.

------------------------------------------------------------------------

**Built as a full-stack SaaS learning and portfolio project.**
