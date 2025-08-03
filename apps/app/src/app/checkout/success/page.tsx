'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

const OrderComplete = dynamic(() => import('@/sales-bricks').then(mod => ({ default: mod.OrderComplete })), { ssr: false })

export default function CheckoutSuccess() {
  const [customerName, setCustomerName] = useState<string>()
  
  useEffect(() => {
    // Dynamically import and get customer info
    import('@/sales-bricks').then(({ useCheckoutStore }) => {
      const { customerInfo } = useCheckoutStore.getState()
      setCustomerName(customerInfo?.accountName)
    })
  }, [])
  
  // Generate a simple order number (in a real app, this would come from the API)
  const orderNumber = `ORD-${Date.now().toString().slice(-8)}`
  
  return <OrderComplete 
    orderNumber={orderNumber} 
    customerName={customerName}
  />
}
