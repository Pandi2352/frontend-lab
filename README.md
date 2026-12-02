# Frontend Lab

**Learn frontend by building it.** 200+ accessible React components built from scratch, a multi-step form and a data table built with them, a production-ready roadmap, and 157 interview questions with answers, all in one app.

![React 19](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white)
![No UI library](https://img.shields.io/badge/UI_library-none-22c55e)

No component library, no copy-paste kits: every input, date picker, table, dialog, upload queue and toast is written by hand with TypeScript and Tailwind CSS, with keyboard support, screen reader support and a feature checklist.

![Data table: server-side search, filters, sorting, paging, selection and bulk actions](docs/screenshots/data-table.png)

## What's inside

| Area | What you get |
| --- | --- |
| **Components** | 207 reusable components, each with a feature checklist: inputs, selects, date pickers, file uploads, tables, overlays, feedback |
| **Form & table** | A 9-step form with ~140 fields, and an employees data table with 500 records |
| **Roadmap** | "Start a new project" step-by-step guide, 13 reference guides, 18 learning phases from React core to production |
| **Interview** | 157 questions with answers in 11 topics, for experienced developers |
| **Hooks** | 20 hooks every project needs (`useDebouncedValue`, `useLocalStorage`, `useFocusTrap`, `useQueryParams`, …) with the reason each exists |

### Form & table

**Multi-step form** (`/forms/multi-step`): 9 steps with about 140 fields:
- Personal, contact, address, education, work, skills, preferences, account and documents
- Dependent dropdowns, date rules, field arrays
- Rich text editor
- File uploads with progress, pause / resume, retry and virus-scan simulation
- Submits the full JSON of the form

**Data table** (`/tables/data-table`): an employees directory on a mock API:
- Server-side search, filters with counts, sorting and paging, all kept in the URL
- Row selection, bulk actions with optimistic updates and Undo, CSV export
- Column resize / hide, row density
- A details drawer you can link to
- Skeleton, error and empty states, and cards on phones

| Multi-step form | Roadmap guide |
| --- | --- |
| ![Multi-step form](docs/screenshots/multi-step-form.png) | ![Start a new project guide](docs/screenshots/roadmap.png) |

| Interview questions | Component checklist |
| --- | --- |
| ![Interview questions](docs/screenshots/interview.png) | ![Button checklist](docs/screenshots/component-checklist.png) |

### Components

| Group | Examples |
| --- | --- |
| Inputs | Button, Input, Password, Search, Email, Phone, Number, Select, Combobox, Multi Select, Checkbox, Radio, Switch, Date Picker, Image Cropper |
| Address, employment, skills, preferences | Country / State / City selects, PIN lookup, salary and notice inputs, skill and language cards, certification forms |
| Tables | Data Table, Pagination, Search, Facet Filter, Filter Chips, Column Visibility, Density Toggle, Bulk Action Bar, Export |
| File uploads | Single / Multiple upload, Dropzone, Picker (camera, paste), previews (image, PDF, text), upload queue, progress, retry |
| Overlays & feedback | Dialog, Drawer / Bottom sheet, Popover, Dropdown Menu, Tooltip, Toast, Alert, Skeleton, Progress |

Every component has:
- typed props,
- keyboard and screen reader support,
- loading / error / disabled states where they apply,
- and a checklist page in the app.

### App features

- **Search everything** with <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>K</kbd>: pages, guide sections and interview questions
- **"On this page"** navigation that follows your scroll on every long page
- **Keyboard shortcuts** (press <kbd>?</kbd>); notifications with <kbd>Alt</kbd> + <kbd>T</kbd>
- Responsive from 320 px phones to wide screens

## Tech stack

| | |
| --- | --- |
| Framework | React 19 (with the React Compiler lint rules), TypeScript (strict) |
| Build | Vite |
| Styling | Tailwind CSS v4 only (no custom CSS files, no CSS-in-JS) |
| Routing | React Router (data router, lazy routes) |
| Forms | React Hook Form |
| Icons | react-icons |
| Rich text | Quill |
| Server state | Own small `useQuery` (cache, keep previous data, abort, invalidation, optimistic updates) |

## Getting started

Requires **Node.js 20.19+**.

```bash
git clone https://github.com/<your-username>/frontend-lab.git
cd frontend-lab
npm install
npm run dev
```

Open http://localhost:5173.

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build for production (`dist/`) |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint (React hooks + React Compiler rules) |
| `npm run typecheck` | TypeScript only |

The data is mock data in the browser, so no backend is needed. Search the data table for "error" to see the error state, or name an upload "fail" / "slow" to see retry and timeout.

## Project structure

```text
frontend-lab/
├── docs/                     Everything shown in the app as text
│   ├── roadmap/              18 learning phases
│   ├── guides/               New project, folder structure, conventions, auth, API, security, deploy …
│   ├── interview/            157 questions in 11 topics
│   ├── components/           One checklist per component
│   ├── projects/             Notes on the multi-step form and the data table
│   └── screenshots/
├── public/                   favicon
└── src/
    ├── app/                  Router (every page lazy-loaded)
    ├── layouts/              App layout: sidebar, search, toasts, shortcuts
    ├── components/
    │   ├── ui/               Buttons, overlays, feedback, display
    │   ├── form/             Form fields and upload fields
    │   ├── files/            File previews, upload status and file management
    │   ├── table/            Data table and toolbar parts
    │   ├── layout/           Sidebar, search dialog, mobile header
    │   └── docs/             Markdown, checklist and "On this page" renderers
    ├── features/             Pages: form, table, roadmap, interview, one checklist page per component
    ├── hooks/                20 reusable hooks
    ├── lib/                  Plain TypeScript: files engine, query cache, CSV, URL checks, cn()
    ├── config/               Sidebar navigation
    └── types/
```

The docs are plain Markdown, so they also read well right here on GitHub: start with [docs/README.md](docs/README.md).

## Principles

- **From scratch:** no UI component library; only `react-router-dom` and `react-icons` for routing and icons
- **Tailwind only:** utility classes and design tokens, no custom CSS
- **Accessible by default:** native elements first, WAI-ARIA patterns for custom widgets, visible focus, announced status changes
- **Every state handled:** loading, empty, error, success, disabled, and phone layouts
- **Standalone form fields:** each field is self-contained and readable on its own
- **Pure renders:** code passes the React Compiler lint rules (no ref reads in render, no impure calls)

## Adding a component

1. Create `src/components/<group>/<name>/<Name>.tsx` with an `index.ts` export
2. Write its checklist in `docs/components/<name>.md`
3. Add a page in `src/features/<name>/<Name>Page.tsx` that renders the checklist
4. Add the lazy route in `src/app/router.tsx` and the link in `src/config/navigation.ts`
5. Run `npm run lint` and `npm run build`

## Contributing

Issues and pull requests are welcome: bug reports, accessibility fixes, new components, more interview questions or guide improvements. Please keep the principles above, and run `npm run lint` and `npm run build` before opening a pull request.

If this project helps you learn or prepare for interviews, a ⭐ on GitHub helps others find it.
