import { useState, useMemo } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
} from '@tanstack/react-table'
import { ArrowUpDown, ArrowUp, ArrowDown, Copy, Check, Download, Maximize2, Minimize2 } from 'lucide-react'

interface DataTableProps {
  headers: string[]
  rows: string[][]
  title?: string
}

function isNumericColumn(rows: string[][], colIndex: number): boolean {
  return rows.slice(0, 10).every(row => {
    const val = row[colIndex]?.replace(/[,₹%\s]/g, '')
    return val === '' || val === 'NULL' || !isNaN(Number(val))
  })
}

function formatCell(value: string, isNumeric: boolean): string {
  if (!isNumeric || value === 'NULL' || value === '') return value
  return value
}

export default function DataTable({ headers, rows, title }: DataTableProps) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [showAll, setShowAll] = useState(false)
  const [copied, setCopied] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)

  const numericCols = useMemo(
    () => headers.map((_, i) => isNumericColumn(rows, i)),
    [headers, rows]
  )

  const columnHelper = createColumnHelper<string[]>()

  const columns = useMemo(
    () =>
      headers.map((header, i) =>
        columnHelper.accessor((row) => row[i], {
          id: header,
          header: () => header,
          cell: (info) => formatCell(info.getValue() || '', numericCols[i]),
          sortingFn: numericCols[i]
            ? (rowA, rowB, columnId) => {
                const a = Number(rowA.getValue<string>(columnId)?.replace(/[,₹%\s]/g, '')) || 0
                const b = Number(rowB.getValue<string>(columnId)?.replace(/[,₹%\s]/g, '')) || 0
                return a - b
              }
            : 'text',
        })
      ),
    [headers, numericCols, columnHelper]
  )

  const visibleRows = showAll ? rows : rows.slice(0, 10)

  const table = useReactTable({
    data: visibleRows,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  const escapeCSV = (cell: string) =>
    cell.includes(',') || cell.includes('"') || cell.includes('\n')
      ? `"${cell.replace(/"/g, '""')}"`
      : cell

  const buildCSV = () =>
    [headers.map(escapeCSV).join(','), ...rows.map(r => r.map(escapeCSV).join(','))].join('\n')

  const handleCopyCSV = () => {
    navigator.clipboard.writeText(buildCSV())
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownloadCSV = () => {
    const blob = new Blob([buildCSV()], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${title || 'data'}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const tableContent = (
    <div className={`border border-gray-200 rounded-lg overflow-hidden bg-white ${
      fullscreen ? 'fixed inset-4 z-50 shadow-2xl flex flex-col' : 'my-3'
    }`}>
      {/* Header bar */}
      <div className="flex items-center justify-between px-3 py-2 bg-gray-50 border-b border-gray-200">
        <span className="text-xs text-gray-500">
          {title && <span className="font-medium text-gray-700 mr-2">{title}</span>}
          {rows.length} rows
        </span>
        <div className="flex items-center gap-1">
          <button onClick={handleCopyCSV} className="flex items-center gap-1 px-2 py-1 text-[10px] text-gray-400 hover:text-gray-600 rounded hover:bg-gray-100">
            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            {copied ? 'Copied' : 'Copy CSV'}
          </button>
          <button onClick={handleDownloadCSV} className="flex items-center gap-1 px-2 py-1 text-[10px] text-gray-400 hover:text-gray-600 rounded hover:bg-gray-100">
            <Download className="w-3 h-3" />
            Download
          </button>
          <button onClick={() => setFullscreen(!fullscreen)} className="p-1 text-gray-400 hover:text-gray-600 rounded hover:bg-gray-100">
            {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className={`overflow-x-auto ${fullscreen ? 'flex-1 overflow-y-auto' : ''}`}>
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10">
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id} className="bg-gray-50">
                {headerGroup.headers.map(header => (
                  <th
                    key={header.id}
                    className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap cursor-pointer select-none hover:bg-gray-100"
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <div className="flex items-center gap-1">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {{
                        asc: <ArrowUp className="w-3 h-3" />,
                        desc: <ArrowDown className="w-3 h-3" />,
                      }[header.column.getIsSorted() as string] ?? <ArrowUpDown className="w-3 h-3 text-gray-300" />}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-gray-100">
            {table.getRowModel().rows.map(row => (
              <tr key={row.id} className="hover:bg-gray-50/50">
                {row.getVisibleCells().map(cell => (
                  <td
                    key={cell.id}
                    className={`px-3 py-2 whitespace-nowrap text-gray-700 ${
                      numericCols[cell.column.getIndex()] ? 'text-right font-mono' : ''
                    }`}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Show more */}
      {rows.length > 10 && !showAll && !fullscreen && (
        <button
          onClick={() => setShowAll(true)}
          className="w-full py-2 text-xs text-sage-600 hover:bg-sage-50 border-t border-gray-200"
        >
          Show all {rows.length} rows
        </button>
      )}
    </div>
  )

  return (
    <>
      {tableContent}
      {fullscreen && (
        <div className="fixed inset-0 bg-black/30 z-40" onClick={() => setFullscreen(false)} />
      )}
    </>
  )
}
