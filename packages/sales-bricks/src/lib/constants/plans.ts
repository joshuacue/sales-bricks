export interface Plan {
  id: string
  name: string
  basePrice: number
  defaultServiceCount: number
  minServiceCount: number
  servicePrice: number
}


export const DEFAULT_SEAT_COUNTS: Record<string, number> = {
  startup: 5,
  traction: 10,
  growth: 20,
} 

export const PLANS: Plan[] = [
  {
    id: 'startup',
    name: 'Startup',
    basePrice: 160.00,
    defaultServiceCount: DEFAULT_SEAT_COUNTS['startup'],
    minServiceCount: 1,
    servicePrice: 10.00,
  },
  {
    id: 'traction',
    name: 'Traction',
    basePrice: 260.00,
    defaultServiceCount: DEFAULT_SEAT_COUNTS['traction'],
    minServiceCount: 1,
    servicePrice: 10.00,
  },
  {
    id: 'growth',
    name: 'Growth',
    basePrice: 410.00,
    defaultServiceCount: DEFAULT_SEAT_COUNTS['growth'],
    minServiceCount: 1,
    servicePrice: 10.00,
  },
]