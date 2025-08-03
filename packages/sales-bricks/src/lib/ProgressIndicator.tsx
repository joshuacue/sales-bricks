'use client'

import React from 'react'

interface ProgressIndicatorProps {
  totalStages: number
  currentStage: number
}

export function ProgressIndicator({ totalStages, currentStage }: ProgressIndicatorProps) {
  return (
    <div className="w-full max-w-2xl mx-auto mb-8">
      <div className="flex items-center justify-between">
        {Array.from({ length: totalStages }, (_, index) => {
          const stageNumber = index + 1
          const isCompleted = stageNumber < currentStage
          const isCurrent = stageNumber === currentStage
          
          return (
            <React.Fragment key={stageNumber}>
              <div className="flex flex-col items-center">
                <div
                  className={`
                    w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium
                    ${isCompleted ? 'bg-green-500 text-white' : ''}
                    ${isCurrent ? 'bg-blue-500 text-white' : ''}
                    ${!isCompleted && !isCurrent ? 'bg-gray-200 text-gray-600' : ''}
                  `}
                >
                  {isCompleted ? '✓' : stageNumber}
                </div>
                <span className="text-xs mt-2 text-center">
                  Stage {stageNumber}
                </span>
              </div>
              
              {stageNumber < totalStages && (
                <div
                  className={`
                    flex-1 h-1 mx-4
                    ${isCompleted ? 'bg-green-500' : 'bg-gray-200'}
                  `}
                />
              )}
            </React.Fragment>
          )
        })}
      </div>
      
      <div className="text-center mt-4">
        <h2 className="text-xl font-semibold">
          Stage {currentStage} of {totalStages}
        </h2>
      </div>
    </div>
  )
}
