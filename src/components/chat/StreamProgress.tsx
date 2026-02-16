interface StreamProgressProps {
  currentStep: number
  description?: string
}

export default function StreamProgress({ currentStep, description }: StreamProgressProps) {
  return (
    <div className="mt-2">
      {/* Indeterminate progress bar */}
      <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-sage-400 via-sage-600 to-sage-400 rounded-full animate-progress-slide"
          style={{ width: '40%' }}
        />
      </div>
      <p className="text-[10px] text-gray-400 mt-1">
        Step {currentStep}{description ? ` · ${description}...` : ''}
      </p>
    </div>
  )
}
