import { useRouter } from 'next/navigation'
import { CustomerInfo, ProductSelection, ContractTerms } from '../schemas'

export function navigateToCheckoutStage(stage: number): void {
  const router = useRouter()
  router.push(`/checkout/${stage}`)
}

export function navigateBack(): void {
  const router = useRouter()
  router.back()
}

export function validateCheckoutStage(
  customerInfo: CustomerInfo | undefined,
  productSelection: ProductSelection | undefined,
  contractTerms: ContractTerms | undefined,
  currentStage: number
): boolean {
  switch (currentStage) {
    case 1:
      return true // Always allow stage 1
    case 2:
      return !!customerInfo
    case 3:
      return !!customerInfo && !!productSelection
    case 4:
      return !!customerInfo && !!productSelection && !!contractTerms
    default:
      return false
  }
}

export function getCheckoutProgress(stage: number): number {
  return (stage / 4) * 100
}

export function formatCheckoutStage(stage: number): string {
  const stageNames = {
    1: 'Customer Information',
    2: 'Product & Plan Selection',
    3: 'Contract Terms',
    4: 'Review & Fine Tune'
  }
  return stageNames[stage as keyof typeof stageNames] || 'Unknown Stage'
} 