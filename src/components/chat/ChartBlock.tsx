import { useState, useRef } from 'react'
import {
  ResponsiveContainer,
  PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  LineChart, Line,
  AreaChart, Area,
  LabelList,
} from 'recharts'
import html2canvas from 'html2canvas'
import { Maximize2, Minimize2, Download, BarChart3, PieChart as PieIcon, TrendingUp } from 'lucide-react'
import type { ChartConfig } from '../../types/chat'

interface ChartBlockProps {
  config: ChartConfig
}

const DEFAULT_COLORS = [
  '#E42820', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6',
  '#EC4899', '#06B6D4', '#F97316', '#6366F1', '#14B8A6',
]

function fmtUnit(n: number, unit: string): string {
  const rounded = Math.round(n * 10) / 10
  return rounded === Math.floor(rounded)
    ? `${Math.floor(rounded)}${unit}`
    : `${rounded.toFixed(1)}${unit}`
}

function formatCompact(val: unknown): string {
  const n = Number(val)
  if (isNaN(n)) return String(val ?? '')
  if (Math.abs(n) >= 1_00_00_000) return fmtUnit(n / 1_00_00_000, 'Cr')
  if (Math.abs(n) >= 1_00_000) return fmtUnit(n / 1_00_000, 'L')
  if (Math.abs(n) >= 1000) return fmtUnit(n / 1000, 'K')
  if (Number.isInteger(n)) return n.toLocaleString('en-IN')
  return n.toFixed(1)
}

function detectScaleMismatch(data: Record<string, any>[], yKeys: string[]): boolean {
  if (yKeys.length !== 2) return false
  const maxA = Math.max(...data.map(d => Math.abs(Number(d[yKeys[0]]) || 0)))
  const maxB = Math.max(...data.map(d => Math.abs(Number(d[yKeys[1]]) || 0)))
  if (maxA === 0 || maxB === 0) return false
  const ratio = Math.max(maxA, maxB) / Math.min(maxA, maxB)
  return ratio > 10
}

