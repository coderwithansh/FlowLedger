# FlowLedger -- Frontend

FlowLedger is a workspace-based project and task management application.
This repository contains the frontend built with **Next.js App Router**,
**React**, and **TypeScript**. It connects to the FlowLedger REST API
for authentication, workspaces, projects, tasks, team management,
activity, and notifications.

## Features

-   **Authentication:** User registration, login, and protected
    dashboard routes.
-   **Dashboard:** Workspace overview and project/task activity.
-   **Workspaces:** Select and manage the active workspace, including
    workspace settings.
-   **Projects:** Create, view, update, delete, and filter projects.
-   **Project details:** View project information and manage its tasks.
-   **Tasks:** Create, update, delete, filter, and manage task status,
    priority, and assignees.
-   **Team management:** View workspace members, add members, update
    roles, and remove members.
-   **Calendar:** View tasks by due date.
-   **Analytics:** View project and task statistics.
-   **Notifications:** View notifications, filter unread items, and mark
    notifications as read.
-   **Responsive layout:** Dashboard navigation supports desktop and
    mobile layouts.

## Tech stack

-   [Next.js](https://nextjs.org/) 16 (App Router)
-   [React](https://react.dev/) 19
-   [TypeScript](https://www.typescriptlang.org/)
-   [Tailwind CSS](https://tailwindcss.com/)
-   [TanStack Query](https://tanstack.com/query/latest) for server-state
    fetching and caching
-   [Zustand](https://zustand.docs.pmnd.rs/) for client-side state
-   [Lucide React](https://lucide.dev/) for icons

## Requirements

Install the following before running the frontend:

-   Node.js (use a current LTS release)
-   npm
-   The FlowLedger backend running locally, unless you are connecting to
    another deployed API

## Getting started

### 1. Open the frontend directory

``` bash
cd /Users/anshkumardewangan/project/FlowLedger/frontend
```

If you have cloned the repository to another location, use your own
frontend directory path.

### 2. Install dependencies

``` bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the frontend root (the same directory as
`package.json`) and add:

``` env
NEXT_PUBLIC_API_URL=http://localhost:5001/api/v1
```

`NEXT_PUBLIC_API_URL` is the base URL used by the frontend to
communicate with the backend. Change it when using a different backend
host or deployment URL.

Do not put private secrets in variables prefixed with `NEXT_PUBLIC_`;
these values are exposed to the browser.

### 4. Start the backend

Start the FlowLedger backend in a separate terminal. In the current
local development setup, the backend runs on port `5001`.

``` bash
cd /Users/anshkumardewangan/project/FlowLedger/backend
npm run dev
```

Make sure the backend environment is configured and its database
connection is available.

### 5. Start the frontend

In another terminal:

``` bash
cd /Users/anshkumardewangan/project/FlowLedger/frontend
npm run dev
```

Open <http://localhost:3000>.

## Available scripts

Run these commands from the `frontend` directory.

  -----------------------------------------------------------------------
  Command                             Description
  ----------------------------------- -----------------------------------
  `npm run dev`                       Start the Next.js development
                                      server.

  `npm run build`                     Create an optimized production
                                      build and check TypeScript.

  `npm run start`                     Start the production server after a
                                      successful build.

  `npm run lint`                      Run the lint script if it is
                                      configured in `package.json`.
  -----------------------------------------------------------------------

## Main application routes

  Route                     Purpose
  ------------------------- -------------------------------------
  `/`                       Application entry route
  `/register`               Create an account
  `/login`                  Sign in
  `/forgot-password`        Password recovery page
  `/dashboard`              Workspace dashboard
  `/projects`               Project list and management
  `/projects/[projectId]`   Project details and task management
  `/tasks`                  Workspace task management
  `/team`                   Workspace team members and roles
  `/calendar`               Calendar view of tasks
  `/analytics`              Project and task analytics
  `/notifications`          Notification center
  `/settings`               User and workspace settings

Some routes require authentication. The dashboard layout redirects
unauthenticated users to the login page.

## Project structure

The frontend uses the Next.js `src` directory and App Router.

``` text
frontend/
├── public/                  # Static assets
├── src/
│   ├── app/                 # App Router pages and layouts
│   │   ├── (dashboard)/     # Protected dashboard routes
│   │   ├── login/
│   │   ├── register/
│   │   └── ...
│   ├── components/          # Reusable UI and layout components
│   ├── constants/           # Shared navigation and constants
│   ├── context/             # React context providers
│   ├── hooks/               # Data-fetching and application hooks
│   ├── services/            # API service functions
│   ├── store/               # Zustand stores
│   └── types/               # TypeScript types
├── .env.local               # Local environment variables (not committed)
├── package.json
└── README.md
```

## Frontend and backend integration

The frontend communicates with the backend through API service modules.
TanStack Query hooks manage server data, caching, and query
invalidation. Authentication state is managed through the application's
auth context, while the selected workspace is maintained in the
workspace store.

For local development, ensure:

1.  The backend is running and reachable.
2.  `NEXT_PUBLIC_API_URL` points to the correct backend API base URL.
3.  The backend CORS configuration permits the frontend origin, normally
    `http://localhost:3000`.
4.  You are signed in before opening protected dashboard features.

## Production build

To verify the frontend before deployment:

``` bash
npm run build
```

To run the production build locally:

``` bash
npm run start
```

The production server uses the port configured by Next.js (normally
`3000`).

## Troubleshooting

### API requests fail

-   Confirm the backend is running.
-   Check the value of `NEXT_PUBLIC_API_URL` in `.env.local`.
-   Confirm the backend CORS configuration allows the frontend origin.
-   Restart the frontend after changing `.env.local`.

### Login or protected pages do not work

-   Confirm the backend authentication API is available.
-   Check the browser developer console and the backend terminal for
    errors.
-   Sign in again if the authentication session has expired.

### Changes to environment variables are not reflected

Stop and restart the Next.js development server after editing
`.env.local`.

## Development status

The frontend production build has completed successfully in the current
development environment. End-to-end testing with the backend should
still be performed for each major flow, including authentication,
workspace selection, projects, tasks, team roles, notifications, and
settings.

## License

Add the project's chosen license here before distributing or publishing
the repository.
