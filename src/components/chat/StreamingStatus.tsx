import { useState, useEffect } from 'react'
import { Loader2, Database, BarChart3 } from 'lucide-react'

interface StreamingStatusProps {
  streamPhase: 'thinking' | 'executing' | 'analyzing'
  streamContext: string | null
  streamTeaser: string | null
  toolBlockCount: number
  showStatusText: boolean
}

// Fallback messages when no semantic events are available
const FALLBACK_MESSAGES = {
  thinking: [
    'Understanding your question...',
    'Identifying relevant data sources...',
    'Planning the analysis approach...',
    'Determining the right query strategy...',
    'Mapping data relationships...',
    'Checking available metrics...',
    'Building the execution plan...',
    'Almost ready to fetch your data...',
  ],
  executing: [
    'Fetching data from the database...',
    'Running your query...',
    'Pulling the latest numbers...',
    'Gathering the data you need...',
    'Scanning through records...',
    'Extracting relevant data points...',
    'Collecting results...',
    'Almost there, crunching data...',
  ],
  analyzing: [
    'Crunching the numbers...',
    'Spotting trends in your data...',
    'Comparing key metrics...',
    'Identifying top performers...',
    'Looking for interesting patterns...',
    'Calculating growth rates...',
    'Summarizing the findings...',
    'Building your insights...',
    'Putting together the analysis...',
    'Preparing a clear summary for you...',
  ],
}

export default function StreamingStatus({
  streamPhase,
  streamContext,
  streamTeaser,
  toolBlockCount,
  showStatusText,
}: StreamingStatusProps) {
  const [fallbackIdx, setFallbackIdx] = useState(0)

  // Rotate fallback messages when no semantic context is available
  useEffect(() => {
    if (!showStatusText) return
    setFallbackIdx(0)
    const messages = FALLBACK_MESSAGES[streamPhase]
    const interval = setInterval(() => {
      setFallbackIdx(prev => (prev + 1) % messages.length)
    }, 2500)
    return () => clearInterval(interval)
  }, [showStatusText, streamPhase])

  if (!showStatusText) return null

  // Determine which message to show
  const hasSemanticContext = streamContext || streamTeaser

  // When in analyzing phase with tool blocks, the pipeline shows its own indicator
  if (streamPhase === 'analyzing' && toolBlockCount > 0 && !streamTeaser) {
    return (
      <div className="mt-2 space-y-3">
        {/* Skeleton placeholder when tools are done — previews incoming text */}
        <div className="space-y-2.5 animate-pulse">
          <div className="h-3.5 bg-gray-100 rounded-full w-[90%]" />
          <div className="h-3.5 bg-gray-100 rounded-full w-[75%]" />
          <div className="h-3.5 bg-gray-100 rounded-full w-[60%]" />
        </div>
      </div>
    )
  }

  // Pick the display message
  let displayMessage: string
  let icon: React.ReactNode = <Loader2 className="w-4 h-4 animate-spin text-sage-500 flex-shrink-0" />

  if (streamTeaser && streamPhase === 'analyzing') {
    // Show teaser after data is retrieved
    displayMessage = streamTeaser
    icon = <BarChart3 className="w-4 h-4 text-sage-500 flex-shrink-0" />
  } else if (streamContext && streamPhase === 'executing') {
    // Show SQL interpretation during execution
    displayMessage = streamContext
    icon = <Database className="w-4 h-4 text-sage-500 flex-shrink-0" />
  } else {
    // Fall back to generic rotating messages
    const messages = FALLBACK_MESSAGES[streamPhase]
    displayMessage = messages[fallbackIdx % messages.length]
  }

  return (
    <div className="mt-2 space-y-3">
      <div className="flex items-center gap-2.5 text-sm text-gray-500 py-1">
        {icon}
        <span className="thinking-rotate" key={`status-${streamPhase}-${hasSemanticContext ? 'ctx' : fallbackIdx}`}>
          {displayMessage}
        </span>
      </div>
      {/* Skeleton placeholder in analyzing phase */}
      {streamPhase === 'analyzing' && (
        <div className="space-y-2.5 animate-pulse">
          <div className="h-3.5 bg-gray-100 rounded-full w-[90%]" />
          <div className="h-3.5 bg-gray-100 rounded-full w-[75%]" />
          <div className="h-3.5 bg-gray-100 rounded-full w-[60%]" />
        </div>
      )}
    </div>
  )
}
