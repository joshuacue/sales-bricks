import { Plan, PLANS } from '../constants/plans'
import { DEFAULT_SEAT_COUNTS } from '../constants/plans'

export function getPlanById(planId: string): Plan | undefined {
  return PLANS.find(plan => plan.id === planId)
}

export function getDefaultSeatCount(planId: string): number {
  return DEFAULT_SEAT_COUNTS[planId as keyof typeof DEFAULT_SEAT_COUNTS] || 1
}

export function validateSeatCount(plan: Plan, seatCount: number): boolean {
  return seatCount >= plan.minServiceCount
}

export function getPlanDisplayName(plan: Plan): string {
  return plan.name
}

export function getPlanPriceRange(plan: Plan): { min: number; max: number } {
  const minPrice = plan.basePrice + (plan.servicePrice * (plan.minServiceCount - plan.minServiceCount))
  const maxPrice = plan.basePrice + (plan.servicePrice * (plan.defaultServiceCount - plan.minServiceCount))

  return { min: minPrice, max: maxPrice }
} 