'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { type ReviewData } from './schemas'
import { useCheckoutStore } from './store'
import { OrderSummary } from './components/OrderSummary'
import { AddonsSelection } from './components/AddonsSelection'
import { ProcessingModal } from './components/ProcessingModal'

export function ReviewFineTune() {
  const router = useRouter()
  const { customerInfo, productSelection, contractTerms } = useCheckoutStore()
  const [isProcessing, setIsProcessing] = useState(false)

  const onSubmit = async (data: ReviewData) => {
    setIsProcessing(true)
    
    try {
      // Simulate API call to finalize order
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Redirect to success page first, then clear checkout data
      router.push('/checkout/success')
    } catch (error) {
      console.error('Order submission failed:', error)
      setIsProcessing(false)
    }
  }

  useEffect(() => {
    if (!customerInfo || !productSelection || !contractTerms) {
      router.push('/checkout/1')
    }
  }, [customerInfo, productSelection, contractTerms, router])

  if (!customerInfo || !productSelection || !contractTerms) {
    return null
  }

  return (
    <>
      <div className="w-full max-w-4xl mx-auto space-y-6">
        {/* Use the OrderSummary component */}
        <OrderSummary 
          customerInfo={customerInfo}
          productSelection={productSelection}
          contractTerms={contractTerms}
        />

        {/* Use the AddonsSelection component */}
        <AddonsSelection onSubmit={onSubmit} />
      </div>
      
      {/* Processing Modal */}
      <ProcessingModal isOpen={isProcessing} />
    </>
  )
}
