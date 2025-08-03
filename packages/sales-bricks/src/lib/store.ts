import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CheckoutState } from './schemas'

interface CheckoutStore extends CheckoutState {
  setCustomerInfo: (customerInfo: CheckoutState['customerInfo']) => void
  setProductSelection: (productSelection: CheckoutState['productSelection']) => void
  setContractTerms: (contractTerms: CheckoutState['contractTerms']) => void
  setReviewData: (reviewData: CheckoutState['reviewData']) => void
  clearCheckout: () => void
}

export const useCheckoutStore = create<CheckoutStore>()(
  persist(
    (set) => ({
      customerInfo: undefined,
      productSelection: undefined,
      contractTerms: undefined,
      reviewData: undefined,
      
      setCustomerInfo: (customerInfo) => set({ customerInfo }),
      setProductSelection: (productSelection) => set({ productSelection }),
      setContractTerms: (contractTerms) => set({ contractTerms }),
      setReviewData: (reviewData) => set({ reviewData }),
      clearCheckout: () => set({
        customerInfo: undefined,
        productSelection: undefined,
        contractTerms: undefined,
        reviewData: undefined,
      }),
    }),
    {
      name: 'checkout-store',
    }
  )
)