function formatLegendName(key: string, yLabels?: Record<string, string>): string {
  if (yLabels?.[key]) return yLabels[key]
  return key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

const COMPATIBLE_TYPES: Record<string, string[]> = {
  pie: ['donut', 'bar'],
  donut: ['pie', 'bar'],
  bar: ['horizontal_bar', 'pie', 'donut'],
  horizontal_bar: ['bar', 'pie'],
  line: ['area', 'bar'],
  area: ['line', 'bar'],
  stacked_bar: ['grouped_bar', 'bar'],
  grouped_bar: ['stacked_bar', 'bar'],
}

const TYPE_ICONS: Record<string, typeof BarChart3> = {
  bar: BarChart3,
  horizontal_bar: BarChart3,
  stacked_bar: BarChart3,
  grouped_bar: BarChart3,
  pie: PieIcon,
  donut: PieIcon,
  line: TrendingUp,
  area: TrendingUp,
}

export default function ChartBlock({ config }: ChartBlockProps) {
  const [chartType, setChartType] = useState(config.chart_type)
  const [fullscreen, setFullscreen] = useState(false)
  const chartRef = useRef<HTMLDivElement>(null)

  const colors = config.colors || DEFAULT_COLORS
  const data = config.data || []
  const xKey = config.x_key || (data[0] ? Object.keys(data[0])[0] : 'name')
  const yKeys = config.y_keys || (data[0] ? Object.keys(data[0]).filter(k => k !== xKey) : [])

  const handleDownloadPNG = async () => {
    if (!chartRef.current) return
    try {
      const canvas = await html2canvas(chartRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false,
      })
      const link = document.createElement('a')
      link.download = `${config.title.replace(/\s+/g, '_')}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } catch (e) {
      console.error('Chart download error:', e)
    }
  }

  const compatible = COMPATIBLE_TYPES[chartType] || []

  const renderChart = () => {
    const height = fullscreen ? 500 : 300
    const showDataLabels = config.show_data_labels !== false
    const yLabels = config.y_labels

    if (chartType === 'pie' || chartType === 'donut') {
      const valueKey = yKeys[0] || Object.keys(data[0] || {}).find(k => k !== xKey) || 'value'
      const isDonut = chartType === 'donut'
      const total = data.reduce((sum, d) => sum + (Number(d[valueKey]) || 0), 0)

      // McKinsey-style: clean percentage label on each slice
      const renderLabel = ({ cx, cy, midAngle, outerRadius, percent, name }: any) => {
        const RADIAN = Math.PI / 180
        const pct = ((percent || 0) * 100)
        if (pct < 4) return null // skip tiny slices
        const radius = outerRadius + 20
        const x = cx + radius * Math.cos(-midAngle * RADIAN)
        const y = cy + radius * Math.sin(-midAngle * RADIAN)
        // Strip any existing percentage from the name (e.g. "Repeat LM (64.3%)" → "Repeat LM")
        const cleanName = String(name).replace(/\s*\(\d+\.?\d*%\)\s*$/, '')
        return (
          <text x={x} y={y} textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central"
                style={{ fontSize: 11, fill: '#374151', fontWeight: 500 }}>
            {cleanName} ({pct.toFixed(0)}%)
          </text>
        )
      }

      return (
        <div>
          <div style={{ position: 'relative' }}>
            <ResponsiveContainer width="100%" height={height}>
              <PieChart>
                <Pie
                  data={data}
                  dataKey={valueKey}
                  nameKey={xKey}
                  cx="50%"
                  cy="50%"
                  innerRadius={isDonut ? '50%' : 0}
                  outerRadius="75%"
                  label={renderLabel}
                  labelLine={false}
                  strokeWidth={2}
                  stroke="#fff"
                >
                  {data.map((_, i) => (
                    <Cell key={i} fill={colors[i % colors.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any, name?: string) => [formatCompact(value), formatLegendName(name || '', yLabels)]}
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Donut center metric */}
            {isDonut && (
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                            textAlign: 'center', pointerEvents: 'none' }}>
                <div style={{ fontSize: 22, fontWeight: 700, color: '#111827', lineHeight: 1.1 }}>
                  {formatCompact(total)}
                </div>
                <div style={{ fontSize: 10, color: '#9ca3af', marginTop: 2 }}>Total</div>
              </div>
            )}
          </div>
          {/* Clean legend: colored dot + name + value */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap', paddingBottom: 4 }}>
            {data.map((d, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#6b7280' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: colors[i % colors.length], flexShrink: 0 }} />
                <span>{String(d[xKey]).replace(/\s*\(\d+\.?\d*%\)\s*$/, '')}: <strong style={{ color: '#374151' }}>{formatCompact(d[valueKey])}</strong></span>
              </div>
            ))}
          </div>
        </div>
      )
    }

    if (chartType === 'line') {
      return (
        <ResponsiveContainer width="100%" height={height}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xKey} tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => formatCompact(v)} />
            <Tooltip formatter={(value) => formatCompact(value)} />
            <Legend formatter={(value: string) => formatLegendName(value, yLabels)} />
            {yKeys.map((key, i) => (
              <Line key={key} type="monotone" dataKey={key} stroke={colors[i % colors.length]} strokeWidth={2} dot={{ r: 3 }} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )
    }

    if (chartType === 'area') {
      return (
        <ResponsiveContainer width="100%" height={height}>
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xKey} tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => formatCompact(v)} />
            <Tooltip formatter={(value) => formatCompact(value)} />
            <Legend formatter={(value: string) => formatLegendName(value, yLabels)} />
            {yKeys.map((key, i) => (
              <Area key={key} type="monotone" dataKey={key} stroke={colors[i % colors.length]} fill={colors[i % colors.length]} fillOpacity={0.2} />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      )
    }

    // Bar charts (default, horizontal, stacked, grouped)
    const isHorizontal = chartType === 'horizontal_bar'
    const isStacked = chartType === 'stacked_bar'
    const isDualAxis = !isStacked && !isHorizontal && yKeys.length === 2 && detectScaleMismatch(data, yKeys)

    return (
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} layout={isHorizontal ? 'vertical' : 'horizontal'}>
          <CartesianGrid strokeDasharray="3 3" />
          {isHorizontal ? (
            <>
              <YAxis dataKey={xKey} type="category" tick={{ fontSize: 11 }} width={100} />
              <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => formatCompact(v)} />
            </>
          ) : isDualAxis ? (
            <>
              <XAxis dataKey={xKey} tick={{ fontSize: 11 }} />
              <YAxis yAxisId="left" tick={{ fontSize: 11 }} tickFormatter={(v) => formatCompact(v)} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} tickFormatter={(v) => formatCompact(v)} />
            </>
          ) : (
            <>
              <XAxis dataKey={xKey} tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => formatCompact(v)} />
            </>
          )}
          <Tooltip formatter={(value) => formatCompact(value)} />
          <Legend formatter={(value: string) => formatLegendName(value, yLabels)} />
          {yKeys.map((key, i) => (
            <Bar
              key={key}
              dataKey={key}
              fill={colors[i % colors.length]}
              stackId={isStacked ? 'stack' : undefined}
              yAxisId={isDualAxis ? (i === 0 ? 'left' : 'right') : undefined}
              radius={isStacked ? undefined : [4, 4, 0, 0]}
            >
              {showDataLabels && !isStacked && (
                <LabelList dataKey={key} position={isHorizontal ? 'right' : 'top'} fontSize={11}
                           formatter={(v: any) => formatCompact(v)} />
              )}
            </Bar>
          ))}
        </BarChart>
      </ResponsiveContainer>
    )
  }

  const chartContent = (
    <div className={`bg-white border border-gray-200 rounded-xl overflow-hidden ${fullscreen ? 'fixed inset-4 z-50 shadow-2xl' : ''}`}>
      {/* Title */}
      <div className="px-4 pt-3 pb-1 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-gray-800">{config.title}</h3>
          {config.subtitle && (
            <p className="text-[10px] text-gray-400 mt-0.5">{config.subtitle}</p>
          )}
        </div>
        {fullscreen && (
          <button onClick={() => setFullscreen(false)} className="p-1 rounded hover:bg-gray-100">
            <Minimize2 className="w-4 h-4 text-gray-400" />
          </button>
        )}
      </div>

      {/* Chart */}
      <div ref={chartRef} className="px-2 py-1">
        {renderChart()}
      </div>

      {/* Toolbar */}
      <div className="px-4 py-2 border-t border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-1">
          {[chartType, ...compatible].map((type) => {
            const Icon = TYPE_ICONS[type] || BarChart3
            const isActive = type === chartType
            return (
              <button
                key={type}
                onClick={() => setChartType(type)}
                className={`px-2 py-1 rounded text-[10px] flex items-center gap-1 transition-colors ${
                  isActive ? 'bg-sage-50 text-sage-700 font-medium' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-3 h-3" />
                {type.replace('_', ' ')}
              </button>
            )
          })}
        </div>
        <div className="flex items-center gap-1">
          {!fullscreen && (
            <button onClick={() => setFullscreen(true)} className="p-1.5 rounded hover:bg-gray-100" title="Expand">
              <Maximize2 className="w-3.5 h-3.5 text-gray-400" />
            </button>
          )}
          <button onClick={handleDownloadPNG} className="p-1.5 rounded hover:bg-gray-100" title="Download PNG">
            <Download className="w-3.5 h-3.5 text-gray-400" />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {chartContent}
      {fullscreen && (
        <div className="fixed inset-0 bg-black/30 z-40" onClick={() => setFullscreen(false)} />
      )}
    </>
  )
}
