import { Card, CardContent, CardHeader, CardTitle } from '@/ui-kit'
import { CustomerInfo, ProductSelection, ContractTerms } from '../schemas'
import { CustomerInfoSection } from './CustomerInfoSection'
import { ProductSelectionSection } from './ProductSelectionSection'
import { ContractTermsSection } from './ContractTermsSection'

interface OrderSummaryProps {
  customerInfo: CustomerInfo
  productSelection: ProductSelection
  contractTerms: ContractTerms
}

export function OrderSummary({ customerInfo, productSelection, contractTerms }: OrderSummaryProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <CustomerInfoSection customerInfo={customerInfo} />
        <ProductSelectionSection productSelection={productSelection} />
        <ContractTermsSection contractTerms={contractTerms} />
      </CardContent>
    </Card>
  )
} 