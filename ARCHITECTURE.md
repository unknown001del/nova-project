# Nova App Builder Architecture

## 1. Overview

Nova is a local-first React + Vite application for building, previewing, and deploying app blueprints in a premium dark workspace. The product combines:

- a marketing/landing experience (`Welcome`)
- an auth and onboarding layer (`AuthOverlay`, `AuthContext`)
- a planning stage (`BertinPlanner`) that turns plain-language intent into structured app requirements
- a workspace IDE-like screen with editor, sidebar, database canvas, and terminal
- local persistence and file-system integration (`FileSystemContext`)
- optional cloud fallback via Supabase-style storage (`storage.ts`)
- preview execution through a browser-side runner (`WebContainerRunner` + `PreviewWrapper`)
- project metadata and code editing across multiple panels

The project is designed as a front-end studio that feels like a hybrid of Linear, Framer, and Bolt.new, while keeping local-first behavior and graceful fallbacks if browser features or remote services are unavailable.

## 2. High-Level Runtime Model

### Client runtime
- React 18 app rendered with Vite
- Main entry: `src/main.tsx`
- App composition: `src/App.tsx`
- Styling: `src/styles/main.css` (Tailwind-driven dark UI theme)

### Browser-facing capabilities
- localStorage persistence for auth, projects, and free fallback data
- File System Access API for mirrored project files (through `FileSystemContext`)
- Optional Supabase integration when env vars are provided
- PWA registration via `serviceWorker`
- Browser preview using WebContainer or iframe fallback
- Monaco editor with textarea fallback for resilience

## 3. Application Composition

### Boot sequence
1. `src/main.tsx` mounts `App` into `#root`
2. `App` wraps the app in:
   - `FileSystemProvider`
   - `AuthProvider`
   - `EditorProvider`
3. `InnerApp` decides the UI flow:
   - signed out -> `Welcome`
   - signed in / guest continue -> app workspace
4. `BertinPlanner` drives the planning gate before full IDE mode
5. `IdeWorkspace` renders the main builder surface

### UI flow
- `Welcome` page: marketing and CTA flow
- `BertinPlanner`: requirement planning and approval gate
- `IdeWorkspace`: the full project builder surface
- `TerminalDock`: command / status surface
- `PreviewWrapper`: browser preview or mock preview fallback
- `WebContainerRunner`: tries in-browser execution via `@webcontainer/api`

## 4. Core Architectural Layers

### A. App shell
`src/App.tsx`
- Main orchestration layer
- Owns page state (`welcome`, `templates`, `showcase`, `app`)
- Handles global command palette keyboard shortcuts (`Ctrl/Cmd + K`)
- Switches between landing / workspace states
- Injects auth and editor providers around app content

### B. Auth and session state
`src/context/AuthContext.tsx`
- Stores auth state for the current user session
- Persists to localStorage to remain local-first
- Supports guest flows and sign-out states

### C. Editor state and code model
`src/context/EditorContext.tsx`
- Tracks active file(s), editor selection, and save/edit context
- Provides shared state for code panels and Monaco editor integrations

### D. File system / mirror layer
`src/context/FileSystemContext.tsx`
- Manages mirrored project files
- Uses browser File System Access when available
- Creates `.nova-stash` / backup style data before overwrites
- Provides safe write/overwrite semantics to avoid destructive file operations

### E. Storage and persistence
`src/utils/storage.ts`
- Saves projects using:
  - Supabase when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are present
  - localStorage fallback otherwise
- Keeps the app free / offline-first by default

### F. AI + app generation helpers
`src/codebaseMatrix.ts`
`src/prompts.ts`
`src/utils/schemaGenerator.ts`
`src/utils/pollinations.ts`
- Provide prompt-to-structure generation and scaffold helpers
- Assist with code templates, schema mapping, and AI generation flows

### G. Backend/server stubs
`src/server/api/*.ts`
- Example API endpoints for auth, deploy, hello, and router glue
- Used as a server-side scaffolding layer for the builder ecosystem

### H. Database schema layer
`src/database/schema.ts`
- Relational schema definitions for users, profiles, subscriptions, workspaces, invoices, etc.
- Supports the visual database canvas and generated ORM mappings

## 5. Workspace Layout

### Sidebar and navigation
`src/components/Sidebar.tsx`
- Main left navigation for project management / builder concepts
- Follows tool-like workspace patterns (Projects, Templates, Community, Settings)

### Header and actions
App-level header includes:
- Nova branding
- project actions
- deploy button
- sign-out or guest flows

