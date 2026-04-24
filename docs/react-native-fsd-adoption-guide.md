# React Native FSD Adoption Guide (Based on CBA Management v2)

## 1) Purpose

This guide explains how to apply the same architectural direction used in CBA Management v2 to a different React Native project.

Primary goals:
- Shorten change-to-validation cycles for back-office style workflows.
- Keep feature growth manageable through strict boundaries.
- Improve maintainability, ownership clarity, and onboarding speed.

## 2) Why This Direction

### 2.1 Why avoid heavy framework complexity for back-office style apps

Back-office products are usually interaction-heavy after login:
- table-like lists
- filters
- toggles
- form workflows
- repeated internal operations

For this shape of product, simple client-side flow and fast iteration are usually more valuable than SEO-oriented rendering strategies.

### 2.2 Why FSD for React Native as well

Even though runtime/platform differs, the structural problem is the same:
- feature count grows
- ownership gets blurry
- cross-imports increase coupling

FSD solves this with explicit layers and dependency direction.

## 3) Recommended React Native Stack Mapping

Use this mapping to transfer the v2 architecture intent into RN.

- UI Runtime: React Native (or Expo)
- Navigation: React Navigation (stack + tabs + drawer as needed)
- State (global/session): Zustand
- Server state: TanStack Query (recommended for caching, retries, invalidation)
- API client: Axios with interceptors (token attach, refresh handling)
- Forms: React Hook Form + schema validation (zod or yup)
- Design tokens: shared color/typography/spacing tokens under shared/theme

Note:
- Vite is a web bundler and does not replace Metro in React Native.
- Keep the architectural principles, not the exact bundler tooling.

## 4) Target Folder Structure (RN + FSD)

```text
src/
  app/
    providers/
    navigation/
    styles/
    index.tsx
  pages/
    login/
    dashboard/
    users/
  widgets/
    main-layout/
    topbar/
    sidebar/
  features/
    auth/
    user-filter/
    retreat-selector/
  entities/
    auth/
    user/
    retreat/
  shared/
    api/
    lib/
    ui/
    theme/
    constants/
    types/
```

## 5) Dependency Rules (Must Enforce)

Allowed imports:
- app -> pages/widgets/features/entities/shared
- pages -> widgets/features/entities/shared
- widgets -> features/entities/shared
- features -> entities/shared
- entities -> shared
- shared -> shared only

Disallowed:
- lower layer importing upper layer
- cross-feature direct imports without public API

## 6) Public API Rule

Every slice should export only from index.ts files.

Example:
- features/auth/index.ts exports public hooks/components only
- do not import features/auth/internal/* from outside the slice

## 7) Migration Plan (Incremental)

1. Freeze architecture rules first
- define layer boundaries
- define alias rules
- define lint constraints

2. Move shared concerns
- api client
- design tokens
- common ui primitives

3. Migrate one vertical feature at a time
- auth
- dashboard
- users

4. Add guardrails
- import boundary checks in ESLint
- CI checks for lint + type + test

5. Remove dead code after each migrated feature
- no big-bang rewrite

## 8) Definition of Done (Per Feature)

- feature lives in correct FSD slice
- only public API is imported by other slices
- tests and type checks pass
- navigation route is registered in app/navigation
- no layer violations

## 9) Common Pitfalls

- moving files without enforcing import rules
- allowing pages to call deep internal modules directly
- mixing UI primitives and domain logic in shared/ui
- storing all state globally instead of local-by-default

## 10) Team Operating Rules

- Keep PRs feature-scoped.
- Ban cross-layer shortcuts.
- Review architecture first, UI details second.
- Add a short architecture note in each PR:
  - layer touched
  - public API changed
  - new dependency added and why

## 11) Quick Checklist

- [ ] folder follows FSD layers
- [ ] alias paths are configured
- [ ] route and guard strategy defined
- [ ] api/token refresh flow standardized
- [ ] design tokens centralized
- [ ] lint rules enforce boundaries
- [ ] CI validates lint/type/test

