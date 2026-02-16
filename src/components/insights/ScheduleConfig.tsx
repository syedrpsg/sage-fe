import { useState } from 'react'
import { Clock, CalendarDays } from 'lucide-react'

interface ScheduleConfigProps {
  cronExpression: string
  cronPreset: string
  onUpdate: (cron: string, preset: string) => void
}

const PRESETS = [
  { value: '', label: 'Manual only', cron: '' },
  { value: 'daily_9am', label: 'Daily at 9 AM', cron: '0 9 * * *' },
  { value: 'daily_6am', label: 'Daily at 6 AM', cron: '0 6 * * *' },
  { value: 'weekly_mon', label: 'Weekly (Mon 9 AM)', cron: '0 9 * * 1' },
  { value: 'weekly_fri', label: 'Weekly (Fri 9 AM)', cron: '0 9 * * 5' },
  { value: 'monthly_1st', label: 'Monthly (1st, 9 AM)', cron: '0 9 1 * *' },
  { value: 'custom', label: 'Custom cron', cron: '' },
]

function describeCron(cron: string): string {
  if (!cron) return 'No schedule'
  const parts = cron.split(' ')
  if (parts.length !== 5) return cron

  const [min, hour, dom, mon, dow] = parts
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  let desc = ''
  if (dom === '*' && mon === '*' && dow === '*') {
    desc = `Daily at ${hour}:${min.padStart(2, '0')} IST`
  } else if (dom === '*' && mon === '*' && dow !== '*') {
    const dayName = days[parseInt(dow)] || dow
    desc = `Every ${dayName} at ${hour}:${min.padStart(2, '0')} IST`
  } else if (dom !== '*' && mon === '*' && dow === '*') {
    desc = `Monthly on day ${dom} at ${hour}:${min.padStart(2, '0')} IST`
  } else {
    desc = cron
  }
  return desc
}

export default function ScheduleConfig({ cronExpression, cronPreset, onUpdate }: ScheduleConfigProps) {
  const [showCustom, setShowCustom] = useState(cronPreset === 'custom')
  const [customCron, setCustomCron] = useState(cronExpression)

  const handlePresetChange = (preset: string) => {
    const presetItem = PRESETS.find(p => p.value === preset)
    if (!presetItem) return

    if (preset === 'custom') {
      setShowCustom(true)
      onUpdate(customCron, 'custom')
    } else {
      setShowCustom(false)
      onUpdate(presetItem.cron, preset)
    }
  }

  const handleCustomChange = (cron: string) => {
    setCustomCron(cron)
    onUpdate(cron, 'custom')
  }

  const currentPreset = cronPreset || PRESETS.find(p => p.cron === cronExpression)?.value || ''

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Clock className="w-4 h-4 text-gray-400" />
        <span className="text-sm font-medium text-gray-700">Schedule</span>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {PRESETS.map((preset) => (
          <button
            key={preset.value}
            onClick={() => handlePresetChange(preset.value)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left ${
              currentPreset === preset.value
                ? 'bg-sage-100 text-sage-700 border border-sage-300'
                : 'bg-gray-50 text-gray-500 border border-gray-200 hover:bg-gray-100'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5 flex-shrink-0" />
            {preset.label}
          </button>
        ))}
      </div>

      {showCustom && (
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Cron Expression (minute hour day month weekday)</label>
          <input
            type="text"
            value={customCron}
            onChange={(e) => handleCustomChange(e.target.value)}
            placeholder="0 9 * * 1"
            className="w-full text-sm font-mono border border-gray-200 rounded-md px-3 py-2 outline-none focus:border-sage-300"
          />
        </div>
      )}

      {cronExpression && (
        <p className="text-xs text-gray-500 bg-gray-50 rounded-md px-3 py-2">
          {describeCron(cronExpression)}
        </p>
      )}
    </div>
  )
}
