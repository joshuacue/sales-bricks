'use client'
import { Card, CardContent } from '@/ui-kit'

interface ProcessingModalProps {
  isOpen: boolean
}

export function ProcessingModal({ isOpen }: ProcessingModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-96 bg-white shadow-lg">
        <CardContent className="p-6 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h3 className="text-lg font-semibold mb-2">Processing Your Order</h3>
          <p className="text-gray-600">Please wait while we finalize your order...</p>
        </CardContent>
      </Card>
    </div>
  )
} 