import { ContractTerms } from '../schemas'
import { useRouter } from 'next/navigation'

interface ContractTermsSectionProps {
  contractTerms: ContractTerms
}

export function ContractTermsSection({ contractTerms }: ContractTermsSectionProps) {
  const router = useRouter()

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <h4 className="font-semibold text-lg">Contract Terms</h4>
        <button
          type="button"
          onClick={() => router.push('/checkout/3')}
          className="text-blue-600 hover:text-blue-800 text-sm underline"
        >
          Edit
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <p className="text-sm text-gray-600">Duration</p>
          <p className="font-medium">
            {contractTerms.duration === -1 
              ? `${contractTerms.customMonths} months (custom)` 
              : `${contractTerms.duration} months`}
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Start Date</p>
          <p className="font-medium">{contractTerms.startDate}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">End Date</p>
          <p className="font-medium">{contractTerms.endDate}</p>
        </div>
      </div>
    </div>
  )
} 