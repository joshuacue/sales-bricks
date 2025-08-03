'use client'

import Link from 'next/link'

export default function Index() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-white rounded-lg shadow-md p-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Salesbricks Order Builder
            </h1>
            <p className="text-gray-600 mb-8">
              Start your multi-step order process
            </p>
            <Link 
              href="/checkout"
              className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-blue-500 text-white hover:bg-blue-600 h-10 px-4 py-2"
            >
              Start Order Builder
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
