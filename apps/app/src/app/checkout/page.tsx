'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function CheckoutPage() {
  const router = useRouter()
  
  useEffect(() => {
    router.push('/checkout/1')
  }, [router])
  
  return <div>Redirecting to checkout...</div>
}
