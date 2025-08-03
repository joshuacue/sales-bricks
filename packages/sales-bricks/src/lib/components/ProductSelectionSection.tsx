import { PLANS, PRODUCTS } from '../constants'
import { ProductSelection } from '../schemas'
import { useRouter } from 'next/navigation'

interface ProductSelectionSectionProps {
  productSelection: ProductSelection
}

export function ProductSelectionSection({ productSelection }: ProductSelectionSectionProps) {
  const router = useRouter()

  return (
    <div className="border-b pb-4">
      <div className="flex justify-between items-center mb-2">
        <h4 className="font-semibold text-lg">Product Selection</h4>
        <button
          type="button"
          onClick={() => router.push('/checkout/2')}
          className="text-blue-600 hover:text-blue-800 text-sm underline"
        >
          Edit
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p className="text-sm text-gray-600">Product Line</p>
          <p className="font-medium">
            {PRODUCTS.find(product => product.id === productSelection.productLineId)?.name || 'Unknown Product'}
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Plan</p>
          <p className="font-medium">
            {PLANS.find(plan => plan.id === productSelection.productId)?.name || productSelection.productId}
          </p>
        </div>
        {productSelection.seatCounts && productSelection.productId && (
          <div>
            <p className="text-sm text-gray-600">Seat Count</p>
            <p className="font-medium">
              {productSelection.seatCounts[productSelection.productId] || 0} seats
            </p>
          </div>
        )}
      </div>
    </div>
  )
} 