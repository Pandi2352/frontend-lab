# Overview

React + TypeScript + Tailwind, from solid basics to a production-ready app. HTML, CSS and JS / TS language basics are assumed.

## How to use
- Go phase by phase
  - Each phase ends with a "Build" section: do it before moving on
  - Phases 9–15 can be done in any order once 1–8 are solid
- Done means you can build it without a tutorial
  - And explain why it works, and what breaks without it
- Build inside frontend-lab
  - One feature at a time, then reuse it in later projects
- Track your progress
  - "Copy markdown" on any page and tick items in your own notes

## Phases
- Foundations (1–4)
  - React core, TypeScript for React, Tailwind & design system, component patterns
- Application (5–8)
  - Forms, state, data fetching, routing & architecture
- Quality (9–13)
  - Security, browser platform, performance, accessibility, testing
- Shipping (14–15)
  - Tooling, CI/CD & deploy, production readiness
- Beyond (16–17)
  - Advanced topics and capstone projects

## Stack
- Core
  - React 19 + TypeScript (strict) + Vite
  - Tailwind CSS v4
- Libraries
  - React Router, React Hook Form + Zod, TanStack Query, Zustand
- Testing
  - Vitest + Testing Library + MSW + Playwright
- Operations
  - Sentry for errors, GitHub Actions for CI, a static host / CDN

## Done means
- Typed
  - No `any`, API data validated at the boundary
- Accessible
  - Keyboard and screen reader friendly, WCAG 2.2 AA
- Complete states
  - Loading, empty, error, success, offline
- Responsive
  - Phone to wide desktop, 200% zoom
- Safe and fast
  - Tested where it matters, measured performance, no unsafe HTML

## Related
- [Folder structure](/roadmap/folder-structure)
- [Start a new project](/roadmap/new-project)
- [Coding conventions](/roadmap/coding-conventions)
- [Decisions](/roadmap/decisions)
