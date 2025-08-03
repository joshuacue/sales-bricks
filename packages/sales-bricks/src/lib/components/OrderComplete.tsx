'use client'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Button } from '@/ui-kit'
import { useCheckoutStore } from '../store'

interface OrderCompleteProps {
  orderNumber?: string
  customerName?: string
}

export function OrderComplete({ orderNumber, customerName }: OrderCompleteProps) {
  const router = useRouter()
  const { clearCheckout, customerInfo } = useCheckoutStore()
  
  // Use provided customerName or fall back to store data
  const displayName = customerName || customerInfo?.accountName

  // Clear checkout data when component mounts (after successful order)
  useEffect(() => {
    // Small delay to ensure customer info is available for display
    const timer = setTimeout(() => {
      clearCheckout()
    }, 1000)
    
    return () => clearTimeout(timer)
  }, [clearCheckout])

  const handleMakeAnotherOrder = () => {
    // Clear any existing checkout data
    clearCheckout()
    // Navigate to stage 1
    router.push('/checkout/1')
  }

  const handleReturnHome = () => {
    // Clear any existing checkout data
    clearCheckout()
    // Navigate to home
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-white rounded-lg shadow-md p-8">
            {/* Success Icon */}
            <div className="text-green-500 text-6xl mb-4">✓</div>
            
            {/* Main Heading */}
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Order Submitted Successfully!
            </h1>
            
            {/* Order Details */}
            {orderNumber && (
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <p className="text-sm text-gray-600 mb-1">Order Number</p>
                <p className="text-lg font-semibold text-gray-900">{orderNumber}</p>
              </div>
            )}
            
            {/* Success Message */}
            <p className="text-gray-600 mb-8">
              {displayName 
                ? `Thank you for your order, ${displayName}! We'll be in touch soon with next steps.`
                : 'Thank you for your order! We\'ll be in touch soon with next steps.'
              }
            </p>
            
            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={handleMakeAnotherOrder}
                className="w-full sm:w-auto"
              >
                Make Another Order
              </Button>
              <Button 
                variant="outline"
                onClick={handleReturnHome}
                className="w-full sm:w-auto"
              >
                Return to Home
              </Button>
            </div>
            
            {/* Additional Info */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                You will receive an email confirmation shortly with your order details.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 