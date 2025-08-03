'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button, Checkbox, Input, Card, CardContent, CardHeader, CardTitle } from '@/ui-kit'
import { reviewDataSchema, type ReviewData } from '../schemas'
import { useCheckoutStore } from '../store'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { PLANS } from '../constants'
import { calculatePlanPrice } from '../utils/pricing'

const ADDONS = [
  { id: 'api-calls', name: 'API calls', unitPrice: 0.001 },
]

interface AddonsSelectionProps {
  onSubmit: (data: ReviewData) => Promise<void>
}

export function AddonsSelection({ onSubmit }: AddonsSelectionProps) {
  const router = useRouter()
  const { customerInfo, productSelection, contractTerms, reviewData, setReviewData } = useCheckoutStore()
  
  const {
    handleSubmit,
    watch,
    setValue,
    formState: { isSubmitting }
  } = useForm<ReviewData>({
    resolver: zodResolver(reviewDataSchema),
    defaultValues: reviewData || {
      addons: []
    }
  })

  const addons = watch('addons')

  const updateAddonQty = (addonId: string, name: string, unitPrice: number, qty: number) => {
    if (qty <= 0) {
      // Remove addon if quantity is 0 or less
      const newAddons = addons.filter(a => a.addonId !== addonId)
      setValue('addons', newAddons)
    } else {
      const existingIndex = addons.findIndex(a => a.addonId === addonId)
      if (existingIndex >= 0) {
        // Update existing addon
        const newAddons = addons.map(addon => 
          addon.addonId === addonId ? { ...addon, qty } : addon
        )
        setValue('addons', newAddons)
      } else {
        // Add new addon
        setValue('addons', [...addons, { addonId, name, qty, unitPrice }])
      }
    }
  }

  const getAddonQty = (addonId: string) => {
    const addon = addons.find(a => a.addonId === addonId)
    return addon ? addon.qty : 0
  }

  const calculateAddonsTotal = () => {
    return addons.reduce((total, addon) => total + (addon.qty * addon.unitPrice), 0)
  }

  const calculateBaseProductPrice = () => {
    if (!productSelection?.productId || !productSelection?.seatCounts) return 0
    
    const selectedPlan = PLANS.find(plan => plan.id === productSelection.productId)
    if (!selectedPlan) return 0
    
    const seatCount = productSelection.seatCounts[productSelection.productId] || selectedPlan.defaultServiceCount
    return calculatePlanPrice(selectedPlan, seatCount, false, productSelection.productId)
  }

  const calculateTotalPrice = () => {
    return calculateBaseProductPrice() + calculateAddonsTotal()
  }

  const handleFormSubmit = async (data: ReviewData) => {
    setReviewData(data)
    await onSubmit(data)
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
    <Card>
      <CardHeader>
        <CardTitle>Add-ons & Fine Tuning</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
          <div className="space-y-4">
            {ADDONS.map((addon) => {
              const currentQty = getAddonQty(addon.id)
              
              return (
                <div key={addon.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      checked={currentQty > 0}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          updateAddonQty(addon.id, addon.name, addon.unitPrice, 1000)
                        } else {
                          updateAddonQty(addon.id, addon.name, addon.unitPrice, 0)
                        }
                      }}
                    />
                    <div>
                      <p className="font-medium">{addon.name}</p>
                      <p className="text-sm text-gray-600">${addon.unitPrice.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })} per API call</p>
                    </div>
                  </div>
                  
                  {currentQty > 0 && (
                    <div className="flex items-center space-x-2">
                      <label className="text-sm">Qty:</label>
                      <div className="flex items-center space-x-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => updateAddonQty(addon.id, addon.name, addon.unitPrice, Math.max(0, currentQty - 10))}
                          className="w-8 h-8 p-0"
                        >
                          -
                        </Button>
                        <Input
                          type="number"
                          min="0"
                          step="10"
                          value={currentQty}
                          onChange={(e) => updateAddonQty(addon.id, addon.name, addon.unitPrice, parseInt(e.target.value) || 0)}
                          className="w-20 text-center"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => updateAddonQty(addon.id, addon.name, addon.unitPrice, currentQty + 10)}
                          className="w-8 h-8 p-0"
                        >
                          +
                        </Button>
                      </div>
                      <span className="text-sm text-gray-600">
                        = ${(currentQty * addon.unitPrice).toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Final Price Summary */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Base Product:</span>
                <span className="font-medium">${calculateBaseProductPrice().toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Add-ons:</span>
                <span className="font-medium">${calculateAddonsTotal().toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}</span>
              </div>
              <div className="border-t pt-2 flex justify-between items-center text-lg font-semibold">
                <span>Total:</span>
                <span>${calculateTotalPrice().toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}</span>
              </div>
            </div>
          </div>

          <div className="flex justify-between">
            <Button 
              type="button" 
              variant="outline"
              onClick={() => router.push('/checkout/3')}
            >
              Back
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Processing...' : 'Submit Order'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
} 