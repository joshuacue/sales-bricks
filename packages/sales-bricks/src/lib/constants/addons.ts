export interface Addon {
  id: string
  name: string
  unitPrice: number
}

export const ADDONS: Addon[] = [
  { id: 'api-calls', name: 'API calls', unitPrice: 0.001 },
] 