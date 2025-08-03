import { Plan } from '../constants/plans'

export function calculatePlanPrice(
  plan: Plan,
  seatCount: number,
  isEditing: boolean,
  selectedProductId: string
): number {
  const currentSeatCount = seatCount || plan.defaultServiceCount
  const basePrice = plan.basePrice
  const servicePrice = plan.servicePrice

  // Always use the actual seat count, whether editing or not
  return basePrice + (servicePrice * (currentSeatCount - plan.minServiceCount))
}

export function calculateAddonTotal(addons: Array<{ qty: number; unitPrice: number }>): number {
  return addons.reduce((total, addon) => total + (addon.qty * addon.unitPrice), 0)
}

export function formatPrice(price: number): string {
  return `$${price.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export function formatAddonPrice(price: number): string {
  return `$${price.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
} 