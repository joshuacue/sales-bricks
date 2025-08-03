# Salesbricks Checkout Feature SDD

**Version:** 1.0  
**Date:** 2025-08-03  
**Author:** Development Team

---

## Table of Contents

1. [Introduction & Scope](#1-introduction--scope)
2. [Feature Overview](#2-feature-overview)
3. [User Flows](#3-user-flows)
4. [Component Design](#4-component-design)
5. [Data Models](#5-data-models)
6. [State Management](#6-state-management)
7. [Form Validation](#7-form-validation)
8. [API Integration](#8-api-integration)
9. [Testing Strategy](#9-testing-strategy)
10. [Implementation Status](#10-implementation-status)

---

## 1. Introduction & Scope

This document defines the **Checkout Feature** implementation for the Salesbricks platform - a 4-stage order builder that guides customers through product selection and purchase completion.

**Scope:**
- Multi-stage checkout flow (Customer Info → Product Selection → Contract Terms → Review)
- Form validation and error handling
- State persistence across stages
- Responsive design for all devices
- Accessibility compliance

**Out of Scope:**
- Backend API implementation
- Payment processing
- User authentication
- Inventory management

---

## 2. Feature Overview

### 2.1 Checkout Flow

```mermaid
graph TD
    A[Start] --> B[Stage 1: Customer Information]
    B --> C[Stage 2: Product & Plan Selection]
    C --> D[Stage 3: Contract Terms]
    D --> E[Stage 4: Review & Fine Tune]
    E --> F[Submit Order]
    F --> G[Success Page]
```

### 2.2 Key Features

- **Progressive Disclosure**: Information collected step-by-step
- **State Persistence**: Data saved between stages
- **Real-time Validation**: Immediate feedback on form errors
- **Price Calculation**: Dynamic pricing based on selections
- **Add-on Management**: Optional extras in final stage

---

## 3. User Flows

### 3.1 Stage 1: Customer Information

**Purpose**: Collect customer account and address information

**Fields:**
- Account Name (required, min 3 chars)
- Pre-populate checkbox (fetches CRM data)
- Address fields (address1, address2, city, state, zip)

**Validation Rules:**
```typescript
const customerInfoSchema = z.object({
  accountName: z.string().min(3, 'Account name must be at least 3 characters'),
  prePopulate: z.boolean(),
  address1: z.string().min(1, 'Address is required'),
  address2: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  zip: z.string().regex(/^\d{5}(-\d{4})?$/, 'Invalid ZIP code format')
})
```

### 3.2 Stage 2: Product & Plan Selection

**Purpose**: Select product plan and configure seat count

**Available Plans:**
- **Startup**: $200 default (3 seats), $10/seat
- **Traction**: $350 default (10 seats), $10/seat  
- **Growth**: $600 default (20 seats), $10/seat

**Features:**
- Radio button selection for plans
- "Edit Price" button to customize seat count
- Real-time price calculation
- Minimum 1 seat per plan

**Price Calculation:**
```typescript
function calculatePlanPrice(plan: Plan, seatCount: number): number {
  return plan.basePrice + (plan.servicePrice * (seatCount - plan.minServiceCount))
}
```

### 3.3 Stage 3: Contract Terms

**Purpose**: Set contract duration and dates

**Options:**
- Duration: 6, 12, 24, 36 months or Custom
- Start Date: Defaults to today, user adjustable
- End Date: Auto-calculated based on duration

**Custom Duration:**
- Minimum 1 month
- User enters custom number of months
- End date calculated automatically

### 3.4 Stage 4: Review & Fine Tune

**Purpose**: Review selections and add optional extras

**Components:**
- Order summary display
- Add-on selection (API calls, etc.)
- Final price calculation
- Submit order button

**Add-ons:**
- API calls: $0.001 per call
- Checkbox + quantity input
- Real-time total calculation

---

## 4. Component Design

### 4.1 Component Hierarchy

```
CheckoutPage
├── ProgressIndicator
├── CustomerInfoForm
├── ProductPlanSelector  
├── ContractTermsForm
└── ReviewFineTune
```

### 4.2 Key Components

#### **CustomerInfoForm**
- Form fields for customer information
- Pre-populate functionality
- Address validation
- Error display

#### **ProductPlanSelector**
- Plan radio buttons
- Seat count inputs
- Price display
- Edit price toggle

#### **ContractTermsForm**
- Duration selector
- Date inputs
- Custom duration handling
- Date validation

#### **ReviewFineTune**
- Order summary
- Add-on selection
- Final price
- Submit button

---

## 5. Data Models

### 5.1 Customer Information
```typescript
interface CustomerInfo {
  accountName: string
  prePopulate: boolean
  address1: string
  address2?: string
  city: string
  state: string
  zip: string
}
```

### 5.2 Product Selection
```typescript
interface ProductSelection {
  productId: string
  templateId?: string
  seatCounts: Record<string, number>
}
```

### 5.3 Contract Terms
```typescript
interface ContractTerms {
  duration: number
  customMonths?: number
  startDate: string
  endDate: string
}
```

### 5.4 Review Data
```typescript
interface ReviewData {
  addons: Array<{
    addonId: string
    qty: number
    unitPrice: number
  }>
}
```

---

## 6. State Management

### 6.1 Zustand Store Structure
```typescript
interface CheckoutState {
  customerInfo?: CustomerInfo
  productSelection?: ProductSelection
  contractTerms?: ContractTerms
  reviewData?: ReviewData
  currentStage: number
  setCustomerInfo: (info: CustomerInfo) => void
  setProductSelection: (selection: ProductSelection) => void
  setContractTerms: (terms: ContractTerms) => void
  setReviewData: (data: ReviewData) => void
  setCurrentStage: (stage: number) => void
  resetCheckout: () => void
}
```

### 6.2 State Persistence
- **localStorage**: Automatic persistence via Zustand persist middleware
- **Stage Navigation**: State preserved when moving between stages
- **Form Recovery**: Data restored on page refresh

---

## 7. Form Validation

### 7.1 Validation Strategy
- **Zod Schemas**: Type-safe validation for all forms
- **React Hook Form**: Performance-optimized form handling
- **Real-time Validation**: Immediate feedback on field changes
- **Error Display**: Inline error messages below fields

### 7.2 Validation Rules

#### **Customer Information**
- Account name: Required, min 3 characters
- Address fields: Required when pre-populate is false
- ZIP code: Valid US format

#### **Product Selection**
- Product ID: Required
- Seat counts: Minimum 1 per plan
- Template ID: Valid when editing price

#### **Contract Terms**
- Duration: Valid option (6, 12, 24, 36, or custom)
- Custom months: Minimum 1 when duration is custom
- Dates: Valid date format, start before end

---

## 8. API Integration

### 8.1 GraphQL Mutation
```graphql
mutation SubmitOrder($input: OrderInput!) {
  submitOrder(input: $input) {
    success
    orderId
    totalPrice
    orderSummary {
      customerInfo
      productPlan
      contractTerms
      addons
    }
  }
}
```

### 8.2 Order Input Structure
```typescript
interface OrderInput {
  customerInfo: CustomerInfo
  productSelection: ProductSelection
  contractTerms: ContractTerms
  reviewData: ReviewData
}
```

### 8.3 Error Handling
- **Network Errors**: Toast notifications with retry option
- **Validation Errors**: Field-level error display
- **Server Errors**: User-friendly error messages

---

## 9. Testing Strategy

### 9.1 Unit Tests
- Form validation schemas
- Price calculation functions
- Date manipulation utilities
- State management functions

### 9.2 Component Tests
- Each stage form renders correctly
- Form validation displays proper errors
- Navigation between stages works
- State persistence functions

### 9.3 Integration Tests
- Complete checkout flow
- Form data persistence
- Error handling scenarios
- API integration

### 9.4 E2E Tests
- Full checkout process
- Cross-browser compatibility
- Mobile responsiveness
- Performance benchmarks

---

## 10. Implementation Status

### 10.1 Completed ✅
- Customer Information Form (Stage 1)
- Product & Plan Selection (Stage 2)
- Contract Terms Form (Stage 3)
- Review & Fine Tune (Stage 4)
- State Management with Zustand
- Form Validation with Zod
- Code Organization (Constants, Utils, Helpers)
- Basic styling and responsiveness

### 10.2 In Progress 🔄
- Enhanced error handling with Sonner toasts
- Real-time price recalculation
- Autosave draft functionality
- Advanced accessibility features

### 10.3 Planned 📋
- Multi-currency support
- Advanced add-on management
- Order history integration
- Analytics tracking

---

## Conclusion

The checkout feature provides a streamlined, user-friendly experience for customers to complete their purchases. The implementation follows best practices for form handling, state management, and user experience design, ensuring a reliable and accessible checkout process. 