import { useState } from 'react'
import { X, FileText, Eye, Download } from 'lucide-react'
import FilePreview from './FilePreview'

export interface Artifact {
  name: string
  size?: number
  rows?: number
  data: string
}

interface ArtifactsPanelProps {
  artifacts: Artifact[]
  open: boolean
  onClose: () => void
}

export default function ArtifactsPanel({ artifacts, open, onClose }: ArtifactsPanelProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null)

  if (!open) return null

  const handleDownload = (artifact: Artifact) => {
    // Convert pipe-delimited markdown table to proper CSV
    let csv = artifact.data
    if (csv.includes('|') && csv.includes('---')) {
      const lines = csv.split('\n').filter(l => l.trim())
      const csvLines: string[] = []
      for (const line of lines) {
        if (!line.includes('|')) continue
        if (/^\|[\s\-:|]+\|$/.test(line.trim())) continue
        const cells = line.replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim())
        const escaped = cells.map(c =>
          c.includes(',') || c.includes('"') ? `"${c.replace(/"/g, '""')}"` : c
        )
        csvLines.push(escaped.join(','))
      }
      csv = csvLines.join('\n')
    }
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = artifact.name
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="absolute right-0 top-0 bottom-0 w-[400px] bg-white border-l border-gray-200 shadow-lg z-30 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
        <h3 className="text-sm font-semibold text-gray-800">
          Artifacts ({artifacts.length})
        </h3>
        <button onClick={onClose} className="p-1 rounded hover:bg-gray-100">
          <X className="w-4 h-4 text-gray-400" />
        </button>
      </div>

      {selectedIdx != null && artifacts[selectedIdx] ? (
        <>
          <div className="flex items-center gap-2 px-4 py-2 border-b border-gray-100 bg-gray-50">
            <button onClick={() => setSelectedIdx(null)} className="text-xs text-sage-600 hover:underline">
              &larr; Back
            </button>
            <span className="text-xs text-gray-500">{artifacts[selectedIdx].name}</span>
          </div>
          <div className="flex-1 overflow-hidden">
            <FilePreview
              name={artifacts[selectedIdx].name}
              data={artifacts[selectedIdx].data}
              rows={artifacts[selectedIdx].rows}
            />
          </div>
        </>
      ) : (
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {artifacts.length === 0 && (
            <p className="text-xs text-gray-400 text-center mt-8">No artifacts yet</p>
          )}
          {artifacts.map((artifact, i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              <FileText className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-700 truncate">{artifact.name}</p>
                <p className="text-[10px] text-gray-400">
                  {artifact.rows != null && `${artifact.rows} rows`}
                  {artifact.size != null && ` · ${(artifact.size / 1024).toFixed(1)}KB`}
                </p>
              </div>
              <button
                onClick={() => setSelectedIdx(i)}
                className="p-1.5 rounded hover:bg-gray-200"
                title="Preview"
              >
                <Eye className="w-3.5 h-3.5 text-gray-400" />
              </button>
              <button
                onClick={() => handleDownload(artifact)}
                className="p-1.5 rounded hover:bg-gray-200"
                title="Download"
              >
                <Download className="w-3.5 h-3.5 text-gray-400" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