### Main panels
- `AIProductionHub`: AI orchestration / generation surface
- `DatabaseCanvas`: visual schema graph and relational tables
- `CodeEditorConnected`: Monaco-based code editor
- `WorkspaceTabs`: tabbed editor workspace views
- `TerminalDock`: terminal-style command panel
- `PreviewWrapper`: live app preview iframe / fallback mock preview
- `GithubBrowserWrapper`: GitHub repository/browser integration
- `MultiplayerPresence`: simulated collaboration presence indicators

## 6. Key Components and Responsibilities

### `Welcome.tsx`
Marketing / landing experience with premium dark glassmorphism and CTAs.

### `BertinPlanner.tsx`
The planning gateway for app intent capture. It:
- accepts a user prompt
- structures an architecture blueprint
- allows toggling feature categories to approve or reject
- transitions from planning to IDE workspace when approved

### `DatabaseCanvas.tsx`
Visual db node canvas that lets the user configure tables and relations. It is conceptually mapped to schema generation and ORM output.

### `WebContainerRunner.tsx`
Browser-level execution host that tries to emulate a real app runner:
- `WebContainer.boot()`
- mount project files
- `npm install`
- `npm run dev`
- `openPort(5173)`
- returns preview URL for app iframe

### `PreviewWrapper.tsx`
Responsible for showing the app preview reliably:
- uses WebContainer URL when available
- falls back to localhost or mock gallery preview if external preview fails
- avoids blank screens by showing sample/mock data if preview fails

### `MonacoLoader.tsx` and `MonacoDiffModal.tsx`
Robust editor loading strategy:
- dynamic import for Monaco
- textarea fallback if Monaco fails
- diff modal support for reviewing code changes before commit / merge

### `FileSystemMirror.tsx`
Mirror operations and UX for external file writing access.

## 7. Data and State Flow

### Auth flow
- user enters app
- `AuthContext` stores auth state in localStorage
- if signed in, the app opens the workspace
- if not signed in and not guest, `Welcome` remains the landing state

### Project flow
1. User enters prompt / chooses project template
2. `BertinPlanner` converts prompt into blueprint items
3. `IdeWorkspace` loads app generation panels and editor area
4. Code files can be edited in Monaco or mirrored to the local filesystem
5. Preview re-renders the app or a mock preview if live execution is unavailable
6. Optional deployment / export flow is triggered from the app header

### Persistence strategy
- Primary: local storage / browser memory
- Secondary: optional Supabase if env variables are configured
- Optional: File System Access API mirror to real directories

## 8. Build and Runtime Tooling

### Stack
- React
- Vite
- TypeScript
- Tailwind CSS
- Framer Motion
- Monaco Editor
- Lucide icons
- @webcontainer/api for browser runtime preview
- Prisma / Drizzle concepts for schema backend layer

### Build commands
- `npm run dev` -> local development preview on 5173
- `npm run build` -> production build
- `npm run preview` -> static preview of built assets

## 9. Deployment Strategy

### GitHub Pages
- `.github/workflows/deploy-gh-pages.yml` deploys built assets to `gh-pages`
- The workflow runs on push to `main`
- Build output from `dist/` is published to GitHub Pages

### Vercel-ready structure
- `vercel.json` included for deployment hints
- static build-friendly output is produced through Vite

## 10. Design Principles

The project is structured around these principles:

1. Local-first experience
   - app remains functional without remote services
2. Graceful degradation
   - Monaco, WebContainer, Supabase, File System API are optional and fallback-safe
3. Premium builder UX
   - dark glassmorphism styling, motion, and workspace panes
4. Controlled autonomy
   - planning gate and approval step before generation / deployment
5. Real-world builder feel
   - terminal, code edit, database diagram, preview, GitHub browser, and deploy actions are all present in one shell

## 11. Risks / Future Enhancements

- WebContainer execution depends on browser support and a secure runtime context.
- Real-time multiplayer and collaborative state would benefit from CRDT / Yjs integration.
- Real GitHub OAuth and repository commit flows need a deployed proxy or backend token exchange layer.
- Supabase integration remains optional and should remain safe behind env checks.
- File System API requires browser support and secure contexts.

## 12. High-Level Dependency Graph

App shell
└── AuthProvider
    ├── Welcome / AuthOverlay
    └── IdeWorkspace
        ├── Sidebar
        ├── BertinPlanner
        ├── AIProductionHub
        ├── DatabaseCanvas
        ├── CodeEditorConnected
        ├── PreviewWrapper
        ├── TerminalDock
        ├── GithubBrowserWrapper
        ├── MultiplayerPresence
        └── FileSystemProvider
            └── FileSystemMirror / mirrored file writes

## 13. Summary

Nova App Builder is a premium front-end workbench for app creation and deployment. Its architecture emphasizes local-first reliability, rich UI composition, browser-based preview execution, optional cloud storage, and a strong product feel that blends AI workflow, IDE, db modeling, deployment, and collaboration into one app surface.
