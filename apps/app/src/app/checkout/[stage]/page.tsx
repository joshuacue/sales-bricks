'use client'

import { notFound } from 'next/navigation';
import dynamic from 'next/dynamic'
import { use } from 'react'

const ProgressIndicator = dynamic(() => import('@/sales-bricks').then(mod => ({ default: mod.ProgressIndicator })), { ssr: false })

const forms = {
  '1': dynamic(() => import('@/sales-bricks').then(mod => ({ default: mod.CustomerInfoForm }))),
  '2': dynamic(() => import('@/sales-bricks').then(mod => ({ default: mod.ProductPlanSelector }))),
  '3': dynamic(() => import('@/sales-bricks').then(mod => ({ default: mod.ContractTermsForm }))),
  '4': dynamic(() => import('@/sales-bricks').then(mod => ({ default: mod.ReviewFineTune }))),
}

export default function CheckoutStage({ params }: { params: Promise<{ stage: string }> }) {
  const { stage } = use(params)
  
  if (!['1', '2', '3', '4'].includes(stage)) {
    notFound()
  }
  
  const FormComponent = forms[stage as keyof typeof forms]
  
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <ProgressIndicator totalStages={4} currentStage={Number(stage)} />
        <FormComponent />
      </div>
    </div>
  )
}
