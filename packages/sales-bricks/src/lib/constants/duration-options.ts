export interface DurationOption {
  value: number
  label: string
}

export const DURATION_OPTIONS: DurationOption[] = [
  { value: 6, label: '6 months' },
  { value: 12, label: '12 months' },
  { value: 24, label: '24 months' },
  { value: 36, label: '36 months' },
  { value: -1, label: 'Custom' },
] 