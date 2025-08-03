import { z } from 'zod'

export const customerInfoSchema = z.discriminatedUnion('prePopulate', [
  // When prePopulate is false - only accountName required
  z.object({
    accountName: z.string().min(3, 'Account name must be at least 3 characters'),
    prePopulate: z.literal(false),
    address1: z.string().optional(),
    address2: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zip: z.string().optional(),
  }),
  // When prePopulate is true - all address fields required
  z.object({
    accountName: z.string().min(3, 'Account name must be at least 3 characters'),
    prePopulate: z.literal(true),
    address1: z.string().min(1, 'Address is required'),
    address2: z.string().optional(),
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State is required'),
    zip: z.string().regex(/^\d{5}(-\d{4})?$/, 'Invalid ZIP code format'),
  })
])

export const productSelectionSchema = z.object({
  productLineId: z.string().min(1, 'Product line selection is required'),
  productId: z.string().min(1, 'Product selection is required'),
  seatCounts: z.record(z.string(), z.number().min(1)).optional(),
})

export const contractTermsSchema = z.object({
  duration: z.number(),
  customMonths: z.number().min(1).optional(),
  startDate: z.string(),
  endDate: z.string(),
})

export const addonSchema = z.object({
  addonId: z.string(),
  name: z.string(),
  qty: z.number().min(0),
  unitPrice: z.number().min(0),
})

export const reviewDataSchema = z.object({
  addons: z.array(addonSchema),
})

export const checkoutStateSchema = z.object({
  customerInfo: customerInfoSchema.optional(),
  productSelection: productSelectionSchema.optional(),
  contractTerms: contractTermsSchema.optional(),
  reviewData: reviewDataSchema.optional(),
})

export type CustomerInfo = z.infer<typeof customerInfoSchema>
export type ProductSelection = z.infer<typeof productSelectionSchema>
export type ContractTerms = z.infer<typeof contractTermsSchema>
export type Addon = z.infer<typeof addonSchema>
export type ReviewData = z.infer<typeof reviewDataSchema>
export type CheckoutState = z.infer<typeof checkoutStateSchema>
