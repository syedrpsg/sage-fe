import { useState } from 'react'
import DataTable from './DataTable'
import ChartBlock from './ChartBlock'

interface FilePreviewProps {
  name: string
  data: string
  rows?: number
}

function parseCSVData(data: string): { headers: string[]; rows: string[][] } | null {
  const lines = data.trim().split('\n')
  if (lines.length < 2) return null

  // Check if it's a markdown table
  if (lines[0].includes('|')) {
    const parse = (line: string) => line.split('|').slice(1, -1).map(c => c.trim())
    const headers = parse(lines[0])
    const dataRows = lines.slice(2).filter(l => l.includes('|')).map(parse)
    return { headers, rows: dataRows }
  }

  // CSV format
  const headers = lines[0].split(',').map(h => h.trim())
  const rows = lines.slice(1).map(line => line.split(',').map(c => c.trim()))
  return { headers, rows }
}

export default function FilePreview({ name, data }: FilePreviewProps) {
  const [tab, setTab] = useState<'preview' | 'raw' | 'chart'>('preview')

  const parsed = parseCSVData(data)

  return (
    <div className="h-full flex flex-col">
      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        {(['preview', 'raw', 'chart'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-xs font-medium capitalize ${
              tab === t ? 'text-sage-600 border-b-2 border-sage-600' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-3">
        {tab === 'preview' && parsed && (
          <DataTable headers={parsed.headers} rows={parsed.rows} title={name} />
        )}
        {tab === 'preview' && !parsed && (
          <pre className="text-xs text-gray-600 whitespace-pre-wrap">{data}</pre>
        )}

        {tab === 'raw' && (
          <pre className="text-xs text-gray-600 whitespace-pre-wrap font-mono">{data}</pre>
        )}

        {tab === 'chart' && parsed && parsed.rows.length > 0 && (
          <ChartBlock
            config={{
              chart_type: 'bar',
              title: name,
              data: parsed.rows.map(row => {
                const obj: Record<string, any> = {}
                parsed.headers.forEach((h, i) => {
                  const val = row[i]
                  const num = Number(val?.replace(/[,₹%\s]/g, ''))
                  obj[h] = isNaN(num) ? val : num
                })
                return obj
              }),
              x_key: parsed.headers[0],
              y_keys: parsed.headers.slice(1).filter((_, i) => {
                // Only include numeric columns
                return parsed.rows.slice(0, 5).every(r => {
                  const v = r[i + 1]?.replace(/[,₹%\s]/g, '')
                  return v === '' || !isNaN(Number(v))
                })
              }),
            }}
          />
        )}
        {tab === 'chart' && (!parsed || parsed.rows.length === 0) && (
          <p className="text-xs text-gray-400 text-center mt-8">No chartable data</p>
        )}
      </div>
    </div>
  )
}
