'use client'

import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button, Input, Label, Checkbox, Card, CardContent, CardHeader, CardTitle } from '@/ui-kit'
import { customerInfoSchema, type CustomerInfo } from './schemas'
import { useCheckoutStore } from './store'
import { useRouter } from 'next/navigation'

export function CustomerInfoForm() {
  const router = useRouter()
  const { customerInfo, setCustomerInfo } = useCheckoutStore()
  
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<CustomerInfo>({
    resolver: zodResolver(customerInfoSchema),
    defaultValues: customerInfo || {
      accountName: '',
      prePopulate: false,
      address1: '',
      address2: '',
      city: '',
      state: '',
      zip: '',
    }
  })

  const prePopulate = watch('prePopulate')

  const onSubmit = async (data: CustomerInfo) => {
    // Simulate address validation
    await new Promise(resolve => setTimeout(resolve, 500))
    
    setCustomerInfo(data)
    router.push('/checkout/2')
  }

  const handlePrePopulateChange = (checked: boolean) => {
    setValue('prePopulate', checked)
    if (checked) {
      // Simulate fetching from CRM
      setValue('address1', '123 Business St')
      setValue('city', 'San Francisco')
      setValue('state', 'CA')
      setValue('zip', '94105')
    } else {
      // Clear address fields when pre-populate is unchecked
      setValue('address1', '')
      setValue('address2', '')
      setValue('city', '')
      setValue('state', '')
      setValue('zip', '')
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Customer Information</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="accountName">Account Name *</Label>
            <Input
              id="accountName"
              {...register('accountName')}
              placeholder="Enter account name"
            />
            {errors.accountName && (
              <p className="text-sm text-red-600">{errors.accountName.message}</p>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="prePopulate"
              checked={prePopulate}
              onCheckedChange={handlePrePopulateChange}
            />
            <Label htmlFor="prePopulate">Pre-populate address from CRM</Label>
          </div>

          {prePopulate && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="address1">Address Line 1 *</Label>
                <Input
                  id="address1"
                  {...register('address1')}
                  placeholder="Enter street address"
                />
                {errors.address1 && (
                  <p className="text-sm text-red-600">{errors.address1.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="address2">Address Line 2</Label>
                <Input
                  id="address2"
                  {...register('address2')}
                  placeholder="Apartment, suite, etc. (optional)"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    {...register('city')}
                    placeholder="City"
                  />
                  {errors.city && (
                    <p className="text-sm text-red-600">{errors.city.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="state">State *</Label>
                  <Input
                    id="state"
                    {...register('state')}
                    placeholder="State"
                  />
                  {errors.state && (
                    <p className="text-sm text-red-600">{errors.state.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="zip">ZIP Code *</Label>
                  <Input
                    id="zip"
                    {...register('zip')}
                    placeholder="12345"
                  />
                  {errors.zip && (
                    <p className="text-sm text-red-600">{errors.zip.message}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Continue to Product Selection'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
