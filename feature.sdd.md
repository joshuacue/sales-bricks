# README: Salesbricks Order Builder Software Design Document (SDD)

**Version:** 1.0
**Date:** 2025-08-03
**Author:** Joshua Cuenza
---

## 1. Architecture Overview

```text
Browser (Next.js)
   ↓ Apollo Client
GraphQL API (NestJS + Apollo Server)
   ↓ Drizzle ORM
PostgreSQL Database (ACID-compliant)
```

* **Next.js**: SSR/SSG, file-based routing, built-in API routes for fast, SEO-friendly pages.
* **Apollo Client**: Normalized cache to hydrate form state instantly across stages.
* **NestJS/Apollo Server**: Code-first GraphQL schema with type-safety and modular resolvers.
* **Drizzle ORM**: TypeScript-first ORM (\~10× faster than Prisma) for order data.
* **PostgreSQL**: Reliable, ACID (Atomicity, Consistency, Isolation, Durability)-compliant store.

All code lives in an **Nx monorepo** managed by **pnpm** (Node.js v23).

* `apps/app`: Next.js frontend.
* `packages/sales-bricks`: smart container components for Order Builder.
* `packages/ui-kit`: presentational primitives (InputField, SelectField, etc.).

---

## 2. Technology Stack

| Layer       | Technology                  | Purpose                                         |
| ----------- | --------------------------- | ----------------------------------------------- |
| Developer   | Node.js v23, pnpm           | Unified runtime and workspace package manager   |
| Monorepo    | Nx                          | Orchestrate builds, tests, and code sharing     |
| Frontend    | Next.js, React + TypeScript | SSR/SSG, typed UI components                    |
| Styling     | Tailwind CSS                | Utility-first, themeable styling                |
| Components  | Radix UI + shadcn/ui        | Accessible primitives                           |
| State       | Zustand                     | Global store with hooks, persistence middleware |
| Forms       | React Hook Form + Zod       | Declarative forms & schema-driven validation    |
| Data Client | Apollo Client               | GraphQL queries/mutations with normalized cache |
| Backend API | NestJS + Apollo Server      | GraphQL resolvers & code-first schema           |
| ORM         | Drizzle ORM                 | High-performance TypeScript ORM                 |
| Database    | PostgreSQL                  | ACID transactions & relational store            |

---

## 3. Component Hierarchy & Design

```text
/apps/app         # Next.js app
  pages/checkout/[stage]/index.tsx  # dynamic route loader
  components/ProgressIndicator.tsx

/packages/sales-bricks  # smart components
  components/{CustomerInfoForm,ProductPlanSelector,ContractTermsForm,ReviewFineTune,FinalizeButton}.tsx

/packages/ui-kit       # presentational UI primitives
  components/{InputField,SelectField,RadioCardGroup,CheckboxWithQty,ErrorMessage}.tsx
```

* Routes `/checkout/1`–`/checkout/4` load each stage via `next/dynamic`.
* `ProgressIndicator` and `FinalizeButton` imported from sales-bricks.
* UI primitives in ui-kit ensure consistency and testability.

---

## 4. UX & Interaction Flows

### Stage 1: Customer Information

```mermaid
flowchart TD
  A[Load State] --> B{prePopulate?}
  B -- false --> C[Show blank fields]
  B -- true  --> D[Fetch CRM → Populate]
  C & D --> E[User edits]
  E --> F{Validate}
  F -- fail --> G[Inline errors]
  F -- pass --> H[Persist → Next]
```

### Stage 2: Product & Plan

```mermaid
flowchart TD
  A[Load State] --> B[Fetch products]
  B --> C[Select product & plan]
  C --> D{Validate}
  D -- fail --> E[Errors]
  D -- pass --> F[Persist → Next]
```

### Stage 3: Contract Terms

```mermaid
flowchart TD
  A[Load State] --> B[Render start/duration]
  B --> C{Custom?}
  C -- true  --> D[Show months input]
  C -- false --> E[Compute endDate]
  D & E --> F[Display endDate]
  F --> G{Validate}
  G -- pass --> H[Persist → Next]
```

