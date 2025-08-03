# Salesbricks Order Builder – Frontend Software Design Document (SDD)

**Version:** 1.0
**Date:** 2025-08-02
**Author:** \[Your Name]

---

## Table of Contents

1. [Introduction & Scope](#1-introduction--scope)
2. [Architecture Overview](#2-architecture-overview)
3. [Technology Stack](#3-technology-stack)
4. [Component Hierarchy & Design](#4-component-hierarchy--design)
5. [UX & Interaction Flows](#5-ux--interaction-flows)

   * 5.1 [Stage 1: Customer Information](#51-stage-1-customer-information)
   * 5.2 [Stage 2: Product & Plan Selection](#52-stage-2-product--plan-selection)
   * 5.3 [Stage 3: Contract Terms](#53-stage-3-contract-terms)
   * 5.4 [Stage 4: Review & Fine Tune](#54-stage-4-review--fine-tune)
6. [Data & State Management](#6-data--state-management)
7. [API Interfaces (Frontend Perspective)](#7-api-interfaces-frontend-perspective)
8. [Validation & Error Handling](#8-validation--error-handling)
9. [Local Storage & Caching](#9-local-storage--caching)
10. [Routing & Navigation](#10-routing--navigation)
11. [Styling & Theming](#11-styling--theming)
12. [Testing Strategy](#12-testing-strategy)
13. [Accessibility Considerations](#13-accessibility-considerations)
14. [Performance](#14-performance)
15. [Build & Deployment](#15-build--deployment)
16. [Security Considerations](#16-security-considerations)
17. [Risks & Mitigation](#17-risks--mitigation)
18. [Implementation Timeline & Task Division](#18-implementation-timeline--task-division)
19. [Assumptions](#19-assumptions)
20. [Possible Improvements & Limitations](#20-possible-improvements--limitations)
21. [Appendices](#21-appendices)

---

## 1. Introduction & Scope

This SDD covers a **large and growing** Nx monorepo, currently housing multiple applications and shared libraries. As the repository evolves, new packages (e.g., additional micro-frontends, utility libraries, design systems) will be added, so maintainability, clear boundaries, and developer onboarding are priorities.

**Scope:**

* A **monorepo** structure (e.g., Turborepo or PNPM Workspace) housing both frontend and shared packages for maximum code reuse.
* React/Next.js application that implements Stages 1–4 of the order builder.
* Backend (NestJS/Drizzle/GraphQL) assumed to reside in the same monorepo under a separate package per spec — *not implemented in this demo; frontend only*.

---

## 2. Architecture Overview

```text
Browser (Next.js)             
   ↓ Apollo Client
GraphQL API (NestJS + Apollo Server)
   ↓ Drizzle ORM
PostgreSQL Database
```

Each layer is **critical** for our stack:

* **Next.js**: Enables **SSR/SSG**, file-based routing, and built-in API routes for a fast, SEO-friendly checkout experience. Its server-side rendering and static generation features reduce time-to-first-byte across our multi-step workflow.

* **Apollo Client**: Delivers a **normalized cache** for queries and mutations, minimizing network overhead and ensuring instant form-state hydration when users navigate back and forth between stages.

* **GraphQL API (NestJS + Apollo Server)**: A **code-first schema** ensures end-to-end type safety, auto-generating TypeScript types for both frontend and backend. NestJS’s modular architecture streamlines resolver organization and dependency injection.

* **Drizzle ORM**: A **lightweight, TypeScript-first ORM** boasting benchmarked performance (\~10× faster than Prisma), ensuring quick reads/writes for order data without sacrificing type safety.

* **PostgreSQL**: A battle-tested, ACID (Atomicity, Consistency, Isolation, Durability)-compliant relational database to reliably store customer info, order details, and contract terms.

To maximize code reuse and maintain **consistent conventions**, all applications and shared libraries (e.g., UI components, validation logic) live in an **Nx monorepo**. This setup enables:

* **Centralized build configuration** and consistent linting/testing across packages.
* **Reusable design-system components** that can be imported by both frontend and backend UI layers.
* **Shared TypeScript types** generated from GraphQL schemas, eliminating duplication.

---

## 3. Technology Stack

| Layer         | Technology                                | Purpose                                               |   |                      |                                               |
| ------------- | ----------------------------------------- | ----------------------------------------------------- | - | -------------------- | --------------------------------------------- |
| **Developer** | Node.js v23, pnpm                         | Consistent JavaScript runtime and package manager     |   |                      |                                               |
| **Monorepo**  | Nx                                        | Orchestrates workspace, caching, and code sharing     |   |                      |                                               |
| **Frontend**  | Next.js                                   | SSR, file-based routing, API routes                   |   |                      |                                               |
|               | React + TypeScript                        | Component model & static typing                       |   |                      |                                               |
|               | Tailwind CSS                              | Utility-first, AI/human readable styling              |   |                      |                                               |
|               | Apollo Client                             | GraphQL data fetching & cache                         |   |                      |                                               |
|               | React Hook Form + Zod                     | Declarative forms & schema-driven validation          |   |                      |                                               |
|               | Zustand                                   | Lightweight, scalable state management                |   |                      |                                               |
|               | Radix UI + shadcn/ui                      | Accessible, customizable UI primitives and components |   |                      |                                               |
| **API**       | GraphQL (Code-First)                      | Unified schema, typed across frontend/backend         |   | GraphQL (Code-First) | Unified schema, typed across frontend/backend |
| **Backend**   | NestJS                                    | Modular Node.js/TS framework                          |   |                      |                                               |
|               | Apollo Server (via NestJS GraphQL module) | GraphQL resolvers & schema                            |   |                      |                                               |
|               | Drizzle ORM                               | Lightweight, high-performance ORM (\~10× Prisma)      |   |                      |                                               |
| **Database**  | PostgreSQL                                | ACID-compliant relational store                       |   |                      |                                               |

## 4. Component Hierarchy & Design

The Nx monorepo layout distinguishes application code from shared component libraries:

```text
/
├─ apps/
│  └─ app/                          # Next.js application
│     ├─ pages/
│     │  └─ checkout/
│     │     └─ [stage]/
│     │        └─ index.tsx        # dynamic stage loader
│     └─ components/               # app-specific wrappers & layout
│        └─ ProgressIndicator.tsx  # local progress indicator
└─ packages/
   ├─ sales-bricks/                # smart (container) components
   │  └─ components/
   │     ├─ CustomerInfoForm.tsx
   │     ├─ ProductPlanSelector.tsx
   │     ├─ ContractTermsForm.tsx
   │     ├─ ReviewFineTune.tsx
   │     └─ FinalizeButton.tsx
   └─ ui-kit/                      # dumb (presentational) UI primitives
      └─ components/
         ├─ InputField.tsx
         ├─ SelectField.tsx
         ├─ RadioCardGroup.tsx
         ├─ CheckboxWithQty.tsx
         └─ ErrorMessage.tsx
```

In `apps/app/pages/checkout/[stage]/index.tsx`:

```tsx
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import ProgressIndicator from 'sales-bricks/components/ProgressIndicator';
import FinalizeButton from 'sales-bricks/components/FinalizeButton';

const forms = {
  '1': dynamic(() => import('sales-bricks/components/CustomerInfoForm')),
  '2': dynamic(() => import('sales-bricks/components/ProductPlanSelector')),
  '3': dynamic(() => import('sales-bricks/components/ContractTermsForm')),
  '4': dynamic(() => import('sales-bricks/components/ReviewFineTune')),
};

export default function CheckoutStage() {
  const router = useRouter();
  const { stage } = router.query;
  const FormComponent = forms[stage as string] || forms['1'];
  return (
    <>
      <ProgressIndicator totalStages={4} currentStage={Number(stage)} />
      <FormComponent />
      {stage === '4' && <FinalizeButton />}
    </>
  );
}
```

**Benefits:**

* Clear separation of the **app shell** (`apps/app`) and **component libraries** (`packages`).
* **Smart vs. dumb component** distinction improves reuse, isolation, and testing.
* Nx workspace tooling (build, test, lint) applies to each package, supporting independent package lifecycles.

---

## 5. UX & Interaction Flows UX & Interaction Flows

### 5.1 Stage 1: Customer Information

```mermaid
flowchart LR
  A[Stage 1<br/>Customer Information] --> B{Pre-populate?}
  B -- false --> C[Render empty form:<br/>• accountName (required)<br/>• address fields (hidden until pre-populate)]
  B -- true  --> D[Fetch companyAddress from CRM<br/>Populate fields]
  C & D --> E[Show fields:<br/>address1*, address2, city*, state*, zip*]
  E --> F{Validation OK?}
  F -- false --> C
  F -- true  --> G[Cache to localStorage/Apollo<br/>Navigate to Stage 2]
```

**Fields & Rules:**

* **accountName**: string, minLength 3
* **prePopulate**: boolean → toggles fetching CRM address
* **address1**: required
* **address2**: optional
* **city**, **state**, **zip**: required; zip must match `/^\d{5}(-\d{4})?$/`

---

### 5.2 Stage 2: Product & Plan Selection

```mermaid
flowchart LR
  A[Stage 2<br/>Product & Plan] --> B[Load product lines via GraphQL]
  B --> C[Render<br/>• productId (dropdown)<br/>• plan options (radio cards)]
  C --> D{Validation OK?}
  D -- false --> C
  D -- true  --> E[Cache selection<br/>Navigate to Stage 3]
```

**Details:**

* **productId**: required
* **templateId**: optional, editable price toggle
* **services**:

  * regularService: boolean
  * twentyFourSevenSupport: boolean
  * aiWorkflows: boolean
  * serviceCount: number ≥ 0

Validation ensures `templateId` (if provided) belongs to the selected `productId` and computes live plan price.

---

### 5.3 Stage 3: Contract Terms

```mermaid
flowchart LR
  A[Stage 3<br/>Contract Terms] --> B[Render duration selector:<br/>6,12,24,36,Custom]
  B --> C{isCustom?}
  C -- false --> D[compute endDate = startDate + months]
  C -- true  --> E[show months input (min:1)]
  D & E --> F[Display startDate & endDate]
  F --> G{Validation OK?}
  G -- false --> E
  G -- true  --> H[Cache terms<br/>Navigate to Stage 4]
```

* **duration**: default 12
* **customMonths**: number ≥ 1
* **startDate**: ISO-string (defaults to today, adjustable) 
* **endDate**: computed

---

### 5.4 Stage 4: Review & Fine Tune

```mermaid
flowchart LR
  A[Stage 4<br/>Review & Fine Tune] --> B[Load all cached data]
  B --> C[Render review panel:<br/>product, plan, terms]
  B --> D[Render add-ons list:<br/>checkbox, unit price, qty]
  C & D --> E{Validation OK?}
  E -- false --> D
  E -- true  --> F[Enable “Finalize Order”]
  F --> G[User clicks Finalize → API mutation]
  G --> H{Success?}
  H -- true  --> I[Show success toast<br/>Redirect to summary]
  H -- false --> J[Show error toast<br/>Allow retry]
```

* **Add-on row:** checkbox + unit price + qty ≥ 0
* **Summary panel:** line-items with `qty × price`, total at bottom


---

## 6. Data & State Management

```ts
interface CheckoutState {
  customerInfo?: {
    accountName: string;
    prePopulate: boolean;
    address1: string;
    address2?: string;
    city: string;
    state: string;
    zip: string;
  };
  productSelection?: {
    productId: string;
    planId: string;
    services: { [key:string]: boolean | number };
  };
  contractTerms?: {
    startDate: string;
    endDate: string;
  };
  reviewData?: {
    addons: { addonId: string; qty: number; unitPrice: number }[];
  };
}
```

* Use **Zustand** (preferred) or **React Context** or **Redux Toolkit** for global state management, leveraging hooks-based selectors and middleware for side effects.
* Persist partial state to **localStorage** on each Stage’s success.

---

## 7. API Interfaces (Frontend Perspective)

All form data (Stages 1–4) is saved in **localStorage** (or state via Zustand/Apollo cache) as the user completes each step. **No network requests** are sent until **Stage 4**, when the user clicks **Finalize Order**. At that point, a **single** consolidated GraphQL mutation submits the full order payload.

### GraphQL Mutation: Submit Order

```graphql
mutation SubmitOrder($orderId: ID!, $input: OrderInput!) {
  submitOrder(orderId: $orderId, input: $input) {
    success
    orderSummary {
      totalPrice
      items {
        name
        total
      }
    }
  }
}
```

**OrderInput** schema (example):

```graphql
input OrderInput {
  customerInfo: CustomerInfoInput!
  productPlan: ProductPlanInput!
  contractTerms: ContractTermsInput!
  addons: [AddonInput!]
}
```

Ensure all sub-inputs align with previously defined schemas (`CustomerInfoInput`, `ProductPlanInput`, `ContractTermsInput`, `AddonInput`).

## 8. Validation & Error Handling

* **Client-side:** Zod schemas for each Stage, integrated with React Hook Form
* **Address validation:** use `address-validator` package on Stage 1 submit
* **Error UI:**

  * Field-level inline messages under each input for validation failures.
  * **Sonner toast** (from `shadcn/ui`) for network or server errors, supporting a retry action.
* **HTTP Codes:**

  * **400** → map to form errors
  * **500** → show retryable **Sonner toast** prompting user to retry the final submission.

---

## 9. Local Storage & Caching

* **Key names:**

  * `checkout.customerInfo`
  * `checkout.productPlan`
  * `checkout.contractTerms`
  * `checkout.reviewAddons`
* **Expiry:** clear on successful Finalize
* **Apollo Cache:** mirror GraphQL responses for page refresh resilience

---

## 10. Routing & Navigation

* **Routes:**

  * `/checkout/customer`
  * `/checkout/product`
  * `/checkout/terms`
  * `/checkout/review`
* **Guards:** redirect back if required slice is missing

---

## 11. Styling & Theming

* **Tailwind CSS** with custom design tokens:

  ```js
  // tailwind.config.js
  module.exports = {
    theme: {
      extend: {
        colors: { primary: '#1A73E8', accent: '#E37400' },
        spacing: { 72: '18rem', 84: '21rem' },
      },
    },
  }
  ```

---

## 12. Testing Strategy

* **Unit tests (Jest):** form validation schemas, utility functions
* **Component tests (React Testing Library):** each Stage form renders & navigates
* **End-to-end tests (Playwright):** full multi-step flow with cross-browser emulation

---

## 13. Accessibility Considerations

* All inputs with `<label>` + `aria-describedby` for hints
* Keyboard-navigable radio groups & checkboxes
* Error messages announced via `aria-live="polite"`

---

## 14. Performance

* Lazy‐load Stage 3 & 4 components via Next.js dynamic imports
* Batch GraphQL mutations when possible
* Debounce address lookup if syncing with CRM

---

## 15. Build & Deployment

* **CI:** GitHub Actions: `lint` → `test` → `build` → `deploy` to Vercel
* **Environments:** `staging`, `production`

---

## 16. Security Considerations

* All GraphQL calls over HTTPS
* Sanitize user inputs before mutation
* Rate-limit finalize endpoint

---

## 17. Risks & Mitigation

| Risk                                      | Mitigation                               |
| ----------------------------------------- | ---------------------------------------- |
| CRM lookup latency (Stage 1 pre-populate) | Show skeleton loader; allow manual input |
| Drizzle migrations breaking prod schema   | Use versioned migrations & rollback plan |
| GraphQL schema drift                      | Automate code-generation of TS types     |

---

## 18. Implementation Timeline & Task Division

| Task                                | Owner       | Duration |
| ----------------------------------- | ----------- | -------- |
| Project setup & CI config           | DevOps      | 1 day    |
| Stage 1 form & validation           | Frontend    | 1 day    |
| Stage 2 selector & price edit       | Frontend    | 1 day    |
| Stage 3 terms & date logic          | Frontend    | 0.5 day  |
| Stage 4 review panel & finalize btn | Frontend    | 1 day    |
| Testing & polish                    | QA/Frontend | 1 day    |

---

## 19. Assumptions

* Backend GraphQL schema matches inputs above
* Country is always “US” for address validation
* Plan prices & add-ons fetched from static config

---

## 20. Possible Improvements & Limitations

* **Improvements:**

  * Real-time price recalculation as add-ons change
  * Autosave draft to server
* **Limitations:**

  * No multi-currency support
  * Hard-coded country code

---

## 21. Appendices

### Appendix A: Excalidraw Diagrams

* **Stage 1 Flowchart** (see Excalidraw PNG)
* **Stage 2 Flowchart**
* **Stage 3 Flowchart**
* **Stage 4 Flowchart**

### Appendix B: Type Definitions & JSON Schemas

```ts
// GraphQL Input Types (TypeScript)
export type CustomerInfoInput = {
  accountName: string;
  prePopulate: boolean;
  address?: {
    address1: string;
    address2?: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
};
```

---

> **End of Frontend SDD**
