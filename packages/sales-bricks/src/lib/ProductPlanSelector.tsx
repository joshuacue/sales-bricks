'use client'

import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button, Label, Card, CardContent, CardHeader, CardTitle, Input } from '@/ui-kit'
import { productSelectionSchema, type ProductSelection } from './schemas'
import { useCheckoutStore } from './store'
import { useRouter } from 'next/navigation'
import { PLANS, DEFAULT_SEAT_COUNTS, PRODUCTS, DEFAULT_PRODUCT_ID } from './constants'
import { calculatePlanPrice, formatPrice } from './utils'
import { useQueryState } from 'nuqs'

export function ProductPlanSelector() {
  const router = useRouter()
  const { productSelection, setProductSelection } = useCheckoutStore()
  const [editingPlanId, setEditingPlanId] = useQueryState('editing', {
    defaultValue: null,
    parse: (value) => value === 'null' ? null : value,
    serialize: (value) => value || 'null'
  })
  
  const {
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<ProductSelection>({
    resolver: zodResolver(productSelectionSchema),
    defaultValues: productSelection || {
      productLineId: DEFAULT_PRODUCT_ID,
      productId: 'traction',
      seatCounts: DEFAULT_SEAT_COUNTS,
    }
  })

  const selectedProductLineId = watch('productLineId')
  const selectedProductId = watch('productId')
  const seatCounts = watch('seatCounts') || DEFAULT_SEAT_COUNTS
  
  const handlePlanSelect = (planId: string) => {
    setValue('productId', planId)
    setEditingPlanId(null)
    
    // Save to store/localStorage immediately
    const updatedSelection: ProductSelection = {
      productLineId: selectedProductLineId,
      productId: planId,
      seatCounts,
    }
    setProductSelection(updatedSelection)
  }

  const handleEditPrice = (planId: string) => {
    if (editingPlanId === planId) {
      // User clicked "Done" - save the current state
      const updatedSelection: ProductSelection = {
        productLineId: selectedProductLineId,
        productId: selectedProductId,
        seatCounts,
      }
      setProductSelection(updatedSelection)
    }
    setEditingPlanId(editingPlanId === planId ? null : planId)
  }

  const handleSeatCountChange = (planId: string, value: string) => {
    const numValue = parseInt(value) || 1
    const newSeatCounts = { ...seatCounts, [planId]: numValue }
    setValue('seatCounts', newSeatCounts)
    
    // Update store
    const updatedSelection: ProductSelection = {
      productLineId: selectedProductLineId,
      productId: selectedProductId,
      seatCounts: newSeatCounts,
    }
    setProductSelection(updatedSelection)
  }

  const onSubmit = async (data: ProductSelection) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    
    setProductSelection(data)
    router.push('/checkout/3')
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Product & Plan Selection</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-4">
            <div className="mb-4">
              <Label className="text-base font-medium">Product line</Label>
              <select
                value={selectedProductLineId}
                onChange={(e) => setValue('productLineId', e.target.value)}
                className="mt-2 w-full p-3 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {PRODUCTS.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-4">
              <Label className="text-base font-medium">Select plan</Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {PLANS.map((plan) => (
                  <div key={plan.id} className="relative">
                    <label className="cursor-pointer" htmlFor={`plan-${plan.id}`}>
                      <input
                        type="radio"
                        name="productId"
                        value={plan.id}
                        id={`plan-${plan.id}`}
                        checked={selectedProductId === plan.id}
                        onChange={() => handlePlanSelect(plan.id)}
                        className="sr-only"
                      />
                      <div className={`border-2 rounded-lg p-4 transition-all min-h-36 pointer-events-none ${
                        selectedProductId === plan.id 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-300 hover:border-gray-400'
                      }`}>
                        <div className="flex items-center mb-2">
                          <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                            selectedProductId === plan.id 
                              ? 'border-blue-500 bg-blue-500' 
                              : 'border-gray-400'
                          }`}>
                            {selectedProductId === plan.id && (
                              <div className="w-2 h-2 bg-white rounded-full m-0.5"></div>
                            )}
                          </div>
                          <span className="font-medium">{plan.name}</span>
                        </div>
                        
                        <div className="ml-7 space-y-2">
                          <div className="text-2xl font-bold text-gray-900">
                            {formatPrice(calculatePlanPrice(plan, seatCounts[plan.id], editingPlanId === plan.id, selectedProductId))}
                          </div>
                          
                          {editingPlanId === plan.id && (
                            <div className="space-y-2">
                              <Label htmlFor={`seats-${plan.id}`} className="text-sm">
                                Number of Seats
                              </Label>
                              <Input
                                id={`seats-${plan.id}`}
                                type="number"
                                min={plan.minServiceCount}
                                value={seatCounts[plan.id] || plan.defaultServiceCount}
                                onChange={(e) => handleSeatCountChange(plan.id, e.target.value)}
                                className="w-full"
                              />
                            </div>
                          )}
                          
                          {selectedProductId === plan.id && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditPrice(plan.id)}
                              className="w-full"
                            >
                              {editingPlanId === plan.id ? 'Done' : 'Edit Price'}
                            </Button>
                          )}
                        </div>
                      </div>
                    </label>
                  </div>
                ))}
              </div>
              
              {errors.productId && (
                <p className="text-red-500 text-sm mt-1">{errors.productId.message}</p>
              )}
              
              {errors.seatCounts && (
                <p className="text-red-500 text-sm mt-1">{errors.seatCounts.message?.toString()}</p>
              )}
            </div>
          </div>

          <div className="flex justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/checkout/1')}
            >
              Back
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Continue'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
