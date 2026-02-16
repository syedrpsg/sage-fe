import { TrendingUp, TrendingDown } from 'lucide-react'

interface KPIData {
  label: string
  value: string | number
  formatted_value?: string
  change?: number
}

interface KPICardsProps {
  data: KPIData[]
  title?: string
}

function fmtUnit(n: number, unit: string): string {
  const rounded = Math.round(n * 100) / 100
  if (rounded === Math.floor(rounded)) return `${Math.floor(rounded)}${unit}`
  const oneDecimal = Math.round(n * 10) / 10
  if (oneDecimal === Math.round(oneDecimal)) return `${oneDecimal.toFixed(1)}${unit}`
  return `${rounded.toFixed(2)}${unit}`
}

function formatValue(val: string | number, formatted?: string): string {
  if (formatted) return formatted
  if (typeof val === 'string') return val
  if (Math.abs(val) >= 1_00_00_000) return fmtUnit(val / 1_00_00_000, ' Cr')
  if (Math.abs(val) >= 1_00_000) return fmtUnit(val / 1_00_000, ' L')
  if (Math.abs(val) >= 1000) return fmtUnit(val / 1000, 'K')
  if (Number.isInteger(val)) return val.toLocaleString('en-IN')
  return val.toFixed(2)
}

export default function KPICards({ data, title }: KPICardsProps) {
  if (!data?.length) return null

  return (
    <div className="my-3">
      {title && <h3 className="text-sm font-semibold text-gray-800 mb-2">{title}</h3>}
      <div className="flex flex-wrap gap-3">
        {data.map((item, i) => {
          const isHero = data.length >= 3 && i < 2
          return (
            <div
              key={i}
              className={isHero
                ? 'flex-1 min-w-[180px] max-w-[240px] border border-gray-200 rounded-xl p-5 text-center bg-white shadow-sm'
                : 'flex-1 min-w-[140px] max-w-[200px] border border-gray-200 rounded-xl p-4 text-center bg-white'
              }
            >
              <p className={isHero ? 'text-3xl font-bold text-gray-900' : 'text-2xl font-bold text-gray-900'}>
                {formatValue(item.value, item.formatted_value)}
              </p>
              <p className="text-xs text-gray-500 mt-1">{item.label}</p>
              {item.change != null && (() => {
                const val = typeof item.change === 'number' ? item.change : parseFloat(String(item.change))
                if (isNaN(val)) return null
                return (
                  <div className={`inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${
                    val >= 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                  }`}>
                    {val >= 0 ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    <span>{val >= 0 ? '+' : ''}{val.toFixed(1)}%</span>
                  </div>
                )
              })()}
            </div>
          )
        })}
      </div>
    </div>
  )
}
