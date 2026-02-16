import { useState } from 'react'
import { FileText, Download, ChevronRight } from 'lucide-react'
import type { ToolBlock } from '../../types/chat'

interface InlineArtifactsProps {
  toolBlocks: ToolBlock[]
}

interface FileInfo {
  name: string
  rows?: number
  data: string
}

function extractFiles(blocks: ToolBlock[]): FileInfo[] {
  const files: FileInfo[] = []
  for (const block of blocks) {
    if (block.type !== 'tool_result') continue
    const output = block.output || ''

    const metaMatch = output.match(/\[meta:file=([^,\]]+)(?:,size=(\d+))?\]/)
    if (metaMatch) {
      files.push({
        name: metaMatch[1],
        rows: block.row_count,
        data: output.replace(/\[meta:[^\]]+\]/g, '').trim(),
      })
    } else if (block.tool === 'query_clickhouse' && block.row_count) {
      files.push({
        name: `query_result.csv`,
        rows: block.row_count,
        data: output,
      })
    }
  }
  return files
}

/** Convert pipe-delimited markdown table to proper CSV */
function pipeTableToCSV(data: string): string {
  const lines = data.split('\n').filter(l => l.trim())
  const csvLines: string[] = []
  for (const line of lines) {
    if (!line.includes('|')) continue
    // Skip separator rows like |---|---|
    if (/^\|[\s\-:|]+\|$/.test(line.trim())) continue
    const cells = line.replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim())
    // Quote cells containing commas or quotes
    const escaped = cells.map(c =>
      c.includes(',') || c.includes('"') ? `"${c.replace(/"/g, '""')}"` : c
    )
    csvLines.push(escaped.join(','))
  }
  return csvLines.join('\n')
}

function handleDownload(file: FileInfo) {
  // Convert pipe table to CSV if data looks like a markdown table
  const csv = file.data.includes('|') && file.data.includes('---')
    ? pipeTableToCSV(file.data)
    : file.data
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = file.name
  a.click()
  URL.revokeObjectURL(url)
}

export default function InlineArtifacts({ toolBlocks }: InlineArtifactsProps) {
  const files = extractFiles(toolBlocks)
  const [isOpen, setIsOpen] = useState(false)
  if (files.length === 0) return null

  return (
    <div className="mt-3 pt-3 border-t border-gray-100">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1 text-[11px] font-medium text-gray-400 uppercase tracking-wide mb-2 hover:text-gray-600 transition-colors"
      >
        <ChevronRight className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
        Files Created ({files.length})
      </button>
      {isOpen && (
        <div className="space-y-1.5">
          {files.map((file, i) => (
            <div
              key={i}
              className="flex items-center gap-2.5 px-3 py-2 bg-gray-50 rounded-lg"
            >
              <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-700 truncate">{file.name}</p>
                {file.rows != null && (
                  <p className="text-[10px] text-gray-400">{file.rows} rows</p>
                )}
              </div>
              <button
                onClick={() => handleDownload(file)}
                className="p-1.5 rounded hover:bg-gray-200 transition-colors"
                title="Download CSV"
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
