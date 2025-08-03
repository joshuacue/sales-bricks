# Salesbricks

A modern checkout flow application built with Next.js, React, and TypeScript in an Nx monorepo.

## Quick Start

### Prerequisites

- **Node.js 22+** - [Download here](https://nodejs.org/)
- **pnpm** - Install globally: `npm install -g pnpm`
- **Nx CLI** - Install globally: `npm install -g nx`

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd sales-bricks
```

2. Install dependencies:
```bash
pnpm install
```

### Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server |
| `pnpm test` | Run Playwright e2e tests (headless) |
| `pnpm test:e2e` | Run Playwright e2e tests (headless) |
| `pnpm test:e2e:headed` | Run Playwright e2e tests with browser UI |
| `pnpm test:e2e:checkout` | Run checkout flow test with browser UI |

### Development

Start the development server:
```bash
pnpm dev
```

The application will be available at `http://localhost:4200`

---

# Salesbricks Software Design Document (SDD)

**Version:** 1.1
**Date:** 2025-08-03
**Author:** Joshua Cuenza

---

# Table of Contents

1. [Introduction & Scope](#introduction--scope)
2. [Architecture Overview](#architecture-overview)
3. [Technology Stack](#technology-stack)
4. [Component Hierarchy & Design](#component-hierarchy--design)
5. [UX & Interaction Flows](#ux--interaction-flows)

   * [5.1 Stage 1: Customer Information](#51-stage-1-customer-information)
   * [5.2 Stage 2: Product & Plan Selection](#52-stage-2-product--plan-selection)
   * [5.3 Stage 3: Contract Terms](#53-stage-3-contract-terms)
   * [5.4 Stage 4: Review & Fine Tune](#54-stage-4-review--fine-tune)
6. [Data & State Management](#data--state-management)
7. [API Interface](#api-interface)
8. [Validation & Error Handling](#validation--error-handling)
9. [Local Storage & Caching](#local-storage--caching)
10. [Routing & Navigation](#routing--navigation)
11. [Styling & Theming](#styling--theming)
12. [Testing Strategy](#testing-strategy)
13. [Accessibility Considerations](#accessibility-considerations)
14. [Performance](#performance)
15. [Build & Deployment](#build--deployment)
16. [Security Considerations](#security-considerations)
17. [Risks & Mitigation](#risks--mitigation)
18. [Timeline & Responsibilities](#timeline--responsibilities)
19. [Assumptions & Future Work](#assumptions--future-work)
20. [Appendices](#appendices)

---

## Introduction & Scope

Covers both the **Order Builder feature** and the **overall repository architecture** within an Nx monorepo. Maintains clear boundaries, high-level architecture, and detailed UI workflow.

**Scope:**

* Multi-step Order Builder frontend (Stages 1–4).
* Repository layout, shared packages, CI/CD, and observability.
* Single README at root serves as SDD.

---

## Architecture Overview

```text
Browser (Next.js)
   ↓ Apollo Client
GraphQL API (NestJS + Apollo Server)
   ↓ Drizzle ORM
PostgreSQL (ACID-compliant)
```

* **Next.js:** SSR/SSG, routing, API routes.
* **Apollo Client:** Normalized cache.
* **NestJS/Apollo Server:** Code-first GraphQL.
* **Drizzle ORM:** High-performance ORM.
* **PostgreSQL:** ACID transactions.

Monorepo managed by **Nx** with **pnpm** (Node.js v23):

* `apps/app`: Next.js checkout UI.
* `packages/sales-bricks`: Order Builder smart components.
* `packages/ui-kit`: Presentational primitives.

---

## Technology Stack

| Layer       | Technology                  | Purpose                        |
| ----------- | --------------------------- | ------------------------------ |
| Developer   | Node.js v23, pnpm           | Runtime & workspace management |
| Monorepo    | Nx                          | Build/test orchestration       |
| Frontend    | Next.js, React + TypeScript | UI framework & typing          |
| Styling     | Tailwind CSS                | Utility-first styling          |
| Components  | Radix UI + shadcn/ui        | Accessible UI primitives       |
| State       | Zustand                     | Global store with persistence  |
| Forms       | React Hook Form + Zod       | Forms & validation             |
| Data Client | Apollo Client               | GraphQL data layer             |
| API Server  | NestJS + Apollo Server      | GraphQL resolvers              |
| ORM         | Drizzle ORM                 | TypeScript-first ORM           |
| Database    | PostgreSQL                  | ACID relational store          |
| E2E Testing | Playwright                  | End-to-end tests               |

---

## Component Hierarchy & Design

```text
/apps/app/
  pages/checkout/[stage]/index.tsx
  components/ProgressIndicator.tsx

/packages/sales-bricks/
  components/CustomerInfoForm.tsx
  components/ProductPlanSelector.tsx
  components/ContractTermsForm.tsx
  components/ReviewFineTune.tsx
  components/FinalizeButton.tsx

/packages/ui-kit/
  components/InputField.tsx
  components/SelectField.tsx
  components/RadioCardGroup.tsx
  components/CheckboxWithQty.tsx
  components/ErrorMessage.tsx
```

* Dynamic import forms by stage.
* Smart (`sales-bricks`) vs. dumb (`ui-kit`) separation.

---

## UX & Interaction Flows
![Combined Workflow Diagram](sdd.excalidraw.svg)

**Direct link:** [sdd.excalidraw.svg](./sdd.excalidraw.svg)

### 5.1 Stage 1: Customer Information

```mermaid
flowchart TD
  A[Load State] --> B{prePopulate?}
  B -- false --> C[Blank form]
  B -- true  --> D[Fetch CRM]
  C & D --> E[User edits]
  E --> F{Validate}
  F -- fail --> G[Errors]
  F -- pass --> H[Persist → Next]
```

### 5.2 Stage 2: Product & Plan Selection

```mermaid
flowchart TD
  A[Load State] --> B[Fetch products]
  B --> C[Select product & plan]
  C --> D{Validate}
  D -- pass --> E[Persist to Next]
  D -- fail --> F[Errors]
```

### 5.3 Stage 3: Contract Terms

```mermaid
flowchart TD
  A[Load State] --> B[Select start/duration]
  B --> C{Custom?}
  C -- true --> D[Show months input]
  C -- false --> E[Compute endDate]
  D & E --> F[Display endDate]
  F --> G{Validate}
  G -- pass --> H[Persist to Next]
```

```mermaid
flowchart LR
  A[Load All State] --> B[Render summary + add-ons]
  B --> C[Toggle/Qty]
  C --> D[Recompute totals]
  D --> E{Valid?}
  E -- pass --> F[Enable Finalize]
  F --> G[Click to Spinner]
  G --> H[SubmitOrder]
  H --> I{Response}
  I -- success --> J[Toast + Redirect]
  I -- error  --> K[Retry Toast]
```

* **Add-on row:** checkbox + unit price + qty ≥ 0
* **Summary panel:** list line-items with `qty × price`, display totals at bottom
* **Currency formatting:** use `price.toLocaleString('en-US', { style: 'currency', currency: 'USD' })` instead of `toFixed()`, ensuring proper formatting and future localization support.

````

---

## Data & State Management
```ts
interface CheckoutState {
  customerInfo: {...};
  productPlan: {...};
  contractTerms: {...};
  addons: {...}[];
}
````

* Zustand slices with localStorage middleware.
* Selectors for performance.

---

## API Interface

```graphql
mutation SubmitOrder($input: OrderInput!) {
  submitOrder(input: $input) { success }
}
```

* Single batch at finalize.
* Retry via Sonner toast.

---

## Validation & Error Handling

* **Currency Formatting:** format all currency values using `value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })` instead of `toFixed()`, ensuring proper separators and localization readiness

* Zod + React Hook Form.

* `address-validator` on Stage 1.

* Inline errors (400), Sonner toast (500).

---

## Local Storage & Caching

* Keys: `checkout.customerInfo`, etc.
* Clear on success.
* Apollo cache mirrors responses.

---

## Routing & Navigation

* `/checkout/[1–4]` routes.
* Guards to redirect to first incomplete step.

---

## Styling & Theming

* Tailwind config tokens.
* `className` overrides.

---

## Testing Strategy

| Level     | Tool              | Scope               |
| --------- | ----------------- | ------------------- |
| Unit      | Jest              | Zod schemas & utils |
| Component | React Testing Lib | Form interactions   |
| E2E       | Playwright        | Full checkout flow  |

---

## Accessibility Considerations

* `<label>` with `aria-describedby`.
* Keyboard nav for radios.
* ARIA live for errors.

---

## Performance

* Dynamic imports.
* Debounced CRM calls.
* GraphQL batching.

---

## Build & Deployment

* GitHub Actions: lint → test → build → deploy.
* Vercel preview per PR.

---

## Security Considerations

* HTTPS/TLS.
* Dependabot & CodeQL.
* Secrets in Doppler.

---

## Risks & Mitigation

| Risk                       | Mitigation                      |
| -------------------------- | ------------------------------- |
| CRM latency                | Skeleton + manual input         |
| Schema drift               | Automated codegen               |
| Network errors at finalize | Retryable toast + offline cache |

---

## Timeline & Responsibilities

| Task             | Owner    | Duration   |
| ---------------- | -------- | ---------- |
| Setup & CI       | DevOps   | 1 hour     |
| Stage 1 Form     | Frontend | 1 hour     |
| Stage 2 Selector | Frontend | 1 hour     |
| Stage 3 Terms    | Frontend | 30 minutes |
| Stage 4 Review   | Frontend | 1 hour     |
| Testing & Polish | QA       | 1 hour     |

---

## Assumptions & Future Work

* Backend schema aligns with `OrderInput`.
* Country default = user locale.
* Future: multi-currency, i18n, server autosave, advanced a11y.

---

## Appendices

### Combined Workflow Diagram

![Combined Workflow Diagram](sdd.excalidraw.svg)

**Direct link:** [sdd.excalidraw.svg](./sdd.excalidraw.svg)

---

> **End of Salesbricks SDD**