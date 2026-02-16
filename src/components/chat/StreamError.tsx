import { AlertCircle, RefreshCw } from 'lucide-react'

interface StreamErrorProps {
  onRetry: () => void
}

export default function StreamError({ onRetry }: StreamErrorProps) {
  return (
    <div className="flex justify-start">
      <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-red-50 border border-red-200 rounded-bl-md text-sm">
        <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
        <span className="text-red-700">Response interrupted.</span>
        <button
          onClick={onRetry}
          className="flex items-center gap-1 text-red-600 hover:text-red-700 font-medium"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry
        </button>
      </div>
    </div>
  )
}
