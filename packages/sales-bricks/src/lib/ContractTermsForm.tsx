'use client'

import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button, RadioGroup, RadioGroupItem, Label, Input, Card, CardContent, CardHeader, CardTitle } from '@/ui-kit'
import { contractTermsSchema, type ContractTerms } from './schemas'
import { useCheckoutStore } from './store'
import { useRouter } from 'next/navigation'

const DURATION_OPTIONS = [
  { value: 6, label: '6 months' },
  { value: 12, label: '12 months' },
  { value: 24, label: '24 months' },
  { value: 36, label: '36 months' },
  { value: -1, label: 'Custom' },
]

export function ContractTermsForm() {
  const router = useRouter()
  const { contractTerms, setContractTerms } = useCheckoutStore()
  
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<ContractTerms>({
    resolver: zodResolver(contractTermsSchema),
    defaultValues: contractTerms || {
      duration: 12,
      customMonths: undefined,
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
    }
  })

  const duration = watch('duration')
  const customMonths = watch('customMonths')
  const startDate = watch('startDate')
  
  const isCustom = duration === -1

  React.useEffect(() => {
    const start = new Date(startDate)
    let end: Date
    
    if (isCustom && customMonths) {
      end = new Date(start.setMonth(start.getMonth() + customMonths))
    } else if (!isCustom) {
      end = new Date(start.setMonth(start.getMonth() + duration))
    } else {
      return
    }
    
    setValue('endDate', end.toISOString().split('T')[0])
  }, [duration, customMonths, startDate, isCustom, setValue])

  const onSubmit = async (data: ContractTerms) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    
    setContractTerms(data)
    router.push('/checkout/4')
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Contract Terms</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-4">
            <Label>Contract Duration</Label>
            <RadioGroup
              value={duration.toString()}
              onValueChange={(value) => setValue('duration', parseInt(value))}
            >
              {DURATION_OPTIONS.map((option) => (
                <div key={option.value} className="flex items-center space-x-2">
                  <RadioGroupItem 
                    value={option.value.toString()} 
                    id={`duration-${option.value}`}
                    data-testid={`duration-${option.value}`}
                  />
                  <Label htmlFor={`duration-${option.value}`} className="cursor-pointer">
                    {option.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {isCustom && (
            <div className="space-y-2">
              <Label htmlFor="customMonths">Custom Duration (months) *</Label>
              <Input
                id="customMonths"
                type="number"
                min="1"
                {...register('customMonths', { valueAsNumber: true })}
                placeholder="Enter number of months"
              />
              {errors.customMonths && (
                <p className="text-sm text-red-600">{errors.customMonths.message}</p>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                {...register('startDate')}
              />
              {errors.startDate && (
                <p className="text-sm text-red-600">{errors.startDate.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                {...register('endDate')}
                readOnly
                className="bg-gray-50"
              />
              {errors.endDate && (
                <p className="text-sm text-red-600">{errors.endDate.message}</p>
              )}
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-2">Contract Summary</h4>
            <p>Duration: {isCustom ? `${customMonths || 0} months (custom)` : `${duration} months`}</p>
            <p>Start: {startDate}</p>
            <p>End: {watch('endDate')}</p>
          </div>

          <div className="flex justify-between">
            <Button 
              type="button" 
              variant="outline"
              onClick={() => router.push('/checkout/2')}
            >
              Back
            </Button>
            <Button type="submit" disabled={isSubmitting || (isCustom && !customMonths)}>
              {isSubmitting ? 'Saving...' : 'Continue to Review'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
