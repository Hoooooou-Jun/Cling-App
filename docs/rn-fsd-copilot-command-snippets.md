# RN FSD Copilot Command Snippets

Use these prompts directly in Copilot Chat for repetitive tasks.

## 1) Bootstrap FSD skeleton

Create an FSD skeleton for React Native under src with layers app/pages/widgets/features/entities/shared.
Set up index.ts public APIs for each slice.
Add path aliases and update tsconfig/babel config accordingly.
Do not change runtime behavior yet.

## 2) Migrate one feature safely

Migrate feature "{{feature_name}}" to FSD.
Keep behavior unchanged.
Move domain model to entities, user actions to features, and composed screen sections to widgets/pages.
Update imports to public APIs only.
Return a file move list and a risk checklist.

## 3) Enforce boundaries

Audit this React Native codebase for FSD layer violations.
Report all invalid imports grouped by severity.
Then propose minimal edits to fix violations without changing feature behavior.

## 4) Standardize auth/session

Refactor auth/session to Zustand store + Axios interceptor pattern.
Implement token attach, refresh retry, logout fallback, and route guard integration.
Keep API endpoints unchanged.

## 5) Prepare release-safe migration plan

Create a phased migration plan for this RN project to FSD with weekly milestones.
Assume continuous release and limited QA capacity.
Include rollback points, test gates, and observable success metrics.

## 6) PR review checklist generation

Generate a PR checklist for an FSD migration change.
Include: layer correctness, public API usage, import boundary compliance, test impact, and rollback readiness.
