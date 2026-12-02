# Introduction

Frontend Lab is a place to learn frontend by building it: React, TypeScript and Tailwind CSS, from the basics of a component to what a production app needs. Everything here is built from scratch, with no UI library, and every page is in the open-source repo.

> Source code: [github.com/Pandi2352/frontend-lab](https://github.com/Pandi2352/frontend-lab). Clone it, run it, read the code, use it in your own projects.

## Summary

| Area | What you get |
| --- | --- |
| Components | 207 reusable components, each with a feature checklist |
| Form & table | A 9-step form (~140 fields) and an employees data table (500 records) built with the components |
| Roadmap | "Start a new project" guide, 13 guides and 18 learning phases |
| Interview | 157 questions with answers in 11 topics |
| Hooks | 20 hooks every project needs, with the reason for each |

## Components

Every component is written by hand, works with the keyboard and screen readers, and has a checklist page listing all its features.

- Inputs
  - Button, Input, Password, Search, Email, Phone, Number, Textarea
  - Select, Combobox, Autocomplete, Multi Select, Checkbox, Radio Group, Switch, Tag Input
  - Date Picker, Date Range Picker, Rating, Range Slider, Rich Text Editor, Image Cropper
- Address, work, skills and preferences fields
  - Country / state / city selects, postal code lookup, salary and notice period inputs
  - Employment history, skill and language cards, certification forms, URL inputs with checks
- File uploads
  - Single and multiple upload, drag and drop, file picker (camera, paste)
  - Previews for images, PDFs and text, upload queue with progress, pause, resume, retry and cancel
- Tables
  - Data table, pagination, search, filters with counts, filter chips, column visibility, density, bulk actions, CSV export
- Overlays
  - Dialog, Drawer / bottom sheet, Popover, Dropdown menu, Tooltip
- Feedback
  - Toast notifications, Alert, Skeleton, Progress bar and circle, Empty state, Spinner

## Form & table

- Multi-step form
  - 9 steps: personal, contact, address, education, work, skills, preferences, account, documents
  - Validation on blur then live, dependent dropdowns, date rules, repeating sections, file uploads
  - Shows the full submitted data as JSON at the end
- Data table
  - Search, filters, sorting and paging done "on the server", all saved in the URL (shareable links)
  - Select rows across pages, change status with Undo, delete with confirmation, export to CSV
  - Resize and hide columns, change row density, open details in a drawer you can link to
  - Loading, error, empty and phone layouts

## Roadmap

- Start a new project
  - 19 steps from an empty folder to a production launch, each with "Done when"
- Guides
  - Folder structure, coding conventions, design tokens and theming, hooks, UI components, pages
  - Auth flows, API integration, error handling, responsive design, security checklist, deployment, decisions
- Phases
  - 18 learning phases: React core, TypeScript, Tailwind, component patterns, forms, state, data fetching, routing
  - Auth and security, browser, performance, accessibility, testing, tooling, production readiness, advanced topics, capstone projects

## Interview

- 157 questions with answers, for developers with experience, not only beginners
- 11 topics
  - JavaScript & TypeScript, React core, React advanced & performance, state & data fetching
  - Browser & web platform, CSS & responsive design, accessibility, security
  - Testing & code quality, architecture & system design, experience & leadership
- Each page starts with a list of its questions; click one to jump to the answer

## App features

- Search everything
  - Press Ctrl + K (⌘ + K on Mac) to find components, guide sections and interview questions
- "On this page"
  - Long pages show their sections on the right and highlight the one you are reading
- Copy markdown
  - Every checklist, guide and question page can be copied as Markdown for your own notes
- Keyboard shortcuts
  - Press ? to see them all; Alt + T jumps to notifications
- Works everywhere
  - Phones, tablets and wide screens; keyboard and screen reader friendly

## Why the GitHub repo is useful

- Learn from real code
  - Every component, hook and page is plain React + TypeScript + Tailwind you can read line by line
- Copy what you need
  - Components are self-contained: copy one folder into your project and adapt it
- Use the checklists
  - Check your own components against the feature lists (states, keyboard, accessibility)
- Start projects faster
  - Follow the "Start a new project" guide and the folder structure for your next app
- Prepare for interviews
  - 157 answered questions in Markdown, easy to read on GitHub or copy into notes
- No lock-in
  - No UI library to learn or upgrade; only React, React Router, react-icons and Tailwind

## Get started

- Run it on your computer
  - Clone the repo, then `npm install` and `npm run dev` (Node.js 20.19 or newer)
- Read it on GitHub
  - All guides, phases, interview questions and checklists are Markdown files in the `docs` folder
- Help it grow
  - Report issues, suggest components or questions, and star the repo so others can find it

## Related

- [Start a new project](/roadmap/new-project) – the step-by-step guide
- [Folder structure](/roadmap/folder-structure) – how a production app is organized
- [Multi-step form](/forms/multi-step) and [Data table](/tables/data-table) – the form and table
- [Interview questions](/interview/javascript-typescript) – start with JavaScript & TypeScript