### Stage 4: Review & Fine Tune

```mermaid
flowchart TD
  A[Load All State] --> B[Render summary + addons]
  B --> C[Toggle addons/qty]
  C --> D[Recompute totals]
  D --> E{Valid?}
  E -- true  --> F[Enable Finalize]
  F --> G[Click → Spinner]
  G --> H[SubmitOrder mutation]
  H --> I{Response}
  I -- success --> J[Toast success → Redirect]
  I -- error   --> K[Sonner retryable toast]
```

---

## 5. Data & State Management

```ts
interface CheckoutState {
  customerInfo: {...};
  productPlan: {...};
  contractTerms: {...};
  addons: {...}[];
}
```

* **Zustand** store slices per stage, persisted to `localStorage`.
* Selectors minimize re-renders in forms.

---

## 6. API Interface

```graphql
mutation SubmitOrder($input: OrderInput!) {
  submitOrder(input: $input) {
    success
    orderSummary { totalPrice, items { name, total } }
  }
}
```

* All form data batched in single `OrderInput`.
* Error retries handled via Sonner toast.

---

## 7. Validation & Error Handling

* **Client:** Zod schemas + React Hook Form.
* **Address:** `address-validator` on Stage 1.
* **Errors:** inline messages (400), Sonner toast (500).

---

## 8. Local Storage & Caching

* Keys: `checkout.customerInfo`, `checkout.productPlan`, etc.
* Clear on successful finalize.
* Apollo Client cache mirrors server state.

---

## 9. Routing & Navigation

* `/checkout/<stage>` routes for each step.
* Guards redirect to first incomplete step.

---

## 10. Styling & Theming

* Tailwind CSS with custom tokens in `tailwind.config.js`.
* UI components accept `className` overrides.

---

## 11. Testing Strategy

| Type      | Tool              | Scope                           |
| --------- | ----------------- | ------------------------------- |
| Unit      | Jest              | Zod schemas & helpers           |
| Component | React Testing Lib | Form rendering & interactions   |
| E2E       | Playwright        | Full 4-stage flow cross-browser |

---

## 12. Accessibility

* `<label>` on all inputs.
* ARIA attributes for errors.
* Keyboard support for custom selects.

---

## 13. Performance

* Dynamic imports for Stages 3/4.
* Debounced address-validator calls.
* GraphQL batching where possible.

---

## 14. Build & Deployment

* GH Actions: `lint` → `test` → `build` → `deploy`.
* Preview via Vercel per branch.

---

## 15. Security

* HTTPS everywhere.
* Input sanitization.
* Rate limiting via API gateway.

---

## 16. Risks & Mitigation

| Risk                        | Mitigation                     |
| --------------------------- | ------------------------------ |
| CRM lookup latency          | Show skeleton + manual input   |
| Invalid schema drift        | Auto-generate TS types         |
| Network failure on finalize | Retryable toast + offline data |

---

## 17. Timeline & Responsibilities

| Task             | Owner    | Duration   |
| ---------------- | -------- | ---------- |
| Setup & CI       | DevOps   | 1 hour     |
| Stage 1 Form     | Frontend | 1 hour     |
| Stage 2 Selector | Frontend | 1 hour     |
| Stage 3 Terms    | Frontend | 30 minutes |
| Stage 4 Review   | Frontend | 1 hour     |
| Testing & Polish | QA       | 1 hour     |

## 18. Assumptions & Future Work Assumptions & Future Work

* Backend schema aligns with `OrderInput`.
* Country default = user locale.
* Future: multi-currency, internationalization (i18n), server autosave, advanced accessibility.

---

## 19. Appendices

### Combined Workflow Diagram

![Combined Workflow Diagram](sdd.excalidraw.png)

**Direct link:** [sdd.excalidraw.png](./sdd.excalidraw.png)

---

*End of README*
