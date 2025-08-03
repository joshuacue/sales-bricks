import { CustomerInfo } from '../schemas'
import { useRouter } from 'next/navigation'

interface CustomerInfoSectionProps {
  customerInfo: CustomerInfo
}

export function CustomerInfoSection({ customerInfo }: CustomerInfoSectionProps) {
  const router = useRouter()

  return (
    <div className="border-b pb-4">
      <div className="flex justify-between items-center mb-2">
        <h4 className="font-semibold text-lg">Customer Information</h4>
        <button
          type="button"
          onClick={() => router.push('/checkout/1')}
          className="text-blue-600 hover:text-blue-800 text-sm underline"
        >
          Edit
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p className="text-sm text-gray-600">Account Name</p>
          <p className="font-medium">{customerInfo.accountName}</p>
        </div>
        {customerInfo.prePopulate && (
          <div>
            <p className="text-sm text-gray-600">Address</p>
            <p className="font-medium">
              {customerInfo.address1}
              {customerInfo.address2 && <>, {customerInfo.address2}</>}
            </p>
            <p className="font-medium">
              {customerInfo.city}, {customerInfo.state} {customerInfo.zip}
            </p>
          </div>
        )}
      </div>
    </div>
  )
} 